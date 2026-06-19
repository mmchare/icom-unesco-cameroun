import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { verifyDocument, type VerificationResult } from "@/lib/verification.functions";
import { useI18n } from "@/lib/i18n";
import contratAsset from "@/assets/contrat-4-23-45.jpg.asset.json";

const SPECIAL_CONTRACT_REF = "42345";

export const Route = createFileRoute("/verification")({
  head: () => ({
    meta: [
      { title: "Vérification documentaire — ICOM UNESCO Cameroun" },
      { name: "description", content: "Authentifiez les contrats, certificats et actes de provenance liés aux œuvres du patrimoine camerounais." },
      { property: "og:title", content: "Vérification documentaire" },
      { property: "og:description", content: "Service public d'authentification des documents officiels liés aux œuvres d'art." },
      { property: "og:url", content: "/verification" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "/verification" }],
  }),
  component: Page,
});

function Page() {
  const { t, lang } = useI18n();
  const verify = useServerFn(verifyDocument);
  const [reference, setReference] = useState("");
  const [specialMatch, setSpecialMatch] = useState(false);
  const mut = useMutation<VerificationResult, Error, string>({
    mutationFn: (ref) => verify({ data: { reference: ref } }),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = reference.trim();
    if (raw.length < 3) return;
    const digits = raw.replace(/\D/g, "");
    if (digits === SPECIAL_CONTRACT_REF) {
      mut.reset();
      setSpecialMatch(true);
      return;
    }
    setSpecialMatch(false);
    mut.mutate(raw);
  };

  const typeLabel = (k: string) => t(`verify.type.${k}`) || k;

  return (
    <div className="container-museum py-16 max-w-3xl">
      <p className="eyebrow rule-accent">{t("verify.eyebrow")}</p>
      <h1 className="mt-4 text-4xl md:text-5xl">{t("verify.title")}</h1>
      <p className="mt-6 text-muted-foreground">{t("verify.sub")}</p>

      <form onSubmit={onSubmit} className="mt-10 flex flex-col sm:flex-row gap-3 border border-foreground p-2">
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder={t("verify.placeholder")}
          className="flex-1 px-4 py-3 bg-transparent font-mono text-sm tracking-wider outline-none placeholder:text-muted-foreground"
          autoComplete="off"
          maxLength={64}
        />
        <button
          type="submit"
          disabled={mut.isPending}
          className="px-6 py-3 bg-foreground text-background uppercase tracking-wider text-sm hover:bg-accent transition-colors disabled:opacity-60"
        >
          {mut.isPending ? t("verify.searching") : t("verify.submit")}
        </button>
      </form>
      <p className="mt-3 eyebrow !text-[0.65rem]">{t("verify.demo")}</p>

      {specialMatch && <SpecialContractResult lang={lang} />}

      {mut.data && (
        <div className="mt-12">
          {mut.data.ok ? (
            <ResultCard result={mut.data} typeLabel={typeLabel} t={t} lang={lang} />
          ) : (
            <div className="border border-foreground p-6">
              <p className="eyebrow text-accent">✕ {mut.data.error === "rate_limited" ? t("verify.tooMany") : t("verify.notFound")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResultCard({
  result,
  typeLabel,
  t,
  lang,
}: {
  result: Extract<VerificationResult, { ok: true }>;
  typeLabel: (k: string) => string;
  t: (k: string) => string;
  lang: "fr" | "en";
}) {
  return (
    <article className="border border-foreground">
      <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
        <p className="eyebrow !text-background">✓ {t("verify.success")}</p>
        <span className="font-mono text-xs">{result.reference}</span>
      </div>
      <div className="grid md:grid-cols-12 gap-0">
        {result.artwork.image_url && (
          <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-muted overflow-hidden border-r border-border">
            <img src={result.artwork.image_url} alt={result.artwork.title ?? ""} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="md:col-span-7 p-6 space-y-5">
          <Field label={t("verify.field.type")} value={typeLabel(result.document_type)} />
          {result.issued_at && (
            <Field
              label={t("verify.field.issued")}
              value={new Date(result.issued_at).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            />
          )}
          {result.issuer && <Field label={t("verify.field.issuer")} value={result.issuer} />}
          {result.artwork.title && (
            <Field label={t("verify.field.artwork")} value={`${result.artwork.title}${result.artwork.artist ? " · " + result.artwork.artist : ""}`} />
          )}
          {result.museum.name && <Field label={t("verify.field.museum")} value={result.museum.name} />}

          {(lang === "fr" ? result.description_fr : result.description_en) && (
            <div>
              <p className="eyebrow">{t("verify.field.description")}</p>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">
                {(lang === "fr"
                  ? result.description_fr
                  : result.description_en) ?? ""}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-border">
            {result.signedUrl ? (
              <div className="space-y-3">
                <a
                  href={result.signedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-5 py-3 bg-accent text-accent-foreground uppercase tracking-wider text-xs hover:bg-foreground hover:text-background transition-colors"
                >
                  ↗ {t("verify.openDoc")}
                </a>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground italic">{t("verify.noFile")}</p>
            )}
          </div>
        </div>
      </div>

      {result.signedUrl && (
        <div className="border-t border-foreground">
          <p className="px-6 py-3 eyebrow bg-muted">{t("verify.field.viewer")}</p>
          <iframe
            src={result.signedUrl}
            title={`PDF ${result.reference}`}
            className="w-full h-[80vh] bg-muted"
          />
        </div>
      )}
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="eyebrow">{label}</p>
      <p className="mt-1 text-base">{value}</p>
    </div>
  );
}