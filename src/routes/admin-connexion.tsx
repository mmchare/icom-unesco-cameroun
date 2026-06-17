import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { adminLogin } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin-connexion")({
  head: () => ({
    meta: [
      { title: "Accès administration — ICOM UNESCO Cameroun" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Page,
});

function Page() {
  const login = useServerFn(adminLogin);
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await login({ data: { password } });
      if (res.ok) {
        navigate({ to: "/admin" });
      } else if (res.error === "rate_limited") {
        setError("Trop de tentatives. Patientez une minute.");
      } else if (res.error === "config") {
        setError("Configuration serveur incomplète.");
      } else {
        setError("Mot de passe incorrect.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="container-museum py-24 max-w-md">
      <p className="eyebrow rule-accent">Espace réservé</p>
      <h1 className="mt-4 text-3xl">Administration</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        Accès restreint au comité éditorial de la plateforme.
      </p>
      <form onSubmit={onSubmit} className="mt-10 space-y-4">
        <label className="block">
          <span className="eyebrow">Mot de passe</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            autoComplete="current-password"
            required
            maxLength={256}
            className="mt-2 w-full border border-foreground px-4 py-3 bg-transparent font-mono text-sm outline-none focus:border-accent"
          />
        </label>
        {error && <p className="text-sm text-accent">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent transition-colors disabled:opacity-60"
        >
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </div>
  );
}