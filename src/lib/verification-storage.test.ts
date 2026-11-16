import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

test("0346781026 PDF can be signed with only the public key and its exact reference", async () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public backend configuration required");
  const client = (reference: string) => createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { "x-document-reference": reference },
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const allowed = client("0346781026");
  const { data: rows, error } = await allowed.rpc("verify_document", { _reference: "0346781026" });
  assert.equal(error, null);
  const path = rows?.[0]?.storage_path;
  if (!path) throw new Error("The requested dossier must contain a PDF");
  const signed = await allowed.storage.from("secured-documents").createSignedUrl(path, 300);
  assert.equal(signed.error, null);
  assert.ok(signed.data?.signedUrl);
});

test("a different reference cannot sign the PDF belonging to 0346781026", async () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Public backend configuration required");
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { data: rows } = await client.rpc("verify_document", { _reference: "0346781026" });
  const path = rows?.[0]?.storage_path;
  if (!path) throw new Error("The requested dossier must contain a PDF");
  const denied = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { "x-document-reference": "NONEXISTENT-0346781026" } },
  });
  const result = await denied.storage.from("secured-documents").createSignedUrl(path, 300);
  assert.ok(result.error);
  assert.equal(result.data, null);
});