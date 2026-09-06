import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";

import {
  getAdminSessionConfig,
  type AdminSession,
} from "@/lib/admin-session.server";

// Plain HTML form login: works even if client-side JS has not hydrated yet.
const attempts = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60_000;
const MAX = 8;

function rateOk(key: string) {
  const now = Date.now();
  const cur = attempts.get(key);
  if (!cur || cur.reset < now) {
    attempts.set(key, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  cur.count++;
  return cur.count <= MAX;
}

function back(reason: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: `/admin-connexion?error=${reason}` },
  });
}

export const Route = createFileRoute("/api/public/admin-login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const form = await request.formData();
        const password = String(form.get("password") ?? "");
        if (!password || password.length > 256) return back("bad_password");
        if (!rateOk("global")) return back("rate_limited");

        const expected = process.env["ADMIN_PASSWORD"];
        if (!expected) return back("config");
        if (password !== expected) return back("bad_password");

        const session = await useSession<AdminSession>(getAdminSessionConfig());
        await session.update({ authenticated: true, loggedAt: Date.now() });

        return new Response(null, {
          status: 303,
          headers: { Location: "/admin" },
        });
      },
    },
  },
});
