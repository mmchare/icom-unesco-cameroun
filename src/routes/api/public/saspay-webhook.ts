import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";

/**
 * Webhook SasPay (https://app.saspay.me)
 *
 * Receives payment confirmations from the gateway and records them in the
 * `payments` table. The shared secret is SASPAY_WEBHOOK_SECRET — the same
 * value must be configured in the SasPay merchant dashboard so SasPay signs
 * each call with HMAC-SHA256 over the raw body.
 */

const SIGNED_HEADERS = ["x-saspay-signature", "x-signature", "x-webhook-signature", "x-saspay-hmac"];

function pick(obj: Record<string, unknown>, ...keys: string[]): unknown {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

const payloadSchema = z.object({
  transaction_id: z.string().trim().min(1).max(200),
  status: z.string().trim().min(1).max(60),
  reference_key: z.string().trim().max(80).nullish(),
  amount: z.union([z.number(), z.string()]).nullish(),
  currency: z.string().trim().max(10).nullish(),
  payer_name: z.string().trim().max(200).nullish(),
  payer_email: z.string().trim().max(200).nullish(),
  payer_phone: z.string().trim().max(60).nullish(),
});

function normalizeStatus(raw: string): "paid" | "failed" | "pending" {
  const s = raw.toLowerCase();
  if (/(success|successed|completed|complete|paid|approved|captured|valid)/.test(s)) return "paid";
  if (/(fail|error|cancel|cancel|declin|reject|refus|expire|abandon)/.test(s)) return "failed";
  return "pending";
}

function normalizeAmount(raw: unknown): number | null {
  if (raw == null) return null;
  const n = typeof raw === "number" ? raw : Number(String(raw).replace(/[^\d.,-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export const Route = createFileRoute("/api/public/saspay-webhook")({
  server: {
    handlers: {
      // Health check / endpoint registration test.
      GET: async () =>
        Response.json({ ok: true, endpoint: "saspay-webhook", method: "POST (signed)" }),

      OPTIONS: async () => new Response(null, { status: 204 }),

      POST: async ({ request }) => {
        const secret = process.env["SASPAY_WEBHOOK_SECRET"];
        if (!secret) {
          return Response.json({ error: "webhook_not_configured" }, { status: 503 });
        }

        const body = await request.text();
        if (!body) return Response.json({ error: "empty_body" }, { status: 400 });

        // Signature check: HMAC-SHA256 hex of the raw body.
        const provided = SIGNED_HEADERS.map((h) => request.headers.get(h)).find(Boolean);
        const providedHex = provided?.trim().replace(/^sha256=/i, "") ?? "";
        const expectedHex = createHmac("sha256", secret).update(body).digest("hex");
        const sigOk =
          providedHex.length > 0 &&
          providedHex.length === expectedHex.length &&
          timingSafeEqual(Buffer.from(providedHex, "utf8"), Buffer.from(expectedHex, "utf8"));

        if (!sigOk) {
          console.warn("[saspay-webhook] invalid or missing signature");
          return Response.json({ error: "invalid_signature" }, { status: 401 });
        }

        let parsedBody: unknown;
        try {
          parsedBody = JSON.parse(body);
        } catch {
          return Response.json({ error: "invalid_json" }, { status: 400 });
        }

        // SasPay payloads vary; flatten common envelopes (data / payload / transaction).
        const root =
          (parsedBody && typeof parsedBody === "object" && !Array.isArray(parsedBody)
            ? (parsedBody as Record<string, unknown>)
            : {}) as Record<string, unknown>;
        const nested = [root.data, root.payload, root.transaction, root.payment].find(
          (v) => v && typeof v === "object" && !Array.isArray(v),
        ) as Record<string, unknown> | undefined;
        const flat = { ...root, ...(nested ?? {}) };

        const txn = pick(flat, "transaction_id", "transactionId", "txn_id", "txnId", "id", "transaction_ref", "payment_id", "paymentId", "order_id", "orderId");
        const status = pick(flat, "status", "state", "payment_status", "paymentStatus", "result", "transaction_status");
        if (typeof txn !== "string" || typeof status !== "string") {
          return Response.json({ error: "missing_transaction_or_status" }, { status: 422 });
        }

        const ref = pick(flat, "reference_key", "referenceKey", "reference", "ref", "metadata_reference", "custom_reference", "document_ref", "order_reference");
        const parsed = payloadSchema.safeParse({
          transaction_id: txn,
          status,
          reference_key: typeof ref === "string" ? ref : null,
          amount: pick(flat, "amount", "total", "value", "amount_paid"),
          currency: pick(flat, "currency", "curr", "currency_code"),
          payer_name: pick(flat, "payer_name", "customer_name", "customer", "full_name", "payer"),
          payer_email: pick(flat, "payer_email", "customer_email", "email"),
          payer_phone: pick(flat, "payer_phone", "customer_phone", "phone", "msisdn"),
        });
        if (!parsed.success) {
          return Response.json({ error: "invalid_payload" }, { status: 422 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const d = parsed.data;
        const row = {
          provider: "saspay",
          transaction_id: d.transaction_id,
          reference_key: (d.reference_key ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "") || null,
          status: normalizeStatus(d.status),
          amount: normalizeAmount(d.amount),
          currency: d.currency ? d.currency.toUpperCase() : null,
          payer_name: d.payer_name ?? null,
          payer_email: d.payer_email ?? null,
          payer_phone: d.payer_phone ?? null,
          raw_payload: parsedBody as Record<string, unknown>,
        };

        const { error } = await (supabaseAdmin as any).from("payments").upsert(row, {
          onConflict: "provider,transaction_id",
          ignoreDuplicates: false,
        });
        if (error) {
          console.error("[saspay-webhook] db error:", error.message);
          return Response.json({ error: "storage_failed" }, { status: 500 });
        }

        // Always 200 so SasPay does not disable the webhook after retries.
        return Response.json({ ok: true });
      },
    },
  },
});
