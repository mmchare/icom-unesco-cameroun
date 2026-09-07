import { createServerFn } from "@tanstack/react-start";
import { getSession, useSession } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";

import {
  getAdminSessionConfig,
  type AdminSession,
} from "./admin-session.server";

// ---------- session helpers ----------

async function assertAdmin() {
  const cfg = getAdminSessionConfig();
  const session = await getSession<AdminSession>(cfg);
  if (!session.data?.authenticated) {
    throw new Error("unauthorized");
  }
}

// Brute-force protection for the login endpoint (per server instance).
const loginAttempts = new Map<string, { count: number; reset: number }>();
const LOGIN_WINDOW_MS = 60_000;
const LOGIN_MAX = 5;
function checkLoginRate(key: string) {
  const now = Date.now();
  const cur = loginAttempts.get(key);
  if (!cur || cur.reset < now) {
    loginAttempts.set(key, { count: 1, reset: now + LOGIN_WINDOW_MS });
    return true;
  }
  cur.count++;
  return cur.count <= LOGIN_MAX;
}

function passwordMatches(input: string, expected: string) {
  const inputHash = createHash("sha256").update(input, "utf8").digest();
  const expectedHash = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(inputHash, expectedHash);
}

// ---------- auth ----------

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) =>
    z.object({ password: z.string().min(1).max(256) }).parse(data),
  )
  .handler(async ({ data }) => {
    if (!checkLoginRate("global")) {
      return { ok: false as const, error: "rate_limited" as const };
    }
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) {
      console.error("[adminLogin] ADMIN_PASSWORD not set");
      return { ok: false as const, error: "config" as const };
    }
    if (!passwordMatches(data.password, expected)) {
      return { ok: false as const, error: "bad_password" as const };
    }
    const session = await useSession<AdminSession>(getAdminSessionConfig());
    await session.update({ authenticated: true, loggedAt: Date.now() });
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(
  async () => {
    const session = await useSession<AdminSession>(getAdminSessionConfig());
    await session.clear();
    return { ok: true };
  },
);

export const adminCheck = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ authenticated: boolean }> => {
    try {
      const session = await getSession<AdminSession>(getAdminSessionConfig());
      return { authenticated: !!session.data?.authenticated };
    } catch {
      return { authenticated: false };
    }
  },
);

// ---------- museums ----------

const museumSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/, "slug: a-z, 0-9, -"),
  name: z.string().trim().min(2).max(160),
  city: z.string().trim().max(120).nullable().optional(),
  region: z.string().trim().max(120).nullable().optional(),
  founded_year: z.number().int().min(1500).max(2100).nullable().optional(),
  address: z.string().trim().max(400).nullable().optional(),
  cover_image_url: z.string().url().max(2000).nullable().optional(),
  description_fr: z.string().trim().max(4000).nullable().optional(),
  description_en: z.string().trim().max(4000).nullable().optional(),
  history_fr: z.string().trim().max(8000).nullable().optional(),
  history_en: z.string().trim().max(8000).nullable().optional(),
});

export const saveMuseum = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => museumSchema.parse(data))
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { id, ...rest } = data;
      const { error } = await supabaseAdmin.from("museums").update(rest).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { id: _omit, ...rest } = data;
      const { error } = await supabaseAdmin.from("museums").insert(rest);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteMuseum = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("museums").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- artworks ----------

const artworkSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(200),
  museum_id: z.string().uuid().nullable().optional(),
  artist: z.string().trim().max(160).nullable().optional(),
  period: z.string().trim().max(120).nullable().optional(),
  origin_region: z.string().trim().max(120).nullable().optional(),
  material: z.string().trim().max(160).nullable().optional(),
  year_created: z.string().trim().max(80).nullable().optional(),
  inventory_number: z.string().trim().max(120).nullable().optional(),
  image_url: z.string().url().max(2000).nullable().optional(),
  description_fr: z.string().trim().max(4000).nullable().optional(),
  description_en: z.string().trim().max(4000).nullable().optional(),
});

export const saveArtwork = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => artworkSchema.parse(data))
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.id) {
      const { id, ...rest } = data;
      const { error } = await supabaseAdmin.from("artworks").update(rest).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { id: _omit, ...rest } = data;
      const { error } = await supabaseAdmin.from("artworks").insert(rest);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteArtwork = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("artworks").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- secured documents (dossiers de vérification) ----------

const docMetaSchema = z.object({
  id: z.string().uuid().optional(),
  reference: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(/^[A-Za-z0-9._\-\/]+$/, "reference: letters, digits, . _ - /"),
  document_type: z.enum(["contract", "certificate", "deed", "provenance"]),
  artwork_id: z.string().uuid().nullable().optional(),
  issued_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  issuer: z.string().trim().max(160).nullable().optional(),
  title_fr: z.string().trim().max(240).nullable().optional(),
  title_en: z.string().trim().max(240).nullable().optional(),
  holder_name: z.string().trim().max(200).nullable().optional(),
  holder_nationality: z.string().trim().max(120).nullable().optional(),
  seller_name: z.string().trim().max(200).nullable().optional(),
  collection_name: z.string().trim().max(200).nullable().optional(),
  origin_region: z.string().trim().max(160).nullable().optional(),
  notice_fr: z.string().trim().max(6000).nullable().optional(),
  notice_en: z.string().trim().max(6000).nullable().optional(),
  history_fr: z.string().trim().max(12000).nullable().optional(),
  history_en: z.string().trim().max(12000).nullable().optional(),
  description_fr: z.string().trim().max(12000).nullable().optional(),
  description_en: z.string().trim().max(12000).nullable().optional(),
});

const pieceMetaSchema = z.object({
  caption_fr: z.string().trim().max(1000).nullable().optional(),
  caption_en: z.string().trim().max(1000).nullable().optional(),
  watermark: z.string().trim().max(40).nullable().optional(),
});

const ALLOWED_PIECE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

/**
 * Create or update a secured document (dossier).
 * FormData fields:
 *  - meta:        JSON metadata (see docMetaSchema)
 *  - file:        optional main PDF
 *  - pieces:      0..n additional files (images or PDF)
 *  - pieces_meta: JSON array of captions, aligned with `pieces`
 */
export const saveSecuredDocument = createServerFn({ method: "POST" })
  .inputValidator((data: FormData) => {
    if (!(data instanceof FormData)) throw new Error("expected FormData");
    const metaRaw = data.get("meta");
    if (typeof metaRaw !== "string") throw new Error("missing meta");
    const meta = docMetaSchema.parse(JSON.parse(metaRaw));

    const file = data.get("file");
    const pdf = file instanceof File && file.size > 0 ? file : null;
    if (pdf) {
      if (pdf.type !== "application/pdf") throw new Error("PDF only");
      if (pdf.size > 20 * 1024 * 1024) throw new Error("max 20 MB");
    }

    const rawPieces = data
      .getAll("pieces")
      .filter((p): p is File => p instanceof File && p.size > 0);
    if (rawPieces.length > 24) throw new Error("24 pièces maximum");
    for (const p of rawPieces) {
      if (!ALLOWED_PIECE_TYPES.includes(p.type)) {
        throw new Error(`Type non supporté: ${p.name} (PDF, JPG, PNG, WEBP)`);
      }
      if (p.size > 20 * 1024 * 1024) throw new Error(`${p.name}: 20 Mo max`);
    }
    const piecesMetaRaw = data.get("pieces_meta");
    const piecesMeta = z
      .array(pieceMetaSchema)
      .parse(typeof piecesMetaRaw === "string" ? JSON.parse(piecesMetaRaw) : []);

    return { meta, pdf, pieces: rawPieces, piecesMeta };
  })
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { meta, pdf, pieces, piecesMeta } = data;
    const safeRef = meta.reference.replace(/[^A-Za-z0-9._-]/g, "_");

    // Main PDF (optional).
    let storage_path: string | null = null;
    if (pdf) {
      const path = `${safeRef}/${Date.now()}.pdf`;
      const bytes = new Uint8Array(await pdf.arrayBuffer());
      const { error: upErr } = await supabaseAdmin.storage
        .from("secured-documents")
        .upload(path, bytes, { contentType: "application/pdf", upsert: false });
      if (upErr) throw new Error("upload failed: " + upErr.message);
      storage_path = path;
    }

    let documentId = meta.id ?? null;
    if (meta.id) {
      const { id, ...rest } = meta;
      const patch = storage_path ? { ...rest, storage_path } : { ...rest };
      const { error } = await supabaseAdmin
        .from("secured_documents")
        .update(patch)
        .eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { id: _omit, ...rest } = meta;
      const { data: inserted, error } = await supabaseAdmin
        .from("secured_documents")
        .insert({ ...rest, storage_path })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      documentId = inserted.id;
    }

    // Additional pieces (images / PDF) with bilingual captions.
    if (documentId && pieces.length > 0) {
      const { data: existing } = await supabaseAdmin
        .from("secured_document_files")
        .select("sort_order")
        .eq("document_id", documentId)
        .order("sort_order", { ascending: false })
        .limit(1);
      let order = (existing?.[0]?.sort_order ?? -1) + 1;

      for (let i = 0; i < pieces.length; i++) {
        const piece = pieces[i];
        const ext = piece.type === "application/pdf" ? "pdf" : piece.name.split(".").pop() || "jpg";
        const path = `${safeRef}/pieces/${Date.now()}-${i}.${ext}`;
        const bytes = new Uint8Array(await piece.arrayBuffer());
        const { error: upErr } = await supabaseAdmin.storage
          .from("secured-documents")
          .upload(path, bytes, { contentType: piece.type, upsert: false });
        if (upErr) throw new Error(`upload ${piece.name}: ${upErr.message}`);
        const pm = piecesMeta[i] ?? {};
        const { error: insErr } = await supabaseAdmin
          .from("secured_document_files")
          .insert({
            document_id: documentId,
            storage_path: path,
            kind: piece.type === "application/pdf" ? "pdf" : "image",
            caption_fr: pm.caption_fr ?? null,
            caption_en: pm.caption_en ?? null,
            watermark: pm.watermark ?? null,
            sort_order: order++,
          });
        if (insErr) throw new Error(insErr.message);
      }
    }

    return { ok: true, id: documentId };
  });

export const updateDocumentFile = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        caption_fr: z.string().trim().max(1000).nullable().optional(),
        caption_en: z.string().trim().max(1000).nullable().optional(),
        watermark: z.string().trim().max(40).nullable().optional(),
        sort_order: z.number().int().min(0).max(999).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin
      .from("secured_document_files")
      .update(patch)
      .eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteDocumentFile = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("secured_document_files")
      .select("storage_path")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await supabaseAdmin
      .from("secured_document_files")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    if (row?.storage_path) {
      await supabaseAdmin.storage.from("secured-documents").remove([row.storage_path]);
    }
    return { ok: true };
  });

export const deleteSecuredDocument = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(data),
  )
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Fetch paths first, then delete row (cascade) and files.
    const { data: row } = await supabaseAdmin
      .from("secured_documents")
      .select("storage_path")
      .eq("id", data.id)
      .maybeSingle();
    const { data: pieces } = await supabaseAdmin
      .from("secured_document_files")
      .select("storage_path")
      .eq("document_id", data.id);
    const { error } = await supabaseAdmin
      .from("secured_documents")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    const paths = [
      ...(row?.storage_path ? [row.storage_path] : []),
      ...((pieces ?? []).map((p) => p.storage_path)),
    ];
    if (paths.length > 0) {
      await supabaseAdmin.storage.from("secured-documents").remove(paths);
    }
    return { ok: true };
  });

// ---------- list helpers (admin-scoped reads) ----------

export const listAllAdminData = createServerFn({ method: "GET" }).handler(
  async () => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [museums, artworks, documents] = await Promise.all([
      supabaseAdmin.from("museums").select("*").order("name"),
      supabaseAdmin
        .from("artworks")
        .select("*, museums(name, slug)")
        .order("title"),
      supabaseAdmin
        .from("secured_documents")
        .select("*, artworks(title, slug), secured_document_files(*)")
        .order("created_at", { ascending: false }),
    ]);
    return {
      museums: museums.data ?? [],
      artworks: artworks.data ?? [],
      documents: documents.data ?? [],
    };
  },
);
