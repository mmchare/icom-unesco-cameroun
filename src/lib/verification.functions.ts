import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

// In-memory rate limiter (per server instance). Adequate first defence; for
// stronger guarantees, layer a persistent store later.
const attempts = new Map<string, { count: number; reset: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 8;

const refSchema = z
  .string()
  .trim()
  .min(3, "reference too short")
  .max(64, "reference too long")
  .regex(/^[A-Za-z0-9._-]+$/, "invalid characters");

export type VerificationResult =
  | {
      ok: true;
      reference: string;
      document_type: string;
      issued_at: string | null;
      issuer: string | null;
      description_fr: string | null;
      description_en: string | null;
      artwork: {
        title: string | null;
        slug: string | null;
        image_url: string | null;
        artist: string | null;
      };
      museum: { name: string | null; slug: string | null };
      signedUrl: string | null;
      expiresInSeconds: number;
    }
  | { ok: false; error: "not_found" | "rate_limited" | "invalid_input" };

function checkRate(key: string) {
  const now = Date.now();
  const cur = attempts.get(key);
  if (!cur || cur.reset < now) {
    attempts.set(key, { count: 1, reset: now + RATE_WINDOW_MS });
    return true;
  }
  cur.count++;
  return cur.count <= RATE_MAX;
}

export const verifyDocument = createServerFn({ method: "POST" })
  .inputValidator((data: { reference: string }) => {
    const parsed = refSchema.safeParse(data.reference);
    if (!parsed.success) throw new Error("invalid_input");
    return { reference: parsed.data };
  })
  .handler(async ({ data }): Promise<VerificationResult> => {
    // Rate limit by reference prefix to slow down sequential scans.
    if (!checkRate(data.reference.slice(0, 12))) {
      return { ok: false, error: "rate_limited" };
    }

    const supabase = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );

    const { data: rows, error } = await supabase.rpc("verify_document", {
      _reference: data.reference,
    });

    if (error || !rows || rows.length === 0) {
      return { ok: false, error: "not_found" };
    }
    const row = rows[0];

    // Signed URL — generated via the admin client (service role) so it works
    // even though the bucket is private and the caller is anonymous.
    let signedUrl: string | null = null;
    const expiresInSeconds = 300; // 5 min, per cahier des charges
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      // Need the storage_path — fetch it admin-side (never returned to client).
      const { data: doc } = await supabaseAdmin
        .from("secured_documents")
        .select("storage_path")
        .eq("reference", data.reference)
        .maybeSingle();
      if (doc?.storage_path) {
        const { data: signed } = await supabaseAdmin.storage
          .from("secured-documents")
          .createSignedUrl(doc.storage_path, expiresInSeconds);
        signedUrl = signed?.signedUrl ?? null;
      }
    } catch (e) {
      console.error("[verifyDocument] sign error", e);
    }

    return {
      ok: true,
      reference: row.reference,
      document_type: row.document_type,
      issued_at: row.issued_at,
      issuer: row.issuer,
      description_fr: row.description_fr,
      description_en: row.description_en,
      artwork: {
        title: row.artwork_title,
        slug: row.artwork_slug,
        image_url: row.artwork_image_url,
        artist: row.artwork_artist,
      },
      museum: { name: row.museum_name, slug: row.museum_slug },
      signedUrl,
      expiresInSeconds,
    };
  });