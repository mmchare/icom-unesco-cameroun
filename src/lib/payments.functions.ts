import { createServerFn } from "@tanstack/react-start";
import { getSession } from "@tanstack/react-start/server";
import { z } from "zod";

import { getAdminSessionConfig, type AdminSession } from "./admin-session.server";

export const PAYMENT_KINDS = {
  international_registration: { fr: "Enregistrement international", en: "International registration" },
  collector_card: { fr: "Carte de collectionneur", en: "Collector card" },
  expertise: { fr: "Expertise / authentification", en: "Expertise / authentication" },
  export_certificate: { fr: "Certificat d'exportation", en: "Export certificate" },
  other: { fr: "Autre", en: "Other" },
} as const;
export type PaymentKind = keyof typeof PAYMENT_KINDS;

export type PaymentOption = {
  id: string;
  reference_key: string;
  kind: string;
  label_fr: string;
  label_en: string | null;
  description_fr: string | null;
  description_en: string | null;
  amount: number | null;
  currency: string;
  payment_url: string;
  active: boolean;
  show_amount: boolean;
  sort_order: number;
};

export function normalizeRef(v: string) {
  return v.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

async function assertAdmin() {
  const session = await getSession<AdminSession>(getAdminSessionConfig());
  if (!session.data?.authenticated) throw new Error("unauthorized");
}

const COLS =
  "id, reference_key, kind, label_fr, label_en, description_fr, description_en, amount, currency, payment_url, active, show_amount, sort_order";

// Public: active options for one or more search codes.
export const listPaymentOptionsForRefs = createServerFn({ method: "POST" })
  .inputValidator((d: { refs: string[] }) =>
    z.object({ refs: z.array(z.string().max(80)).min(1).max(5) }).parse(d),
  )
  .handler(async ({ data }): Promise<PaymentOption[]> => {
    const keys = [...new Set(data.refs.map(normalizeRef).filter((k) => k.length >= 3))];
    if (keys.length === 0) return [];
    // Public client (works on any host, incl. Vercel, without the service key).
    const { createClient } = await import("@supabase/supabase-js");
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
    const key =
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    const client = createClient(url!, key!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: rows, error } = await (client as any)
      .from("payment_options")
      .select(COLS)
      .in("reference_key", keys)
      .eq("active", true)
      .order("sort_order");
    if (error) {
      console.error("[listPaymentOptionsForRefs]", error.message);
      return [];
    }
    return (rows ?? []) as PaymentOption[];
  });

export const adminListPaymentOptions = createServerFn({ method: "GET" }).handler(
  async (): Promise<PaymentOption[]> => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("payment_options")
      .select(COLS)
      .order("reference_key")
      .order("sort_order");
    if (error) throw new Error(error.message);
    return (data ?? []) as PaymentOption[];
  },
);

const optionSchema = z.object({
  id: z.string().uuid().optional(),
  reference_key: z.string().trim().min(3).max(80),
  kind: z.enum(Object.keys(PAYMENT_KINDS) as [PaymentKind, ...PaymentKind[]]),
  label_fr: z.string().trim().min(2).max(200),
  label_en: z.string().trim().max(200).nullable().optional(),
  description_fr: z.string().trim().max(3000).nullable().optional(),
  description_en: z.string().trim().max(3000).nullable().optional(),
  amount: z.number().min(0).max(100_000_000).nullable().optional(),
  currency: z.string().trim().min(3).max(3).default("USD"),
  payment_url: z
    .string()
    .trim()
    .url()
    .max(2000)
    .refine((u) => u.startsWith("https://"), "Lien https:// requis"),
  active: z.boolean().default(true),
  show_amount: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const savePaymentOption = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => optionSchema.parse(d))
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...rest } = data;
    const row = { ...rest, reference_key: normalizeRef(rest.reference_key), currency: rest.currency.toUpperCase() };
    const q = (supabaseAdmin as any).from("payment_options");
    const { error } = id ? await q.update(row).eq("id", id) : await q.insert(row);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deletePaymentOption = createServerFn({ method: "POST" })
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await assertAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("payment_options").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
