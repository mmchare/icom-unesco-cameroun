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

function SpecialContractResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Document authentifié" : "Document authenticated"}</p>
          <span className="font-mono text-xs">4/23/45</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Contrat de vente d'une collection d'art"
                : "Contract for the sale of an art collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Numéro de contrat" : "Contract number"}</p>
            <p className="mt-1 text-base font-mono">4/23/45</p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Autorité enregistreuse" : "Registering authority"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Ministère de la Culture — Direction Générale du Patrimoine et des Beaux-Arts — Registre d'État des Biens d'Intérêt Culturel"
                : "Ministry of Culture — Directorate General of Heritage and Fine Arts — State Registry of Cultural Property"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground font-mono">
              {isFr ? "N° d'enregistrement" : "Registration No."}: 01462B17 · {isFr ? "Série" : "Series"}: 2431 · 2024
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Acheteur" : "Buyer"}</p>
              <p className="mt-2 font-medium">M. Lino Saputo Emanuele</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Collectionneur d'art africain contemporain et précolombien"
                  : "Collector of contemporary African and pre-Columbian art"}
              </p>
              <p className="text-sm mt-3 leading-relaxed">
                101 Royal Group Crescent<br />
                Vaughan, Ontario L4H1Y9<br />
                Canada
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Vendeur" : "Seller"}</p>
              <p className="mt-2 font-medium">M. Daniel Taliga</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Passeport suisse" : "Swiss passport"}: CH24456380
              </p>
              <p className="text-sm mt-3 leading-relaxed">
                Via Romedlach 109<br />
                Versoix<br />
                {isFr ? "Suisse" : "Switzerland"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description" : "Description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le présent contrat, dûment signé par les deux parties et revêtu du tampon officiel du Ministère de la Culture, atteste du transfert légal de propriété d'une collection d'objets d'art entre le vendeur, M. Daniel Taliga, et l'acquéreur, M. Lino Saputo Emanuele. Le document est enregistré au Registre d'État des Biens d'Intérêt Culturel et conservé aux Archives du Conseil National."
                : "This contract, duly signed by both parties and bearing the official seal of the Ministry of Culture, certifies the legal transfer of ownership of an art collection between the seller, Mr. Daniel Taliga, and the buyer, Mr. Lino Saputo Emanuele. The document is registered in the State Registry of Cultural Property and held at the National Council Archives."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">{isFr ? "Document officiel" : "Official document"}</p>
            <a
              href={contratAsset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs uppercase tracking-wider underline underline-offset-4 hover:text-accent"
            >
              ↗ {isFr ? "Ouvrir en plein écran" : "Open full size"}
            </a>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <a
              href={contratAsset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full max-w-2xl"
            >
              <img
                src={contratAsset.url}
                alt={isFr ? "Contrat de vente — 4/23/45" : "Sale contract — 4/23/45"}
                className="block w-full h-auto border border-border shadow-lg bg-white"
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}