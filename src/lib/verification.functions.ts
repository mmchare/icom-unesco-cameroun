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

export type VerificationPiece = {
  kind: string;
  caption_fr: string | null;
  caption_en: string | null;
  watermark: string | null;
  signedUrl: string | null;
};

export type VerificationResult =
  | {
      ok: true;
      reference: string;
      document_type: string;
      title_fr: string | null;
      title_en: string | null;
      issued_at: string | null;
      issuer: string | null;
      holder_name: string | null;
      holder_nationality: string | null;
      seller_name: string | null;
      collection_name: string | null;
      origin_region: string | null;
      notice_fr: string | null;
      notice_en: string | null;
      history_fr: string | null;
      history_en: string | null;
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
      pieces: VerificationPiece[];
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

    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("Document verification is not configured");
    const supabase = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        headers: { "x-document-reference": data.reference },
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const { data: rows, error } = await supabase.rpc("verify_document", {
      _reference: data.reference,
    });

    if (error || !rows || rows.length === 0) {
      return { ok: false, error: "not_found" };
    }
    const row = rows[0];

    // Exact-reference storage access works on every host with only the public key.
    // The bucket stays private; unrelated paths cannot be signed with this reference.
    const expiresInSeconds = 300; // 5 min, per cahier des charges
    let signedUrl: string | null = null;
    let pieces: VerificationPiece[] = [];

    try {
      const sign = async (path: string) => {
        const { data: signed, error: signError } = await supabase.storage
          .from("secured-documents")
          .createSignedUrl(path, expiresInSeconds);
        if (signError) throw signError;
        if (!signed?.signedUrl) return null;
        const publicUrl = process.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || url;
        const browserUrl = new URL(signed.signedUrl);
        const publicBase = new URL(publicUrl);
        browserUrl.protocol = publicBase.protocol;
        browserUrl.host = publicBase.host;
        return browserUrl.toString();
      };

      if (row.storage_path) signedUrl = await sign(row.storage_path);

      const { data: fileRows, error: filesError } = await supabase.rpc("verify_document_files", {
        _reference: data.reference,
      });
      if (filesError) throw filesError;

      pieces = await Promise.all(
        (fileRows ?? []).map(async (f) => ({
          kind: f.kind,
          caption_fr: f.caption_fr,
          caption_en: f.caption_en,
          watermark: f.watermark,
          signedUrl: await sign(f.storage_path),
        })),
      );
    } catch (e) {
      console.error("[verifyDocument] sign error", e);
    }

    return {
      ok: true,
      reference: row.reference,
      document_type: row.document_type,
      title_fr: row.title_fr,
      title_en: row.title_en,
      issued_at: row.issued_at,
      issuer: row.issuer,
      holder_name: row.holder_name,
      holder_nationality: row.holder_nationality,
      seller_name: row.seller_name,
      collection_name: row.collection_name,
      origin_region: row.origin_region,
      notice_fr: row.notice_fr,
      notice_en: row.notice_en,
      history_fr: row.history_fr,
      history_en: row.history_en,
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
      pieces,
      expiresInSeconds,
    };
  });
