import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/admin-connexion")({
  validateSearch: z.object({ error: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Accès administration — ICOM UNESCO Cameroun" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Page,
});

const MESSAGES: Record<string, string> = {
  rate_limited: "Trop de tentatives. Patientez une minute.",
  config: "Configuration serveur incomplète.",
  bad_password: "Mot de passe incorrect.",
};

function Page() {
  const { error } = Route.useSearch();

  return (
    <div className="container-museum py-24 max-w-md">
      <p className="eyebrow rule-accent">Espace réservé</p>
      <h1 className="mt-4 text-3xl">Administration</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        Accès restreint au comité éditorial de la plateforme.
      </p>
      <form
        method="post"
        action="/api/public/admin-login"
        className="mt-10 space-y-4"
      >
        <label className="block">
          <span className="eyebrow">Mot de passe</span>
          <input
            type="password"
            name="password"
            autoFocus
            autoComplete="current-password"
            required
            maxLength={256}
            className="mt-2 w-full border border-foreground px-4 py-3 bg-transparent font-mono text-sm outline-none focus:border-accent"
          />
        </label>
        {error && (
          <p className="text-sm text-accent">
            {MESSAGES[error] ?? "Connexion impossible."}
          </p>
        )}
        <button
          type="submit"
          className="w-full px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent transition-colors"
        >
          Se connecter
        </button>
      </form>
    </div>
  );
}
