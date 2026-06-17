import { createServerFn } from "@tanstack/react-start";
import { getSession, useSession } from "@tanstack/react-start/server";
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
    if (data.password !== expected) {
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

// ---------- secured documents ----------

const docMetaSchema = z.object({
  id: z.string().uuid().optional(),
  reference: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .regex(/^[A-Za-z0-9._-]+$/, "reference: letters, digits, . _ -"),
  document_type: z.enum(["contract", "certificate", "deed", "provenance"]),
  artwork_id: z.string().uuid().nullable().optional(),
  issued_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  issuer: z.string().trim().max(160).nullable().optional(),
  description_fr: z.string().trim().max(4000).nullable().optional(),
  description_en: z.string().trim().max(4000).nullable().optional(),
});

/**
 * Create or update a secured document. The PDF (optional) is sent as FormData
 * under the "file" field; metadata travels as the "meta" JSON field.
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
    return { meta, pdf };
  })
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { meta, pdf } = data;

    // Upload (or replace) the PDF first if provided.
    let storage_path: string | null = null;
    if (pdf) {
      const safeRef = meta.reference.replace(/[^A-Za-z0-9._-]/g, "_");
      const path = `${safeRef}/${Date.now()}.pdf`;
      const bytes = new Uint8Array(await pdf.arrayBuffer());
      const { error: upErr } = await supabaseAdmin.storage
        .from("secured-documents")
        .upload(path, bytes, { contentType: "application/pdf", upsert: false });
      if (upErr) throw new Error("upload failed: " + upErr.message);
      storage_path = path;
    }

    if (meta.id) {
      const { id, ...rest } = meta;
      const patch: Record<string, unknown> = { ...rest };
      if (storage_path) patch.storage_path = storage_path;
      const { error } = await supabaseAdmin
        .from("secured_documents")
        .update(patch)
        .eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      if (!storage_path) {
        throw new Error("Un fichier PDF est requis pour créer un nouveau document.");
      }
      const { id: _omit, ...rest } = meta;
      const { error } = await supabaseAdmin.from("secured_documents").insert({
        ...rest,
        storage_path,
      });
      if (error) throw new Error(error.message);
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
    // Fetch path first, then delete row and file.
    const { data: row } = await supabaseAdmin
      .from("secured_documents")
      .select("storage_path")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await supabaseAdmin
      .from("secured_documents")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    if (row?.storage_path) {
      await supabaseAdmin.storage.from("secured-documents").remove([row.storage_path]);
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
        .select("*, artworks(title, slug)")
        .order("created_at", { ascending: false }),
    ]);
    return {
      museums: museums.data ?? [],
      artworks: artworks.data ?? [],
      documents: documents.data ?? [],
    };
  },
);