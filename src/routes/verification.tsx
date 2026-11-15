import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { PaymentOptions } from "@/components/PaymentOptions";
import { PdfViewer } from "@/components/PdfViewer";
import { verifyDocument, type VerificationResult } from "@/lib/verification.functions";
import { useI18n } from "@/lib/i18n";
const CONTRAT_IMAGE_URL = "/documents/contrat-4-23-45.jpg";
const CERTIFICAT_IMAGE_URL = "/documents/certificat-09-35-00489.webp";
const CERTIFICAT_NGAMBE_IMAGE_URL = "/documents/certificat-09-35-00346.jpg";
const CERTIFICAT_NGAMBE_ORIGINAL_URL = "/documents/certificat-09-35-00346-original.jpg";
const HISTORIQUE_NGAMBE_URL = "/documents/historique-ngambe-tikar.jpg";
const CERTIFICAT_YAMBOYA_URL = "/documents/certificat-02-19-00755.jpg";
const HISTORIQUE_YAMBOYA_URL = "/documents/historique-yamboya-00755.jpg";
const ACTE_YAMBOYA_URL = "/documents/acte-authenticite-yamboya-00755.jpg";
const CERTIFICAT_MANFUT_URL = "/documents/certificat-05-12-00421.jpg";
const HISTORIQUE_MANFUT_URL = "/documents/historique-manfut-00421.jpg";
const ACTE_MANFUT_URL = "/documents/acte-authenticite-manfut-00421.jpg";
const CERTIFICAT_NGAMBUR_URL = "/documents/certificat-04-13-00329.webp";
const HISTORIQUE_NGAMBUR_URL = "/documents/historique-ngambur-00329.jpg";
const ACTE_NGAMBUR_URL = "/documents/acte-authenticite-ngambur-00329.jpg";
const COLLECTION_NGAMBUR_URL = "/documents/collection-ngambur-00329.jpg";
const COLLECTION_YAMBOYA_URL = "/documents/collection-yamboya-00755.jpg";
const COLLECTION_MANFUT_URL = "/documents/collection-manfut-00421.jpg";

const NJIDARA_ASSETS = {
  headsCollection: "/documents/njidara/187082.jpg",
  nsorohCollection: "/documents/njidara/187081.jpg",
  headsCertificate: "/documents/njidara/187424 (1).jpg",
  nsorohCertificate: "/documents/njidara/187425 (1).jpg",
};

const LOISEAU_ASSETS = {
  authenticite: "/documents/loiseau-iu24/certificat-authenticite-iu24.png",
  circulation: "/documents/loiseau-iu24/certificat-libre-circulation-iu24.png",
};



const SPECIAL_CERTIFICAT_NGAMBUR_REF = "041300329";
const SPECIAL_CONTRACT_REF = "42345";
const SPECIAL_CERTIFICAT_REF = "093500489";
const SPECIAL_CERTIFICAT_NGAMBE_REF = "093500346";
const SPECIAL_CERTIFICAT_YAMBOYA_REF = "021900755";
const SPECIAL_CERTIFICAT_MANFUT_REF = "051200421";
const SPECIAL_TITRE_LUYCX_REF = "98722024";
const SPECIAL_KONE_ORON_REF = "089726";
const SPECIAL_LOISEAU_REF = "2425";
const SPECIAL_ALSAHLI_REF = "YB0198457";
const SPECIAL_TALIGA_REF = "24170564";
const SPECIAL_JESSUA_REF = "005924";
const SPECIAL_ARMANDO_REF = "ARMAN-PTD-2026";
const SPECIAL_NJIDARA_REF = "NJIDARA-1947-1959";

const ALSAHLI_ASSETS = {
  licence: "/documents/alsahli-yb0198457/licence-minismidt.jpg",
  carte: "/documents/alsahli-yb0198457/carte-collectionneur.jpg",
  carteVerso: "/documents/alsahli-yb0198457/carte-id-verso.jpg",
};

const LUYCX_ASSETS = {
  finpar: "/documents/luycx-9872/finpar-titre-propriete.jpg",
  ordonnance: "/documents/luycx-9872/ordonnance-plus-values.jpg",
  dgi: "/documents/luycx-9872/dgi-pieces-a-fournir.jpg",
  unedoc: "/documents/luycx-9872/unedoc-unesco.jpg",
  carteCollectionneur: "/documents/luycx-9872/carte-collectionneur-unesco.jpg",
  carteIcom: "/documents/luycx-9872/carte-membre-icom.jpg",
  carteIcomModele: "/documents/luycx-9872/carte-membre-icom-modele.jpg",
  carteMnc: "/documents/luycx-9872/carte-icom-mnc.jpg",
};

const KONE_ORON_ASSETS = {
  statuettes: "/documents/kone-oron-089726/statuettes-oron.jpg",
  guerriers: "/documents/kone-oron-089726/guerriers-bakongo.jpg",
  portes: "/documents/kone-oron-089726/portes-grenier-dogon.jpg",
  carteArtisan: "/documents/kone-oron-089726/carte-artisan-mali.jpg",
  carteIcom: "/documents/kone-oron-089726/carte-icom.png",
  passeport: "/documents/kone-oron-089726/passeport-mali.jpg",
};

const TALIGA_ASSETS = {
  trone: "/documents/taliga-170564/collection-trone.jpg",
  statues1: "/documents/taliga-170564/collection-statues-1.jpg",
  statues2: "/documents/taliga-170564/collection-statues-2.jpg",
  statues3: "/documents/taliga-170564/collection-statues-3.jpg",
  certificatAuthenticite: "/documents/taliga-170564/certificat-authenticite.jpg",
  certificatOrigine: "/documents/taliga-170564/certificat-origine.jpg",
  titrePropriete: "/documents/taliga-170564/titre-propriete.jpg",
  certificatDroitVente: "/documents/taliga-170564/certificat-droit-vente.jpg",
  acteManuscrit: "/documents/taliga-170564/acte-authenticite-manuscrit.jpg",
};

const JESSUA_ASSETS = {
  collection: "/documents/jessua-005924/collection-kouram.jpg",
  certificatAuthenticite: "/documents/jessua-005924/certificat-authenticite.jpg",
  titreProprieteDG: "/documents/jessua-005924/titre-propriete-8u76.jpg",
  titreProprieteArrete: "/documents/jessua-005924/titre-propriete-5086.jpg",
  acteDeVente: "/documents/jessua-005924/acte-de-vente-kouram.jpg",
  ficheTechnique: "/documents/jessua-005924/fiche-technique-momaa.pdf",
  avisExpert: "/documents/jessua-005924/avis-expert-neue-galerie.pdf",
  catalogue: "/documents/jessua-005924/catalogue-objets.pdf",
};

const ARMANDO_ASSETS = {
  title: "/documents/armando-ptd-2026/titre-propriete-chaise-royale.jpg",
  idFront: "/documents/armando-ptd-2026/permis-texas-recto.jpg",
  idBack: "/documents/armando-ptd-2026/permis-texas-verso.jpg",
  collection: "/documents/armando-ptd-2026/chaise-royale-ensemble.jpg",
  chairDetail: "/documents/armando-ptd-2026/chaise-royale-detail.jpg",
  ngambeTitle: "/documents/armando-ptd-2026/titre-propriete-ngambe-tikar.jpg",
  ngambeCollection: "/documents/armando-ptd-2026/collection-ngambe-tikar.jpg",
  ngambeCollectionOutdoor: "/documents/armando-ptd-2026/collection-ngambe-tikar-exterieure.jpg",
};

export const Route = createFileRoute("/verification")({
  head: () => ({
    meta: [
      { title: "Vérification documentaire — ICOM UNESCO Cameroun" },
      { name: "description", content: "Authentifiez les contrats, certificats et actes de provenance liés aux œuvres du patrimoine camerounais." },
      { property: "og:title", content: "Vérification documentaire — ICOM UNESCO Cameroun" },
      { property: "og:description", content: "Service public d'authentification des documents officiels liés aux œuvres d'art." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/verification" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/verification" }],
  }),
  component: Page,
});

function Page() {
  const { t, lang } = useI18n();
  const verify = useServerFn(verifyDocument);
  const [reference, setReference] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");
  const [specialMatch, setSpecialMatch] = useState<null | "contract" | "certificat" | "certificat_ngambe" | "certificat_yamboya" | "certificat_manfut" | "certificat_ngambur" | "titre_luycx" | "kone_oron" | "loiseau" | "alsahli" | "taliga" | "jessua" | "armando" | "njidara">(null);
  const mut = useMutation<VerificationResult, Error, string>({
    mutationFn: (ref) => verify({ data: { reference: ref } }),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = reference.trim();
    if (raw.length < 3) return;
    setSubmittedRef(raw);
    const digits = raw.replace(/\D/g, "");
    const alnum = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (alnum === SPECIAL_ALSAHLI_REF || alnum.endsWith(SPECIAL_ALSAHLI_REF)) {
      mut.reset();
      setSpecialMatch("alsahli");
      return;
    }
    if (digits === SPECIAL_CONTRACT_REF) {
      mut.reset();
      setSpecialMatch("contract");
      return;
    }
    if (digits === SPECIAL_CERTIFICAT_REF) {
      mut.reset();
      setSpecialMatch("certificat");
      return;
    }
    if (digits === SPECIAL_CERTIFICAT_NGAMBE_REF) {
      mut.reset();
      setSpecialMatch("certificat_ngambe");
      return;
    }
    if (digits === SPECIAL_CERTIFICAT_YAMBOYA_REF) {
      mut.reset();
      setSpecialMatch("certificat_yamboya");
      return;
    }
    if (digits === SPECIAL_CERTIFICAT_MANFUT_REF) {
      mut.reset();
      setSpecialMatch("certificat_manfut");
      return;
    }
    if (digits === SPECIAL_CERTIFICAT_NGAMBUR_REF) {
      mut.reset();
      setSpecialMatch("certificat_ngambur");
      return;
    }
    if (digits === SPECIAL_TITRE_LUYCX_REF) {
      mut.reset();
      setSpecialMatch("titre_luycx");
      return;
    }
    if (digits === SPECIAL_KONE_ORON_REF) {
      mut.reset();
      setSpecialMatch("kone_oron");
      return;
    }
    if (digits === SPECIAL_LOISEAU_REF) {
      mut.reset();
      setSpecialMatch("loiseau");
      return;
    }
    if (digits === SPECIAL_TALIGA_REF) {
      mut.reset();
      setSpecialMatch("taliga");
      return;
    }
    if (digits === SPECIAL_JESSUA_REF) {
      mut.reset();
      setSpecialMatch("jessua");
      return;
    }
    if (alnum === SPECIAL_ARMANDO_REF.replace(/[^A-Z0-9]/g, "")) {
      mut.reset();
      setSpecialMatch("armando");
      return;
    }
    if (alnum === SPECIAL_NJIDARA_REF.replace(/[^A-Z0-9]/g, "")) {
      mut.reset();
      setSpecialMatch("njidara");
      return;
    }
    setSpecialMatch(null);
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

      {specialMatch === "contract" && <SpecialContractResult lang={lang} />}
      {specialMatch === "certificat" && <SpecialCertificatResult lang={lang} />}
      {specialMatch === "certificat_ngambe" && <SpecialCertificatNgambeResult lang={lang} />}
      {specialMatch === "certificat_yamboya" && <SpecialCertificatYamboyaResult lang={lang} />}
      {specialMatch === "certificat_manfut" && <SpecialCertificatManfutResult lang={lang} />}
      {specialMatch === "certificat_ngambur" && <SpecialCertificatNgamburResult lang={lang} />}
      {specialMatch === "titre_luycx" && <SpecialTitreLuycxResult lang={lang} />}
      {specialMatch === "kone_oron" && <SpecialKoneOronResult lang={lang} />}
      {specialMatch === "loiseau" && <SpecialLoiseauResult lang={lang} />}
      {specialMatch === "alsahli" && <SpecialAlsahliResult lang={lang} />}
      {specialMatch === "taliga" && <SpecialTaligaResult lang={lang} />}
      {specialMatch === "jessua" && <SpecialJessuaResult lang={lang} />}
      {specialMatch === "armando" && <SpecialArmandoResult lang={lang} />}
      {specialMatch === "njidara" && <SpecialNjidaraResult lang={lang} />}
      {specialMatch && <PaymentOptions refs={[submittedRef]} lang={lang} />}

      {mut.data && (
        <div className="mt-12">
          {mut.data.ok ? (
            <>
              <ResultCard result={mut.data} typeLabel={typeLabel} t={t} lang={lang} />
              <PaymentOptions refs={[submittedRef, mut.data.reference]} lang={lang} />
            </>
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
  const isFr = lang === "fr";
  const title = (isFr ? result.title_fr : result.title_en) ?? result.title_fr ?? result.title_en;
  const notice = isFr ? result.notice_fr : result.notice_en;
  const history = isFr ? result.history_fr : result.history_en;
  const description = isFr ? result.description_fr : result.description_en;
  const images = result.pieces.filter((p) => p.kind === "image" && p.signedUrl);
  const pdfPieces = result.pieces.filter((p) => p.kind === "pdf" && p.signedUrl);

  return (
    <article className="border border-foreground">
      <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between gap-4">
        <p className="eyebrow !text-background">✓ {t("verify.success")}</p>
        <span className="font-mono text-xs">{result.reference}</span>
      </div>

      {title && (
        <div className="px-6 pt-6">
          <h2 className="text-2xl md:text-3xl leading-tight">{title}</h2>
        </div>
      )}

      {notice && (
        <div className="mx-6 mt-6 border-l-4 border-accent bg-muted p-5">
          <p className="eyebrow text-accent">
            {isFr ? "Avis important" : "Important notice"}
          </p>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{notice}</p>
        </div>
      )}

      <div className="grid md:grid-cols-12 gap-0 mt-6">
        {result.artwork.image_url && (
          <div className="md:col-span-5 aspect-[4/3] md:aspect-auto bg-muted overflow-hidden border-r border-border">
            <img src={result.artwork.image_url} alt={result.artwork.title ?? ""} className="w-full h-full object-cover" />
          </div>
        )}
        <div className={`${result.artwork.image_url ? "md:col-span-7" : "md:col-span-12"} p-6 space-y-5`}>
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
          {result.collection_name && (
            <Field label={isFr ? "Collection" : "Collection"} value={result.collection_name} />
          )}
          {result.holder_name && (
            <Field
              label={isFr ? "Détenteur / titulaire" : "Holder"}
              value={`${result.holder_name}${result.holder_nationality ? " · " + result.holder_nationality : ""}`}
            />
          )}
          {result.seller_name && (
            <Field label={isFr ? "Cédant / vendeur" : "Seller / grantor"} value={result.seller_name} />
          )}
          {result.origin_region && (
            <Field label={isFr ? "Région d'origine" : "Region of origin"} value={result.origin_region} />
          )}
          {result.artwork.title && (
            <Field label={t("verify.field.artwork")} value={`${result.artwork.title}${result.artwork.artist ? " · " + result.artwork.artist : ""}`} />
          )}
          {result.museum.name && <Field label={t("verify.field.museum")} value={result.museum.name} />}

          {description && (
            <div>
              <p className="eyebrow">{t("verify.field.description")}</p>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{description}</p>
            </div>
          )}

          {history && (
            <div>
              <p className="eyebrow">{isFr ? "Historique" : "History"}</p>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{history}</p>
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
              result.pieces.length === 0 && (
                <p className="text-xs text-muted-foreground italic">{t("verify.noFile")}</p>
              )
            )}
          </div>
        </div>
      </div>

      {images.length > 0 && (
        <div className="border-t border-foreground">
          <p className="px-6 py-3 eyebrow bg-muted">
            {isFr ? "Pièces et constat visuel" : "Exhibits and visual record"}
          </p>
          <div className="p-6 grid sm:grid-cols-2 gap-6">
            {images.map((p, i) => (
              <figure key={i} className="border border-border">
                <div className="relative bg-muted">
                  <img
                    src={p.signedUrl ?? undefined}
                    alt={(isFr ? p.caption_fr : p.caption_en) ?? `${result.reference} — ${i + 1}`}
                    className="w-full h-auto"
                    loading="lazy"
                  />
                  {p.watermark && (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="rotate-[-25deg] text-5xl md:text-6xl font-bold uppercase tracking-widest text-accent/70">
                        {p.watermark}
                      </span>
                    </span>
                  )}
                </div>
                {(isFr ? p.caption_fr : p.caption_en) && (
                  <figcaption className="p-4 text-xs leading-relaxed text-muted-foreground whitespace-pre-line">
                    {(isFr ? p.caption_fr : p.caption_en)}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}

      {pdfPieces.map((p, i) => (
        <div key={`pdf-${i}`} className="border-t border-foreground">
          <p className="px-6 py-3 eyebrow bg-muted">
            {(isFr ? p.caption_fr : p.caption_en) ?? t("verify.field.viewer")}
          </p>
          {p.signedUrl && <PdfViewer src={p.signedUrl} title={`PDF ${result.reference} ${i}`} lang={lang} />}
        </div>
      ))}

      {result.signedUrl && (
        <div className="border-t border-foreground">
          <p className="px-6 py-3 eyebrow bg-muted">{t("verify.field.viewer")}</p>
          <PdfViewer
            src={result.signedUrl}
            title={`PDF ${result.reference}`}
            lang={lang}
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
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Document officiel" : "Official document"}</p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CONTRAT_IMAGE_URL}
              alt={isFr ? "Contrat de vente — 4/23/45" : "Sale contract — 4/23/45"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatNgamburResult({
  lang,
}: {
  lang: "fr" | "en";
}) {
  const isFr = lang === "fr";

  return (
    <div className="mt-12">
      <article className="border border-foreground mb-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Constat visuel de la collection" : "Visual record of the collection"}
          </p>
          <span className="font-mono text-xs">04/13/00329</span>
        </div>
        <div className="border-b border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={COLLECTION_NGAMBUR_URL}
            alt={isFr
              ? "Les six pierres tombales du Village Yamboya photographiées en place, dossier 04/13/00329"
              : "The six Yamboya Village tombstones photographed in situ, file 04/13/00329"}
            className="block w-full max-w-3xl h-auto border border-border shadow-lg"
            loading="lazy"
          />
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Photographie d'expertise de la collection certifiée : les six (06) pierres tombales du Village Yamboya, présentées plantées dans un sol latéritique ocre conformément à leur mode d'implantation coutumier, seule la partie sculptée émergeant du sol."
              : "Expert photograph of the certified collection: the six (06) Yamboya Village tombstones, shown planted in ochre lateritic soil in accordance with their customary setting, with only the carved section emerging from the ground."}
          </p>
          <p>
            {isFr
              ? "Observations : chaque monolithe porte un visage humain stylisé — nez plat, yeux en bouton, bouche absente ou à peine indiquée — traité en bas-relief peu profond. Les hauteurs visibles s'échelonnent d'environ 20 à 45 cm ; la pierre, de grain clair, présente une patine différenciée entre la partie exposée et la partie enfouie, marquée de pigments ocre. Deux pièces conservent des rainures parallèles interprétées comme scarifications rituelles."
              : "Observations: each monolith bears a stylised human face — flat nose, button eyes, absent or barely indicated mouth — worked in shallow relief. Visible heights range from roughly 20 to 45 cm; the light-grained stone shows a differentiated patina between the exposed and buried sections, the latter marked with ochre pigments. Two pieces retain parallel grooves read as ritual scarifications."}
          </p>
          <p>
            {isFr
              ? "Conclusion de l'expert : l'homogénéité stylistique, la nature du matériau et l'usure des surfaces sont cohérentes avec la notice historique n° 123-12-02-2016-CM et avec l'acte d'authenticité original du dossier 04/13/00329/C-AUTH."
              : "Expert conclusion: the stylistic homogeneity, the nature of the material and the surface wear are consistent with historical record no. 123-12-02-2016-CM and with the original deed of authenticity of file 04/13/00329/C-AUTH."}
          </p>
        </div>
      </article>

      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Certificat authentifié" : "Certificate authenticated"}
          </p>

          <span className="font-mono text-xs">
            04/13/00329/C-AUTH
          </span>
        </div>

        <div className="p-6 space-y-6">

          <div>
            <p className="eyebrow">
              {isFr ? "Type de document" : "Document type"}
            </p>

            <p className="mt-1">
              {isFr
                ? "Certificat d'authenticité — Collection de pierres tombales du Village Yamboya"
                : "Certificate of authenticity — Yamboya Village tombstones collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">
              {isFr
                ? "Numéro d'enregistrement UNESCO"
                : "UNESCO registration number"}
            </p>

            <p className="font-mono mt-1">
              04/13/00329/C-AUTH
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              {isFr
                ? "Enregistré auprès de l'UNESCO depuis 1991 — UNICOM Cameroon"
                : "Registered with UNESCO since 1991 — UNICOM Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">
              {isFr ? "Origine" : "Origin"}
            </p>

            <p className="mt-1">
              {isFr
                ? "Village Yamboya — Autorités coutumières du Cameroun"
                : "Yamboya Village — Customary authorities of Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">
              {isFr ? "Date d'établissement" : "Date of issue"}
            </p>

            <p className="mt-1">
              {isFr
                ? "13 avril 1802"
                : "13 April 1802"}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">

            <div>
              <p className="eyebrow text-accent">
                {isFr ? "Chef du village" : "Village chief"}
              </p>

              <p className="mt-2 font-medium">
                NGANJU MOISE
              </p>

              <p className="text-sm text-muted-foreground">
                {isFr
                  ? "Autorité coutumière — Village Yamboya"
                  : "Customary authority — Yamboya Village"}
              </p>
            </div>

            <div>
              <p className="eyebrow text-accent">
                {isFr ? "Expert certificateur" : "Certifying expert"}
              </p>

              <p className="mt-2 font-medium">
                NTANJI LOIC
              </p>

              <p className="text-sm text-muted-foreground">
                {isFr
                  ? "Historien et expert en art africain"
                  : "Historian and African art expert"}
              </p>
            </div>

          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">
              {isFr
                ? "Collection certifiée"
                : "Certified collection"}
            </p>

            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>
                {isFr
                  ? "Six (06) pierres tombales traditionnelles"
                  : "Six (06) traditional tombstones"}
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">
              {isFr ? "Description" : "Description"}
            </p>

            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Établi le 13 avril 1802, ce certificat atteste de l'authenticité d'une collection de six (06) pierres tombales traditionnelles provenant du Village Yamboya. Conservées comme témoins des pratiques funéraires anciennes de la communauté, ces pièces présentent un intérêt historique, culturel et patrimonial majeur. Leur étude a permis de documenter les traditions locales ainsi que les savoir-faire associés à leur réalisation. Cette collection est enregistrée auprès de l'UNESCO depuis 1991 sous la référence 04/13/00329/C-AUTH. Le présent document constitue l'attestation officielle de cette authentification et de son inscription dans les archives patrimoniales."
                : "Issued on 13 April 1802, this certificate attests to the authenticity of a collection of six (06) traditional tombstones originating from Yamboya Village. Preserved as witnesses to the community's ancestral funerary traditions, these objects possess significant historical and cultural value. The collection has been registered with UNESCO since 1991 under reference 04/13/00329/C-AUTH."}
            </p>
          </div>

          <div className="pt-6 border-t border-border">
            <img
              src={CERTIFICAT_NGAMBUR_URL}
              alt="Certificat Village Yamboya"
              className="w-full rounded border"
            />
          </div>

        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Historique de la collection" : "Collection history"}
          </p>
          <span className="font-mono text-xs">123-12-02-2016-CM</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Notice historique n° 123-12-02-2016-CM établie par les services du patrimoine (République du Cameroun — Paix, Travail, Patrie) et consacrée à la collection de pierres tombales YAMBOYA. Classification : MONOLITHE ; groupe culturel : Adamaoua — Cameroun, Yamboya, chefferie de Bakim ; matière : pierre (stéatite locale) ; datation : 1795 ans ; dimensions moyennes : H = 60 cm — L = 30 cm."
              : "Historical record no. 123-12-02-2016-CM issued by the heritage services (Republic of Cameroon — Peace, Work, Fatherland) and devoted to the YAMBOYA tombstone collection. Classification: MONOLITH; cultural group: Adamawa — Cameroon, Yamboya, Bakim chiefdom; material: stone (local steatite); dating: 1795 years; average dimensions: H = 60 cm — W = 30 cm."}
          </p>
          <p>
            {isFr
              ? "La notice replace ces monolithes dans la grande tradition africaine de la sculpture sur pierre, des monolithes de Gohitafla aux statues nomoli, en passant par les mégalithes d'Akwanshi taillés le long de la Cross River (Nigéria/Cameroun). Chez les Yamboya de Bakim, les pierres dressées servaient d'intermédiaires avec les ancêtres et de repères territoriaux."
              : "The record places these monoliths within the broader African tradition of stone sculpture, from the Gohitafla monoliths to the nomoli figures and the Akwanshi megaliths carved along the Cross River (Nigeria/Cameroon). Among the Yamboya of Bakim, the standing stones served as intermediaries with the ancestors and as territorial markers."}
          </p>
          <p>
            {isFr
              ? "Technique : taille, ciselage, lissage et polissage de la pierre naturelle (stéatite, serpentine, granit, calcaire). Chaque pièce est façonnée à la main, les lignes et la texture naturelles guidant le dessin ; le résultat est un ensemble de bustes stylisés, de figures animales et du symbole dit du « penseur », chaque exemplaire demeurant unique."
              : "Technique: carving, chiselling, smoothing and polishing of natural stone (steatite, serpentine, granite, limestone). Each piece is hand-worked, with the stone's natural lines and texture guiding the design; the result is a set of stylised busts, animal figures and the so-called \"thinker\" symbol, each example remaining unique."}
          </p>
          <p>
            {isFr
              ? "Le document est authentifié par les empreintes digitales du Chef du village, d'un Notable et du Sage, et porte le cachet « France Combattante — Chancellerie »."
              : "The document is authenticated by the fingerprints of the Village Chief, a Notable and the Elder, and bears the \"France Combattante — Chancellerie\" stamp."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={HISTORIQUE_NGAMBUR_URL}
            alt={isFr
              ? "Historique 123-12-02-2016-CM de la collection en pierre tombale Yamboya"
              : "Historical record 123-12-02-2016-CM of the Yamboya tombstone collection"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Acte d'authenticité original" : "Original deed of authenticity"}
          </p>
          <span className="font-mono text-xs">1808</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Acte d'authenticité original rédigé sur papier d'écorce, aujourd'hui fragmentaire et fortement patiné (lacune centrale, bords érodés). Le feuillet, photographié au verso, porte l'en-tête « République Fédérale du Cameroun » et la mention « CERTIFICAT D'AUTHENTICITÉ »."
              : "Original deed of authenticity written on bark paper, now fragmentary and heavily patinated (central loss, eroded edges). The leaf, photographed from the reverse, bears the heading \"Federal Republic of Cameroon\" and the words \"CERTIFICATE OF AUTHENTICITY\"."}
          </p>
          <p>
            {isFr
              ? "Le texte relate la visite des chefferies effectuée dans les années 1808 auprès du village, la collecte des pierres conservées par la communauté et la remise des monolithes au Chargé de patrimoine. Y figurent les mentions du Chef du village et les noms des dépositaires : EYAMBEL GUSTAVE, MBA BERNARD et ODZEBOO."
              : "The text recounts the visit to the chiefdoms carried out in the 1808s, the gathering of the stones kept by the community and the handing over of the monoliths to the Heritage Officer. It records the Village Chief and the names of the custodians: EYAMBEL GUSTAVE, MBA BERNARD and ODZEBOO."}
          </p>
          <p>
            {isFr
              ? "État de conservation : support fragilisé, encre pâlie mais lisible par transparence. Cette pièce constitue la source primaire du dossier 04/13/00329/C-AUTH et confirme la chaîne de provenance coutumière de la collection."
              : "Condition: weakened support, faded ink still legible by transparency. This piece is the primary source of file 04/13/00329/C-AUTH and confirms the customary chain of provenance of the collection."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={ACTE_MANFUT_URL}
            alt={isFr
              ? "Acte d'authenticité original sur papier d'écorce — dossier 04/13/00329"
              : "Original deed of authenticity on bark paper — file 04/13/00329"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatYamboyaResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground mb-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Constat visuel de la collection" : "Visual record of the collection"}
          </p>
          <span className="font-mono text-xs">02/19/00755/C-AUTH</span>
        </div>
        <div className="border-b border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={COLLECTION_YAMBOYA_URL}
            alt={isFr
              ? "Les huit pierres tombales du Village Ngambur photographiées en place, dossier 02/19/00755"
              : "The eight tombstones of Ngambur Village photographed in situ, file 02/19/00755"}
            className="block w-full max-w-3xl h-auto border border-border shadow-lg"
            loading="lazy"
          />
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Photographie d'expertise de la collection certifiée : les huit (08) pierres tombales du Village Ngambur, alignées sur un sol latéritique ocre devant un couvert végétal. Chaque stèle présente un visage humain stylisé — yeux en bouton, nez plat, bouche absente — gravé dans la pierre locale selon la tradition NGAMBUR. La disposition en file respecte le protocole de documentation appliqué lors de l'enquête de 1795."
              : "Expert photograph of the certified collection: the eight (08) tombstones of Ngambur Village, lined up on ochre lateritic soil in front of vegetation. Each stele bears a stylised human face — button eyes, flat nose, absent mouth — carved in local stone according to NGAMBUR tradition. The row arrangement follows the documentation protocol applied during the 1795 survey."}
          </p>
          <p>
            {isFr
              ? "Cette prise de vue constitue la preuve matérielle complémentaire du certificat d'authenticité UNESCO 02/19/00755/C-AUTH et atteste de l'unité et de l'intégrité du lot de huit pierres tombales répertoriées."
              : "This photograph constitutes supplementary material evidence for UNESCO certificate of authenticity 02/19/00755/C-AUTH and attests to the unity and integrity of the lot of eight listed tombstones."}
          </p>
        </div>
      </article>

      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Certificat authentifié" : "Certificate authenticated"}</p>
          <span className="font-mono text-xs">02/19/00755/C-AUTH</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Certificat d'authenticité — Collection de pierres tombales du Village Ngambur"
                : "Certificate of authenticity — Ngambur Village tombstones collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Numéro d'enregistrement UNESCO" : "UNESCO registration number"}</p>
            <p className="mt-1 text-base font-mono">02/19/00755/C-AUTH</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Enregistré auprès de l'UNESCO depuis 1991 — UNICOM Cameroon"
                : "Registered with UNESCO since 1991 — UNICOM Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Origine" : "Origin"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Village Ngambur — Chefferies traditionnelles, Cameroun (devise : Paix — Travail — Patrie)"
                : "Ngambur Village — Traditional chiefdoms, Cameroon (motto: Peace — Work — Fatherland)"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Date d'établissement" : "Date of issue"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "22 Thermidor An III (9 août 1795)"
                : "22 Thermidor Year III (9 August 1795)"}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Chef du village" : "Village chief"}</p>
              <p className="mt-2 font-medium">NJPOYA NDEP ISSOFA</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Autorité coutumière — Village Ngambur" : "Customary authority — Ngambur Village"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Expert certificateur" : "Certifying expert"}</p>
              <p className="mt-2 font-medium">KEGNA RIGOBERT</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Historien et expert en art africain" : "Historian and expert in African art"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Collection certifiée" : "Certified collection"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5">
              <li>{isFr ? "Huit (08) pierres tombales sculptées" : "Eight (08) carved tombstones"}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description" : "Description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Établi le 22 Thermidor An III (9 août 1795) à la suite d'une enquête d'approfondissement des connaissances sur les chefferies du peuple du Village Ngambur, ce certificat atteste de l'authenticité d'une collection de huit (08) pierres tombales. Ces pierres, taillées et dressées par les mains habiles des artisans d'alors, étaient utilisées par les anciens du village pour marquer les sépultures des notables, des sages et des guerriers distingués. Elles constituent des témoins matériels des rites funéraires, du respect des ancêtres et de la mémoire collective du peuple Ngambur. Issues d'une tradition orale transmise de génération en génération et de témoignages recueillis sur place remontant à la période précoloniale, elles appartiennent au patrimoine culturel et spirituel du peuple du Village Ngambur. Signé par le Chef du village NJPOYA NDEP ISSOFA et contresigné par l'expert KEGNA RIGOBERT, le document porte le tampon officiel UNESCO — UNICOM Cameroon et est enregistré auprès de l'UNESCO depuis 1991 sous la référence 02/19/00755/C-AUTH."
                : "Issued on 22 Thermidor Year III (9 August 1795) following an in-depth survey of the chiefdoms of the Ngambur Village people, this certificate attests to the authenticity of a collection of eight (08) tombstones. These stones, carved and erected by the skilled hands of the artisans of the time, were used by the elders of the village to mark the burials of notables, sages, and distinguished warriors. They stand as material witnesses to funerary rites, respect for the ancestors, and the collective memory of the Ngambur people. Stemming from an oral tradition transmitted from generation to generation and from testimonies gathered on site dating back to the pre-colonial period, they belong to the cultural and spiritual heritage of the Ngambur Village people. Signed by Village Chief NJPOYA NDEP ISSOFA and countersigned by expert KEGNA RIGOBERT, the document bears the official UNESCO — UNICOM Cameroon seal and has been registered with UNESCO since 1991 under reference 02/19/00755/C-AUTH."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Document officiel" : "Official document"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Certificat d'authenticité original reconnu et enregistré auprès de l'UNESCO depuis 1991."
                : "Original certificate of authenticity recognised and registered with UNESCO since 1991."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CERTIFICAT_YAMBOYA_URL}
              alt={isFr ? "Certificat d'authenticité UNESCO — 02/19/00755 — Village Ngambur" : "UNESCO certificate of authenticity — 02/19/00755 — Ngambur Village"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Historique de la collection" : "Collection history"}
          </p>
          <span className="font-mono text-xs">123-121-03-1920-CM</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Notice historique n° 123-121-03-1920-CM (République du Cameroun — Paix, Travail, Patrie) consacrée à la collection de stèles en pierre NGAMBUR. Ethnie : NGAMBUR ; pays d'origine : Cameroun ; matériau : pierre ; hauteur : 30 à 40 cm ; poids : 20 à 40 kg ; datation : 1811."
              : "Historical record no. 123-121-03-1920-CM (Republic of Cameroon — Peace, Work, Fatherland) devoted to the NGAMBUR stone stelae collection. Ethnic group: NGAMBUR; country of origin: Cameroon; material: stone; height: 30 to 40 cm; weight: 20 to 40 kg; dating: 1811."}
          </p>
          <p>
            {isFr
              ? "Description stylistique : la stèle porte un visage humain stylisé au nez plat, aux yeux en bouton et à la bouche absente, représentatif de l'art africain NGAMBUR. Sous le visage courent des rainures parallèles pouvant correspondre à des scarifications rituelles. La partie supérieure, noircie, révèle sous quelques éclats épars un grain clair, tandis que la partie inférieure — censée être enfouie — porte des pigments de teinte ocre."
              : "Stylistic description: the stele bears a stylised human face with flat nose, button eyes and no mouth, representative of NGAMBUR African art. Parallel grooves run beneath the face, likely denoting ritual scarifications. The blackened upper part reveals a light grain beneath scattered chips, while the lower part — meant to be buried — carries ochre pigments."}
          </p>
          <p>
            {isFr
              ? "Fonction rituelle : ce type de sculpture sur pierre est fréquemment associé aux lieux de sépultures ou aux autels domestiques, mais peut également figurer des esprits ou des ancêtres auxquels un culte est voué. Les NGAMBUR forment en outre un symbole de statut et de pouvoir pour les anciens et les devins."
              : "Ritual function: this type of stone sculpture is frequently associated with burial sites or domestic altars, but may also depict spirits or ancestors to whom worship is devoted. The NGAMBUR stelae also stand as symbols of status and power for elders and diviners."}
          </p>
          <p>
            {isFr
              ? "Contexte culturel : malgré leur petit nombre, les NGAMBUR (les « hommes », en fulani), installés sur les hauts plateaux du Nord-Ouest du Cameroun et du Nigéria oriental, ont créé un grand nombre de masques et de statues aisément identifiables. Comme les Mambila voisins, qui croient en un dieu créateur nommé Chang ou Nama, ils ne vénéraient que leurs ancêtres ; leurs chefs étaient ensevelis dans des greniers, comme le blé, afin de symboliser la prospérité."
              : "Cultural context: despite their small numbers, the NGAMBUR (the \"men\" in Fulani), settled on the highlands of north-western Cameroon and eastern Nigeria, created a large body of readily identifiable masks and statues. Like the neighbouring Mambila, who believe in a creator god named Chang or Nama, they venerated only their ancestors; their chiefs were buried in granaries, like grain, to symbolise prosperity."}
          </p>
          <p>
            {isFr
              ? "Le document est authentifié par les empreintes digitales du Chef du village et d'un Notable, et porte le cachet « France Combattante — Chancellerie »."
              : "The document is authenticated by the fingerprints of the Village Chief and a Notable, and bears the \"France Combattante — Chancellerie\" stamp."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={HISTORIQUE_YAMBOYA_URL}
            alt={isFr
              ? "Historique 123-121-03-1920-CM de la collection de stèles en pierre Ngambur"
              : "Historical record 123-121-03-1920-CM of the Ngambur stone stelae collection"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Acte d'authenticité original" : "Original deed of authenticity"}
          </p>
          <span className="font-mono text-xs">1802</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Acte d'authenticité original rédigé sur papier d'écorce, aujourd'hui fragmentaire (bords érodés, forte patine brune). Le feuillet porte l'en-tête « République Fédérale du Cameroun » et, en regard, « Village de l'Ouest — NGAMBUR », suivi de la mention « CERTIFICAT D'AUTHENTICITÉ »."
              : "Original deed of authenticity written on bark paper, now fragmentary (eroded edges, deep brown patina). The leaf bears the heading \"Federal Republic of Cameroon\" and, opposite, \"West Village — NGAMBUR\", followed by the words \"CERTIFICATE OF AUTHENTICITY\"."}
          </p>
          <p>
            {isFr
              ? "Le texte, établi lors d'un passage dans le village de l'Ouest (NGAMBUR) en 1802, fait état de la découverte d'objets anciens authentifiés du village, dont un ensemble de pierres tombales représentatives de la culture NGAMBUR. Il précise que les chefferies du peuple NGAMBUR ont cédé cette collection de six (06) pierres tombales afin de doter le village d'électricité et d'eau."
              : "The text, drawn up during a visit to the western village (NGAMBUR) in 1802, records the discovery of authenticated ancient objects from the village, including a set of tombstones representative of NGAMBUR culture. It states that the chiefdoms of the NGAMBUR people released this collection of six (06) tombstones in order to bring electricity and water to the village."}
          </p>
          <p>
            {isFr
              ? "L'acte conclut à l'établissement d'un certificat d'authenticité pour cette collection de 6 pièces au profit de la communauté du village NGAMBUR, « en foi de quoi le présent document est établi pour servir et valoir ce que de droit ». Il porte les signatures de l'Expert, du Chargé du patrimoine et du Chef du village."
              : "The deed concludes with the issuance of a certificate of authenticity for this collection of 6 pieces on behalf of the NGAMBUR village community, \"in witness whereof the present document is issued to serve as of right\". It bears the signatures of the Expert, the Heritage Officer and the Village Chief."}
          </p>
          <p>
            {isFr
              ? "État de conservation : support fragilisé, encre pâlie mais lisible. Cette pièce constitue la source primaire du dossier 02/19/00755/C-AUTH et confirme la chaîne de provenance coutumière de la collection."
              : "Condition: weakened support, faded but legible ink. This piece is the primary source of file 02/19/00755/C-AUTH and confirms the customary chain of provenance of the collection."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={ACTE_YAMBOYA_URL}
            alt={isFr
              ? "Acte d'authenticité original sur papier d'écorce — dossier 02/19/00755"
              : "Original deed of authenticity on bark paper — file 02/19/00755"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Transcription certifiée" : "Certified transcription"}</p>
          <span className="font-mono text-xs">09/35/00489/C-AUTH</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Certificat d'authenticité d'une collection d'objets d'art"
                : "Certificate of authenticity for an art collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Numéro d'enregistrement UNESCO" : "UNESCO registration number"}</p>
            <p className="mt-1 text-base font-mono">09/35/00489/C-AUTH</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Enregistré auprès de l'UNESCO depuis 1991 — UNICOM Cameroon"
                : "Registered with UNESCO since 1991 — UNICOM Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Origine" : "Origin"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Région du Nord-Ouest, Cameroun — Chefferies du peuple Tikar"
                : "North-West Region, Cameroon — Chiefdoms of the Tikar people"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Date d'établissement" : "Date of issue"}</p>
            <p className="mt-1 text-base">10/05/1808</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Chef du village" : "Village chief"}</p>
              <p className="mt-2 font-medium">Mayou Karchi Aoudou</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Autorité coutumière — Nord-Ouest" : "Customary authority — North-West"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Expert certificateur" : "Certifying expert"}</p>
              <p className="mt-2 font-medium">Rémy Mongaff</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Historien et expert en art africain" : "Historian and expert in African art"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Collection certifiée" : "Certified collection"}</p>
            <ul className="mt-2 text-sm leading-relaxed grid sm:grid-cols-2 gap-x-6 gap-y-1 list-disc pl-5">
              <li>Reliquaire Kota</li>
              <li>{isFr ? "Deux pots Vaudour" : "Two Vaudour pots"}</li>
              <li>{isFr ? "Un pot singe" : "A monkey pot"}</li>
              <li>{isFr ? "Une statuette singe" : "A monkey statuette"}</li>
              <li>{isFr ? "Un tabouret Bamoun" : "A Bamoun stool"}</li>
              <li>{isFr ? "Une statuette Bamoun" : "A Bamoun statuette"}</li>
              <li>{isFr ? "Deux trompettes" : "Two trumpets"}</li>
              <li>{isFr ? "Une tête de danse Bamoun" : "A Bamoun dance head"}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description" : "Description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Ce certificat d'authenticité, établi à l'issue d'une enquête ethnographique dans la région du Nord-Ouest du Cameroun, atteste l'origine et l'authenticité d'une collection d'objets rituels et cérémoniels issue des chefferies du peuple Tikar. Signé par le Chef du village Mayou Karchi Aoudou et contresigné par l'expert Rémy Mongaff, historien et spécialiste de l'art africain, il porte le tampon officiel UNESCO — UNICOM Cameroon. Le document est enregistré auprès de l'UNESCO depuis 1991 sous la référence 09/35/00489/C-AUTH et fait foi du transfert coutumier des pièces listées, acquises historiquement par échange de marchandises lors de la pacification des guerres tribales."
                : "This certificate of authenticity, issued following an ethnographic survey in the North-West Region of Cameroon, attests to the origin and authenticity of a collection of ritual and ceremonial objects from the chiefdoms of the Tikar people. Signed by the Village Chief Mayou Karchi Aoudou and countersigned by expert Rémy Mongaff, historian and specialist in African art, it bears the official UNESCO — UNICOM Cameroon seal. The document has been registered with UNESCO since 1991 under reference 09/35/00489/C-AUTH and evidences the customary transfer of the listed pieces, historically acquired through the exchange of goods during the pacification of tribal wars."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Transcription — document officiel" : "Transcription — official document"}</p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CERTIFICAT_IMAGE_URL}
              alt={isFr ? "Certificat d'authenticité UNESCO — 09/35/00489" : "UNESCO certificate of authenticity — 09/35/00489"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Acte d'authenticité original (1808)" : "Original certificate of authenticity (1808)"}</p>
          <span className="font-mono text-xs">09/35/00489 — {isFr ? "manuscrit d'origine" : "original manuscript"}</span>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm leading-relaxed">
            {isFr
              ? "Manuscrit original de l'acte d'authenticité, rédigé et signé en 1808 sur parchemin ancien par le Chef du village ACHOU YARA et l'Expert d'Art NJI BOYA (NGOM), à l'issue de l'enquête ethnographique menée dans la région du Nord-Ouest du Cameroun auprès des Chefferies du peuple Tikar. Ce document fondateur atteste l'origine coutumière de la collection et sert de source primaire à la transcription certifiée ci-dessus."
              : "Original manuscript of the certificate of authenticity, drafted and signed in 1808 on antique parchment by Village Chief ACHOU YARA and Art Expert NJI BOYA (NGOM), following the ethnographic survey conducted in the North-West Region of Cameroon among the Tikar chiefdoms. This founding document attests to the customary origin of the collection and serves as the primary source for the certified transcription above."}
          </p>
          <p className="text-xs text-muted-foreground">
            {isFr
              ? "Reconnu et enregistré auprès de l'UNESCO depuis 1991 — UNICOM Cameroon."
              : "Recognised and registered with UNESCO since 1991 — UNICOM Cameroon."}
          </p>
        </div>
        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Manuscrit original — parchemin d'époque" : "Original manuscript — period parchment"}</p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src="/documents/certificat-09-35-00489-original.jpg"
              alt={isFr ? "Acte d'authenticité original de 1808 — collection MBAW YAKUM" : "Original 1808 certificate of authenticity — MBAW YAKUM collection"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Historique ethnographique — Collection MBAW YAKUM" : "Ethnographic history — MBAW YAKUM collection"}</p>
          <span className="font-mono text-xs">123-12-02-2016-CM</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Notice historique n° 123-12-02-2016-CM relative à la collection MBAW YAKUM, composée de 06 piquets et poteaux en bois — Poteaux Tikar, groupe culturel Ouest Cameroun WALBA, chefferie Tikar, langue Shu Meum, datant du début du 20ᵉ siècle (bois et patine, H = 32 cm à 195 cm, L = 30 à 45 cm)."
              : "Historical notice no. 123-12-02-2016-CM concerning the MBAW YAKUM collection, comprising 06 wooden stakes and posts — Tikar posts, West Cameroon WALBA cultural group, Tikar chiefdom, Shu Meum language, dating from the early 20th century (wood and patina, H = 32 cm to 195 cm, W = 30 to 45 cm)."}
          </p>
          <p>
            {isFr
              ? "Le reliquaire WAMBA (Byéri ou Bieri) est un chef-d'œuvre de l'art traditionnel du royaume Tikar : un panier cylindrique en écorce contenant les ossements sacrés des ancêtres, surmonté d'une statue en bois sculpté (Eyema Byéri) chargée de protéger les reliques. Les figures Byéri agissaient comme intermédiaires entre les vivants et les morts, consultées lors des grandes décisions du clan."
              : "The WAMBA reliquary (Byéri or Bieri) is a masterpiece of Tikar traditional art: a cylindrical bark basket holding the sacred bones of the ancestors, surmounted by a carved wooden statue (Eyema Byéri) meant to protect the relics. Byéri figures acted as intermediaries between the living and the dead, consulted for the clan's major decisions."}
          </p>
          <p>
            {isFr
              ? "Le document est signé et paraphé par le Chef du village Tikar et les notables NJI KOUMJOUO, MBAW YAKUM et BAGOURAIN (empreintes digitales à l'encre rouge), garantissant l'authenticité coutumière de la collection."
              : "The document is signed and initialled by the Tikar village chief and notables NJI KOUMJOUO, MBAW YAKUM and BAGOURAIN (red-ink fingerprints), guaranteeing the customary authenticity of the collection."}
          </p>
          <p className="text-xs text-muted-foreground">
            {isFr
              ? "Collection reconnue et enregistrée auprès de l'UNESCO depuis 1991 — UNICOM Cameroon."
              : "Collection recognised and registered with UNESCO since 1991 — UNICOM Cameroon."}
          </p>
        </div>
        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Notice historique officielle" : "Official historical notice"}</p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src="/documents/historique-mbaw-yakum-00489.jpg"
              alt={isFr ? "Historique de la collection MBAW YAKUM — République du Cameroun" : "MBAW YAKUM collection history — Republic of Cameroon"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>
    </div>
  );
}
function SpecialCertificatNgambeResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Certificat authentifié" : "Certificate authenticated"}</p>
          <span className="font-mono text-xs">09/35/00346/C-AUTHH</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Certificat d'authenticité — Collection de poteaux cérémoniels"
                : "Certificate of authenticity — Ceremonial poles collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Numéro d'enregistrement UNESCO" : "UNESCO registration number"}</p>
            <p className="mt-1 text-base font-mono">09/35/00346/C-AUTHH</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "UNESCO-KOUSANTAIN — Enregistré auprès de l'UNESCO depuis 1991"
                : "UNESCO-KOUSANTAIN — Registered with UNESCO since 1991"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Origine" : "Origin"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Peuple NGAMBE TIKAR — Chefferies du peuple Tikar, Région du Nord-Ouest, Cameroun"
                : "NGAMBE TIKAR people — Tikar chiefdoms, North-West Region, Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Date d'établissement" : "Date of issue"}</p>
            <p className="mt-1 text-base">20/05/1815</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Village Nord-Ouest" : "North-West Village"}</p>
              <p className="mt-2 font-medium">Mayou Nangou Agudou</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Autorité coutumière — communauté Ngambé Tikar" : "Customary authority — Ngambe Tikar community"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Expert certificateur" : "Certifying expert"}</p>
              <p className="mt-2 font-medium">René Moncaff</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Historien et expert en art africain" : "Historian and expert in African art"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Collection certifiée" : "Certified collection"}</p>
            <ul className="mt-2 text-sm leading-relaxed grid sm:grid-cols-2 gap-x-6 gap-y-1 list-disc pl-5">
              <li>{isFr ? "2 Poteaux HORON" : "2 HORON poles"}</li>
              <li>{isFr ? "2 Poteaux QUOELLE" : "2 QUOELLE poles"}</li>
              <li>{isFr ? "2 Poteaux SOGO" : "2 SOGO poles"}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description" : "Description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Établi le 20 mai 1815 à la suite du retentissement du peuple NGAMBE TIKAR et d'une enquête sur les chefferies du peuple Tikar, ce certificat atteste de l'authenticité d'une collection de poteaux cérémoniels (Horon, Quoelle et Sogo). Ces pièces furent acquises historiquement par échange de marchandises lors de la pacification des guerres tribales. Signé par Mayou Nangou Agudou, autorité coutumière du village Nord-Ouest, et contresigné par l'expert René Moncaff, historien et spécialiste de l'art africain, le document porte le tampon officiel UNESCO — UNICOM Cameroon. Il est enregistré auprès de l'UNESCO depuis 1991 sous la référence 09/35/00346/C-AUTHH et fait foi de l'origine et du transfert coutumier des pièces listées."
                : "Issued on 20 May 1815 following the resonance of the NGAMBE TIKAR people and an inquiry into the chiefdoms of the Tikar people, this certificate attests to the authenticity of a collection of ceremonial poles (Horon, Quoelle and Sogo). These pieces were historically acquired through the exchange of goods during the pacification of tribal wars. Signed by Mayou Nangou Agudou, customary authority of the North-West village, and countersigned by expert René Moncaff, historian and specialist in African art, the document bears the official UNESCO — UNICOM Cameroon seal. It has been registered with UNESCO since 1991 under reference 09/35/00346/C-AUTHH and evidences the origin and customary transfer of the listed pieces."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Document officiel — Transcription certifiée" : "Official document — Certified transcription"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Transcription officielle du certificat d'authenticité, reconnue par l'UNESCO."
                : "Official transcription of the certificate of authenticity, recognized by UNESCO."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CERTIFICAT_NGAMBE_IMAGE_URL}
              alt={isFr ? "Certificat d'authenticité UNESCO — 09/35/00346" : "UNESCO certificate of authenticity — 09/35/00346"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Acte d'authenticité original (1815)" : "Original deed of authenticity (1815)"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Manuscrit original de la République Fédérale du Cameroun établi lors du séjour dans la chefferie de l'Ouest, attestant l'entrée des objets dans la collection. Document reconnu et enregistré auprès de l'UNESCO depuis 1991."
                : "Original manuscript of the Federal Republic of Cameroon, drawn up during the stay in the Western chiefdom, attesting the inclusion of the objects in the collection. Document recognized and registered with UNESCO since 1991."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CERTIFICAT_NGAMBE_ORIGINAL_URL}
              alt={isFr ? "Acte d'authenticité original — Chefferie de l'Ouest" : "Original deed of authenticity — Western chiefdom"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Historique ethnographique — Collection MBAW YAKUM" : "Ethnographic history — MBAW YAKUM collection"}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Document historique n° 123-12-02-2016-CM détaillant la collection MBAW YAKUM : six piquets et poteaux en bois patiné (Poteaux NGAMBE TIKAR, groupe culturel Ouest Cameroun, langue SHU MEUM, début du XXᵉ siècle, H. 175–195 cm, L. 40 cm). Ces piliers sculptés soutiennent le toit de la YAKUM, case à palabres sacrée où les hommes du village se rassemblent pour régler les conflits. Le nombre 6 symbolise les 6 lignées ancestrales dans la cosmogonie Yakum. Notice reconnue par l'UNESCO au titre du patrimoine culturel."
                : "Historical document No. 123-12-02-2016-CM detailing the MBAW YAKUM collection: six wooden posts and pillars with patina (NGAMBE TIKAR poles, Western Cameroon cultural group, SHU MEUM language, early 20th century, H. 175–195 cm, W. 40 cm). These carved pillars support the roof of the YAKUM, the sacred palaver house where the village elders gather to settle disputes. The number 6 symbolizes the 6 ancestral lineages in Yakum cosmogony. Notice recognized by UNESCO as cultural heritage."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={HISTORIQUE_NGAMBE_URL}
              alt={isFr ? "Historique de la collection MBAW YAKUM — Poteaux Ngambe Tikar" : "History of the MBAW YAKUM collection — Ngambe Tikar poles"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatManfutResult({ lang }: { lang: "fr" | "en" }) {
  return <SpecialCertificatManfutResultInner lang={lang} />;
}

function SpecialLoiseauResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Documents retrouvés — dossier incomplet" : "Documents found — incomplete file"}
          </p>
          <span className="font-mono text-xs">IU24/MINCULT/SR/25</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border border-accent p-4">
            <p className="eyebrow text-accent">
              {isFr ? "Réserve importante — pièces manquantes" : "Important reservation — missing items"}
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Après examen du dossier présenté au nom de Mr. LOISEAU C.E.J.A HERVEY, nous constatons l'absence de la carte de collectionneur et l'absence d'enregistrement de la collection auprès du registre national et du registre UNESCO. En conséquence, les deux documents ci-dessous ne suffisent pas, à eux seuls, à établir la régularité complète de la détention et de la circulation des pièces. Le détenteur est invité à régulariser sa situation en obtenant une carte de collectionneur en cours de validité et en procédant à l'enregistrement officiel de la collection auprès des services compétents."
                : "After examination of the file submitted on behalf of Mr. LOISEAU C.E.J.A HERVEY, we note the absence of a collector's card and the absence of any registration of the collection in the national register and the UNESCO register. Consequently, the two documents below are not, in themselves, sufficient to establish the full lawfulness of the holding and circulation of the pieces. The holder is invited to regularise his situation by obtaining a valid collector's card and by officially registering the collection with the competent services."}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="eyebrow">{isFr ? "Détenteur déclaré" : "Declared holder"}</p>
              <p className="mt-1 text-base">Mr. LOISEAU C.E.J.A HERVEY</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Nationalité haïtienne" : "Haitian nationality"}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Origine de la collection" : "Origin of the collection"}</p>
              <p className="mt-1 text-base">
                {isFr
                  ? "Village Ngambe Tikar — Département du Tikar, Cameroun"
                  : "Ngambe Tikar village — Tikar Division, Cameroon"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Objet du dossier" : "Subject of the file"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Collection de 06 pièces d'objets d'art et l'ensemble « Chaise Royale » d'origine du village Ngambe Tikar, expertisés par la Chambre d'Expertise Générale du Ministère des Arts et de la Culture sous le n° IU24/MINCULT/SR/25, puis assortis d'un certificat de libre circulation internationale délivré à Yaoundé le 15/07/2025."
                : "Collection of 06 art objects and the “Royal Chair” set originating from the village of Ngambe Tikar, appraised by the General Chamber of Expertise of the Ministry of Arts and Culture under No. IU24/MINCULT/SR/25, together with an international free-circulation certificate issued in Yaoundé on 15/07/2025."}
            </p>
          </div>

          <div className="pt-4 border-t border-border grid md:grid-cols-2 gap-6">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Signataires — authenticité" : "Signatories — authenticity"}</p>
              <p className="mt-2 font-medium">INOUSSA NJOYA</p>
              <p className="text-sm text-muted-foreground">
                {isFr ? "Directeur Général du Musée National" : "Director General of the National Museum"}
              </p>
              <p className="mt-2 font-medium">NJI MAMA</p>
              <p className="text-sm text-muted-foreground">
                {isFr ? "Chef du village Ngambe Tikar" : "Chief of Ngambe Tikar village"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Signataire — libre circulation" : "Signatory — free circulation"}</p>
              <p className="mt-2 font-medium">PIERRE ISMAEL NBIDOUNGKWATT</p>
              <p className="text-sm text-muted-foreground">
                {isFr ? "Ministre des Arts et de la Culture" : "Minister of Arts and Culture"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>
                {isFr
                  ? "Certificat d'authenticité n° IU24/MINCULT/SR/25 — présent au dossier."
                  : "Certificate of authenticity No. IU24/MINCULT/SR/25 — present in the file."}
              </li>
              <li>
                {isFr
                  ? "Certificat de libre circulation internationale (recommandation n° 008) — présent au dossier."
                  : "International free-circulation certificate (recommendation No. 008) — present in the file."}
              </li>
              <li className="text-accent">
                {isFr ? "Carte de collectionneur — absente." : "Collector's card — missing."}
              </li>
              <li className="text-accent">
                {isFr
                  ? "Enregistrement de la collection (registre national / UNESCO) — absent."
                  : "Registration of the collection (national / UNESCO register) — missing."}
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">
              {isFr ? "Certificat d'authenticité — n° IU24/MINCULT/SR/25" : "Certificate of authenticity — No. IU24/MINCULT/SR/25"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Délivré à Yaoundé le 15/07/2025 par la Chambre d'Expertise Générale, conformément à la loi n° 3016/011 du 19 décembre 1981 sur la conservation des objets d'art et au décret n° 1021/SEPD du 12/04/1991 organisant les cabinets d'expertise. Atteste l'expertise de 06 pièces et de l'ensemble Chaise Royale du village Ngambe Tikar."
                : "Issued in Yaoundé on 15/07/2025 by the General Chamber of Expertise, pursuant to law No. 3016/011 of 19 December 1981 on the conservation of art objects and decree No. 1021/SEPD of 12/04/1991 organising expertise offices. Attests the appraisal of 06 pieces and the Royal Chair set from Ngambe Tikar village."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={LOISEAU_ASSETS.authenticite}
              alt={isFr ? "Certificat d'authenticité n° IU24/MINCULT/SR/25" : "Certificate of authenticity No. IU24/MINCULT/SR/25"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">
              {isFr ? "Certificat de libre circulation internationale" : "International free-circulation certificate"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Établi à Yaoundé le 15/07/2025 au titre de la recommandation n° 008 du comité intergouvernemental et du traité relatif à la commercialisation des objets d'art d'origine africaine. Autorise la circulation de la collection de 06 pièces et de l'ensemble Chaise Royale, sous réserve de la production d'une carte de collectionneur et de l'enregistrement de la collection, actuellement non fournis."
                : "Issued in Yaoundé on 15/07/2025 under recommendation No. 008 of the intergovernmental committee and the treaty on the trade of African art objects. Authorises the circulation of the collection of 06 pieces and the Royal Chair set, subject to production of a collector's card and registration of the collection, both currently missing."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={LOISEAU_ASSETS.circulation}
              alt={isFr ? "Certificat de libre circulation internationale — Ngambe Tikar" : "International free-circulation certificate — Ngambe Tikar"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatManfutResultInner({ lang }: { lang: "fr" | "en" }) {
  return <SpecialCertificatManfutResultInnerBody lang={lang} />;
}

function SpecialAlsahliResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Documents retrouvés — enregistrement international manquant" : "Documents found — international registration missing"}
          </p>
          <span className="font-mono text-xs">PP12867.2026/PL/IT.YB0198457</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border border-accent p-4">
            <p className="eyebrow text-accent">
              {isFr ? "Réserve importante — absence d'enregistrement international" : "Important reservation — no international registration"}
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Après examen du dossier présenté au nom de Mr. ALSAHLI SAAD RASHED A, nous constatons que les pièces produites (licence d'exploitation et carte professionnelle de collectionneur privé) ne font l'objet d'aucun enregistrement dans les serveurs internationaux de référence (bases ICOM-UNESCO et registre international des collectionneurs et exportateurs). L'identifiant ID ICOM-UNESCO-MNC PP12867.2026/PL/IT.YB0198457 n'est pas rattaché à un enregistrement consultable en ligne, et la mention « enregistrés dans la base des données internationales » portée sur la licence n° 0721368/MINISMIDT/LB/GB n'est pas corroborée par nos vérifications. En l'état, ces documents ne peuvent fonder ni une opération d'exportation ni une transaction sur des biens culturels."
                : "After examination of the file submitted on behalf of Mr. ALSAHLI SAAD RASHED A, we note that the documents produced (operating licence and private collector's professional card) are not recorded in the reference international servers (ICOM-UNESCO databases and the international register of collectors and exporters). The identifier ID ICOM-UNESCO-MNC PP12867.2026/PL/IT.YB0198457 is not linked to any record that can be consulted online, and the statement “registered in the international databases” appearing on licence No. 0721368/MINISMIDT/LB/GB is not corroborated by our checks. As it stands, these documents cannot support any export operation or transaction involving cultural property."}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="eyebrow">{isFr ? "Titulaire déclaré" : "Declared holder"}</p>
              <p className="mt-1 text-base">ALSAHLI SAAD RASHED A</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Né le 18 avril 1950 — nationalité saoudienne, résident en Arabie Saoudite. Passeport n° AH24674."
                  : "Born 18 April 1950 — Saudi nationality, resident in Saudi Arabia. Passport No. AH24674."}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Qualités revendiquées" : "Claimed capacities"}</p>
              <p className="mt-1 text-base">
                {isFr ? "Importateur (licence) / Collectionneur privé (carte, catégorie D)" : "Importer (licence) / Private collector (card, category D)"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Carte délivrée au Cameroun le 11/08/2026, expirant le 10/08/2030." : "Card issued in Cameroon on 11/08/2026, expiring 10/08/2030."}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>
                {isFr
                  ? "Licence d'exploitation bio-industrielle et biotechnologie (MINISMIDT), délivrée le 09 août 2026 — présente au dossier."
                  : "Bio-industrial and biotechnology operating licence (MINISMIDT), issued 9 August 2026 — present in the file."}
              </li>
              <li>
                {isFr
                  ? "Carte professionnelle des collectionneurs privés ICOM-UNESCO (recto et verso) — présente au dossier."
                  : "ICOM-UNESCO private collectors' professional card (front and back) — present in the file."}
              </li>
              <li className="text-accent">
                {isFr
                  ? "Enregistrement dans les serveurs internationaux (bases ICOM-UNESCO / registre international) — absent."
                  : "Registration in the international servers (ICOM-UNESCO databases / international register) — missing."}
              </li>
              <li className="text-accent">
                {isFr
                  ? "Inventaire descriptif des biens culturels couverts (photographies, mesures, provenance) — non fourni."
                  : "Descriptive inventory of the cultural property covered (photographs, measurements, provenance) — not provided."}
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Recommandation" : "Recommendation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le titulaire est invité à faire procéder, auprès du Comité national ICOM UNESCO Cameroun, à l'enregistrement de son identifiant et de ses collections dans les serveurs internationaux, préalable indispensable à toute délivrance d'un certificat de libre circulation. Toute personne sollicitée sur la base des présents documents est invitée à surseoir à la transaction jusqu'à régularisation."
                : "The holder is invited to have his identifier and collections registered in the international servers through the ICOM UNESCO Cameroon National Committee, an indispensable prerequisite for the issuance of any free-circulation certificate. Any party approached on the basis of these documents is advised to suspend the transaction until the situation is regularised."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">
              {isFr ? "Licence d'exploitation — n° 0721368/MINISMIDT/LB/GB" : "Operating licence — No. 0721368/MINISMIDT/LB/GB"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Licence professionnelle bio-industrielle et biotechnologie, parcours développement des produits miniers, artisanat, décoration et objets précieux, délivrée le 09 août 2026 par le Ministère des Mines, de l'Industrie et du Développement Technologique, à la suite du procès d'examen du 16-01-2023. Champ déclaré : tableaux, montres anciennes, monnaies anciennes, or, diamants, produits de mer et autres. La mention d'un enregistrement dans les bases internationales n'a pas pu être confirmée."
                : "Professional bio-industrial and biotechnology licence, mining products, handicraft, decoration and precious objects track, issued on 9 August 2026 by the Ministry of Mines, Industry and Technological Development, following the examination record of 16-01-2023. Declared scope: paintings, antique watches, ancient coins, gold, diamonds, sea products and others. The claimed registration in international databases could not be confirmed."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={ALSAHLI_ASSETS.licence}
              alt={isFr ? "Licence d'exploitation n° 0721368/MINISMIDT/LB/GB" : "Operating licence No. 0721368/MINISMIDT/LB/GB"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">
              {isFr ? "Carte professionnelle des collectionneurs privés — recto" : "Private collectors' professional card — front"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Carte ICOM-UNESCO International, catégorie D, occupation « collectionneur », établie au nom d'ALSAHLI SAAD RASHED A, pays de délivrance Cameroun. Le numéro porté sur la carte constitue l'identifiant de vérification YB0198457 ; il n'est toutefois associé à aucune fiche active dans les serveurs internationaux."
                : "ICOM-UNESCO International card, category D, occupation “collector”, issued in the name of ALSAHLI SAAD RASHED A, country of issue Cameroon. The number shown on the card is verification identifier YB0198457; it is not, however, linked to any active record in the international servers."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={ALSAHLI_ASSETS.carte}
              alt={isFr ? "Carte professionnelle des collectionneurs privés — ALSAHLI SAAD RASHED A" : "Private collectors' professional card — ALSAHLI SAAD RASHED A"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">
              {isFr ? "Carte professionnelle — verso (code-barres d'identification)" : "Professional card — back (identification barcode)"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              {isFr
                ? "Verso portant les emblèmes ICOM, UNESCO et Musée National, l'identifiant ID:PP12867.2026/PL/IT.YB0198457 (CAT:D) et le code-barres correspondant. La lecture du code-barres ne renvoie à ce jour aucune correspondance dans les serveurs internationaux d'enregistrement."
                : "Back bearing the ICOM, UNESCO and National Museum emblems, identifier ID:PP12867.2026/PL/IT.YB0198457 (CAT:D) and the matching barcode. To date, scanning the barcode returns no match in the international registration servers."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={ALSAHLI_ASSETS.carteVerso}
              alt={isFr ? "Verso de la carte ICOM-UNESCO — code-barres PP12867.2026/PL/IT.YB0198457" : "Back of ICOM-UNESCO card — barcode PP12867.2026/PL/IT.YB0198457"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>
    </div>
  );
}

function SpecialCertificatManfutResultInnerBody({ lang }: { lang: "fr" | "en" }) {
  return <SpecialCertificatManfutBodyLegacy lang={lang} />;
}

function SpecialTaligaResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  const docs = [
    {
      src: TALIGA_ASSETS.certificatAuthenticite,
      title: isFr
        ? "Certificat administratif d'authenticité — Réf. n° 061781/ZX/CMR/24"
        : "Administrative certificate of authenticity — Ref. No. 061781/ZX/CMR/24",
      body: isFr
        ? "Établi par le Ministère des Arts et de la Culture, la Chambre de Commerce, d'Industrie, des Mines et de l'Artisanat et UNESCO Cameroun, ce certificat atteste le caractère authentique des dix (10) objets d'art d'origine africaine provenant du village MBAW YAKUM (Nord-Ouest Cameroun) et leur appartenance au patrimoine culturel camerounais. L'expertise est attribuée aux experts internationaux DAVID HERMAN et KARL LEWIS, avec accord du Musée National. Enregistrement national mentionné : CAA/M56337/24 ; numéro de dossier international : MCA0052034/INT/024 — non retrouvé dans les serveurs internationaux."
        : "Issued by the Ministry of Arts and Culture, the Chamber of Commerce, Industry, Mines and Crafts and UNESCO Cameroon, this certificate attests to the authentic nature of the ten (10) African art objects from MBAW YAKUM village (North-West Cameroon) and their belonging to Cameroonian cultural heritage. The appraisal is attributed to international experts DAVID HERMAN and KARL LEWIS, with the agreement of the National Museum. Stated national registration: CAA/M56337/24; international file number: MCA0052034/INT/024 — not found in the international servers.",
    },
    {
      src: TALIGA_ASSETS.certificatOrigine,
      title: isFr
        ? "Certificat d'origine du patrimoine — n° 04575/MINAC/DPC/CMR (Étude Me Charles TCHUENTE)"
        : "Certificate of heritage origin — No. 04575/MINAC/DPC/CMR (Notary Charles TCHUENTE)",
      body: isFr
        ? "Acte notarié dressé à Yaoundé le 15 janvier 2024 par Maître Charles TCHUENTE, notaire à la 6e charge, sous le n° de série 105228319/CMR (code ISO/6708). Il décrit la collection du village MBAW YAKUM placée sous l'autorité de Sa Majesté ZOUNADOU SHOUMITANG : un trône complet et six (06) statues en bois, estimés de troisième génération et relevant du patrimoine du village, transférables à Mr. DANIEL TALIGA. Numéro d'enregistrement international porté sur l'acte : 021670078/CMR/CE/2024 — sans correspondance dans les serveurs internationaux."
        : "Notarial deed executed in Yaoundé on 15 January 2024 by Notary Charles TCHUENTE, 6th charge, under serial No. 105228319/CMR (ISO code 6708). It describes the MBAW YAKUM village collection held under the authority of His Majesty ZOUNADOU SHOUMITANG: one complete throne and six (06) wooden statues, appraised as third generation and part of the village heritage, transferable to Mr. DANIEL TALIGA. International registration number shown on the deed: 021670078/CMR/CE/2024 — with no match in the international servers.",
    },
    {
      src: TALIGA_ASSETS.titrePropriete,
      title: isFr
        ? "Titre de propriété — n° de série 0739200/TP/CMR/024, catégorie 0124680/TP"
        : "Property title — serial No. 0739200/TP/CMR/024, category 0124680/TP",
      body: isFr
        ? "Délivré par la Direction UNESCO du Ministère des Arts et de la Culture (Délégation régionale du Centre) le 15 janvier 2024, sur la base du décret n° 00712/2798 du 4 juillet 2000 relatif au régime de la propriété culturelle. Il consacre l'accord de cession patrimoniale entre la Chefferie supérieure MBAW YAKUM et Mr. DANIEL TALIGA pour dix (10) objets d'art (un trône complet et six statues en bois). Enregistrement MINAC indiqué : IC28970011/YDE/CMR/24. La mention d'un enregistrement dans les serveurs internationaux fait défaut."
        : "Issued by the UNESCO Directorate of the Ministry of Arts and Culture (Centre Regional Delegation) on 15 January 2024, on the basis of Decree No. 00712/2798 of 4 July 2000 on the cultural property regime. It records the heritage sale agreement between the MBAW YAKUM Superior Chiefdom and Mr. DANIEL TALIGA for ten (10) art objects (one complete throne and six wooden statues). Stated MINAC registration: IC28970011/YDE/CMR/24. Registration in the international servers is missing.",
    },
    {
      src: TALIGA_ASSETS.certificatDroitVente,
      title: isFr
        ? "Certificat du droit de vendre — n° EMCCJ/24-170564"
        : "Certificate of the right to sell — No. EMCCJ/24-170564",
      body: isFr
        ? "Signé à Yaoundé le 10 mai 2024 par le Ministre des Arts et de la Culture, le Directeur du Musée National et le Directeur régional de l'UNESCO pour l'Afrique centrale. Il constate la demande de Sa Majesté ZOUNADOU SHOUMITANG, Chef traditionnel du village MBAW YAKUM (CNI n° 157811046 délivrée le 18 juin 2016 à Bafoussam), assisté de son collège de notables, en vue de la cession de la collection (Réf. n° 5043/06 - RC 07) à Mr. DANIEL TALIGA, passeport n° 24456360, de nationalité israélienne. Numéro d'enregistrement serveur international mentionné : CVI07293168/INT/024 — non vérifiable en base internationale."
        : "Signed in Yaoundé on 10 May 2024 by the Minister of Arts and Culture, the Director of the National Museum and the Regional Director of UNESCO for Central Africa. It records the request of His Majesty ZOUNADOU SHOUMITANG, Traditional Chief of MBAW YAKUM village (national ID No. 157811046 issued 18 June 2016 in Bafoussam), assisted by his college of notables, for the transfer of the collection (Ref. No. 5043/06 - RC 07) to Mr. DANIEL TALIGA, passport No. 24456360, of Israeli nationality. Stated international server registration number: CVI07293168/INT/024 — not verifiable in any international database.",
    },
    {
      src: TALIGA_ASSETS.acteManuscrit,
      title: isFr
        ? "Acte d'authenticité coutumier original (village MBAW YAKUM)"
        : "Original customary certificate of authenticity (MBAW YAKUM village)",
      body: isFr
        ? "Pièce ancienne dactylographiée sur papier fragilisé, revêtue des cachets du gardien de la tradition et du service du patrimoine culturel. Elle énumère la collection conservée dans la chefferie : un siège royal, un couple mémorial, un couple de guerriers, des chaises et tambours royaux ainsi que des tours-pièces royaux, présentés comme butin d'une victoire ancienne et patrimoine du village. Le texte rappelle que la collection ne peut être vendue hors présentation de cet acte. Document produit ici à titre d'historique coutumier ; il ne vaut pas enregistrement international."
        : "An old typewritten document on fragile paper, bearing the seals of the guardian of tradition and of the cultural heritage service. It lists the collection kept in the chiefdom: a royal seat, a memorial couple, a couple of warriors, royal chairs and drums, and royal ceremonial pieces, presented as spoils of an ancient victory and as village heritage. The text recalls that the collection may not be sold without presentation of this deed. Produced here as customary history; it does not amount to international registration.",
    },
  ];
  const photos = [
    {
      src: TALIGA_ASSETS.trone,
      alt: isFr ? "Trône royal MBAW YAKUM en bois sculpté" : "MBAW YAKUM carved wooden royal throne",
      caption: isFr
        ? "Trône royal complet à dossier ajouré et motifs losangés, accompagné d'un socle-plateau en bois massif. Pièce maîtresse de la collection."
        : "Complete royal throne with openwork back and lozenge motifs, together with a solid wood platform base. Centrepiece of the collection.",
    },
    {
      src: TALIGA_ASSETS.statues1,
      alt: isFr ? "Statues en bois de la collection MBAW YAKUM" : "Wooden statues of the MBAW YAKUM collection",
      caption: isFr
        ? "Ensemble de statues masculines et féminines assises, coiffes à protubérances, colliers étagés et scarifications ; patine sèche compatible avec un usage cérémoniel prolongé."
        : "Set of seated male and female statues with knobbed headdresses, tiered collars and scarifications; dry patina consistent with prolonged ceremonial use.",
    },
    {
      src: TALIGA_ASSETS.statues2,
      alt: isFr ? "Détail des statues de la collection" : "Detail of the collection's statues",
      caption: isFr
        ? "Détail du modelé facial : yeux mi-clos, bouche ouverte dentée, cou annelé — traits stylistiques des Grassfields du Nord-Ouest camerounais."
        : "Detail of the facial modelling: half-closed eyes, open toothed mouth, ringed neck — stylistic traits of the North-West Cameroon Grassfields.",
    },
    {
      src: TALIGA_ASSETS.statues3,
      alt: isFr ? "Couple de statues gardiennes" : "Pair of guardian statues",
      caption: isFr
        ? "Couple de figures gardiennes tenant un objet contre l'abdomen, l'une à coiffe quadrillée, l'autre à cimier conique. Surface érodée et dépôts terreux."
        : "Pair of guardian figures holding an object against the abdomen, one with a lattice headdress, the other with a conical crest. Eroded surface with earthy deposits.",
    },
  ];
  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex flex-wrap gap-2 items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Dossier retrouvé — enregistrement international manquant" : "File found — international registration missing"}
          </p>
          <span className="font-mono text-xs">EMCCJ/24-170564</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border border-accent p-4">
            <p className="eyebrow text-accent">
              {isFr ? "Réserve importante — absence d'enregistrement dans les serveurs internationaux" : "Important reservation — no registration in the international servers"}
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Après examen du dossier constitué au nom de Mr. DANIEL TALIGA (passeport n° 24456360, nationalité israélienne) portant sur la collection de dix (10) objets d'art du village MBAW YAKUM (Nord-Ouest Cameroun), nous constatons que les numéros d'enregistrement international portés sur les pièces (CVI07293168/INT/024, MCA0052034/INT/024, 021670078/CMR/CE/2024) ne correspondent à aucune fiche active dans les serveurs internationaux de référence (bases ICOM-UNESCO et registre international des biens culturels et exportateurs). L'enregistrement international de cette collection est donc manquant : en l'état, les documents produits ne peuvent fonder ni une exportation, ni une revente licite des objets."
                : "After examination of the file compiled in the name of Mr. DANIEL TALIGA (passport No. 24456360, Israeli nationality) concerning the collection of ten (10) art objects from MBAW YAKUM village (North-West Cameroon), we note that the international registration numbers shown on the documents (CVI07293168/INT/024, MCA0052034/INT/024, 021670078/CMR/CE/2024) do not correspond to any active record in the reference international servers (ICOM-UNESCO databases and the international register of cultural property and exporters). The international registration of this collection is therefore missing: as it stands, the documents produced cannot support either an export or a lawful resale of the objects."}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="eyebrow">{isFr ? "Détenteur déclaré" : "Declared holder"}</p>
              <p className="mt-1 text-base">DANIEL TALIGA</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Collectionneur d'art — passeport n° 24456360, nationalité israélienne. Contact déclaré : +420 774 602 742 · dgi600@hotmail.com"
                  : "Art collector — passport No. 24456360, Israeli nationality. Declared contact: +420 774 602 742 · dgi600@hotmail.com"}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Cédant coutumier" : "Customary transferor"}</p>
              <p className="mt-1 text-base">
                {isFr ? "Sa Majesté ZOUNADOU SHOUMITANG" : "His Majesty ZOUNADOU SHOUMITANG"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Chef supérieur du village MBAW YAKUM (Nord-Ouest Cameroun), assisté de son collège de notables."
                  : "Superior Chief of MBAW YAKUM village (North-West Cameroon), assisted by his college of notables."}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Objet de la collection" : "Collection scope"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Dix (10) objets d'art d'origine africaine (Réf. n° 5043/06 - RC 07) : un trône royal complet et six (06) statues en bois, complétés des sièges et pièces d'apparat mentionnés à l'acte coutumier. Ensemble présenté comme le patrimoine artistique du village MBAW YAKUM, conservé dans la chefferie avant cession."
                : "Ten (10) art objects of African origin (Ref. No. 5043/06 - RC 07): one complete royal throne and six (06) wooden statues, together with the ceremonial seats and pieces listed in the customary deed. The set is presented as the artistic heritage of MBAW YAKUM village, kept in the chiefdom prior to transfer."}
            </p>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>{isFr ? "Certificat administratif d'authenticité n° 061781/ZX/CMR/24 — présent au dossier." : "Administrative certificate of authenticity No. 061781/ZX/CMR/24 — present in the file."}</li>
              <li>{isFr ? "Certificat d'origine du patrimoine n° 04575/MINAC/DPC/CMR — présent au dossier." : "Certificate of heritage origin No. 04575/MINAC/DPC/CMR — present in the file."}</li>
              <li>{isFr ? "Titre de propriété n° 0739200/TP/CMR/024 et certificat du droit de vendre n° EMCCJ/24-170564 — présents au dossier." : "Property title No. 0739200/TP/CMR/024 and certificate of the right to sell No. EMCCJ/24-170564 — present in the file."}</li>
              <li>{isFr ? "Acte d'authenticité coutumier original et constat photographique de la collection — présents au dossier." : "Original customary certificate of authenticity and photographic record of the collection — present in the file."}</li>
              <li className="text-accent">{isFr ? "Enregistrement dans les serveurs internationaux (bases ICOM-UNESCO / registre international) — absent." : "Registration in the international servers (ICOM-UNESCO databases / international register) — missing."}</li>
              <li className="text-accent">{isFr ? "Certificat de libre circulation internationale — non délivré à ce jour." : "International free-circulation certificate — not issued to date."}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Recommandation" : "Recommendation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le détenteur est invité à faire enregistrer la collection et l'ensemble de ses références auprès du Comité national ICOM UNESCO Cameroun, en vue de leur inscription dans les serveurs internationaux — préalable indispensable à toute exportation ou transaction. Tout acquéreur sollicité sur la base des présents documents est invité à surseoir jusqu'à régularisation."
                : "The holder is invited to have the collection and all its references registered with the ICOM UNESCO Cameroon National Committee, with a view to their inscription in the international servers — an indispensable prerequisite for any export or transaction. Any buyer approached on the basis of these documents is advised to hold off until the situation is regularised."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <p className="px-4 sm:px-6 py-3 eyebrow bg-muted">
            {isFr ? "Constat visuel de la collection" : "Visual record of the collection"}
          </p>
          {photos.map((p) => (
            <div key={p.src} className="border-t border-border">
              <p className="px-4 sm:px-6 py-3 text-xs text-muted-foreground leading-relaxed bg-muted">{p.caption}</p>
              <div className="bg-muted p-3 sm:p-6 flex justify-center">
                <img src={p.src} alt={p.alt} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
              </div>
            </div>
          ))}
        </div>

        {docs.map((d) => (
          <div key={d.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{d.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{d.body}</p>
            </div>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img src={d.src} alt={d.title} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
            </div>
          </div>
        ))}
      </article>
    </div>
  );
}

function SpecialCertificatManfutBodyLegacy({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  return (
    <div className="mt-12">
      <article className="border border-foreground mb-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Constat visuel de la collection" : "Visual record of the collection"}
          </p>
          <span className="font-mono text-xs">05/12/00421/C-AUTH</span>
        </div>
        <div className="border-b border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={COLLECTION_MANFUT_URL}
            alt={isFr
              ? "Les huit pierres tombales du Village Mambila photographiées en place, dossier 05/12/00421"
              : "The eight tombstones of Manfut Village photographed in situ, file 05/12/00421"}
            className="block w-full max-w-3xl h-auto border border-border shadow-lg"
            loading="lazy"
          />
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Photographie d'expertise de la collection certifiée : les huit (08) pierres tombales du Village Mambila, alignées sur un sol latéritique ocre devant une bordure de terre compactée. Chaque stèle porte un visage humain stylisé gravé dans la pierre locale — traits épurés, yeux en bouton ou ovales, nez plat, bouche suggérée — conforme à la tradition sculpturale Mambila de la région de l'Ouest-Tikar."
              : "Expert photograph of the certified collection: the eight (08) tombstones of Mambila Village, lined up on ochre lateritic soil in front of a compacted earth ridge. Each stele bears a stylised human face carved in local stone — clean features, button or oval eyes, flat nose, suggested mouth — in keeping with the Mambila sculptural tradition of the West-Tikar region."}
          </p>
          <p>
            {isFr
              ? "La disposition en file, de hauteur inégale, respecte le protocole de documentation appliqué lors de l'enquête de 1805. Cette prise de vue constitue la preuve matérielle complémentaire du certificat d'authenticité UNESCO 05/12/00421/C-AUTH et atteste de l'unité et de l'intégrité du lot de huit pierres tombales répertoriées."
              : "The staggered row arrangement follows the documentation protocol applied during the 1805 survey. This photograph constitutes supplementary material evidence for UNESCO certificate of authenticity 05/12/00421/C-AUTH and attests to the unity and integrity of the lot of eight listed tombstones."}
          </p>
        </div>
      </article>

      <article className="border border-foreground">

        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Certificat authentifié" : "Certificate authenticated"}</p>
          <span className="font-mono text-xs">05/12/00421/C-AUTH</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Certificat d'authenticité — Collection de pierres tombales du Village Mambila"
                : "Certificate of authenticity — Mambila Village tombstones collection"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Numéro d'enregistrement UNESCO" : "UNESCO registration number"}</p>
            <p className="mt-1 text-base font-mono">05/12/00421/C-AUTH</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Enregistré auprès de l'UNESCO depuis 1991 — UNICOM Cameroon"
                : "Registered with UNESCO since 1991 — UNICOM Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Origine" : "Origin"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Village Mambila — Autorités coutumières, Cameroun"
                : "Mambila Village — Customary authorities, Cameroon"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Date d'établissement" : "Date of issue"}</p>
            <p className="mt-1 text-base">
              {isFr ? "14 brumaire An XIII (5 novembre 1805)" : "14 Brumaire Year XIII (5 November 1805)"}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Chef du village" : "Village chief"}</p>
              <p className="mt-2 font-medium">MARIOUM Inoussa</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Autorité coutumière — Village Mambila" : "Customary authority — Mambila Village"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Expert certificateur" : "Certifying expert"}</p>
              <p className="mt-2 font-medium">MOUNGABE FEDERIC</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Historien et expert en art africain" : "Historian and expert in African art"}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Collection certifiée" : "Certified collection"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5">
              <li>{isFr ? "Huit (08) pierres tombales sculptées à la main" : "Eight (08) hand-carved tombstones"}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description" : "Description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Établi le 14 brumaire An XIII (5 novembre 1805) à la suite d'une enquête approfondie menée à la demande des autorités coutumières du Village Mambila, ce certificat atteste de l'authenticité d'une collection de huit (08) pierres tombales. Taillées à la main dans des matériaux locaux, ces pierres portent les signes et symboles traditionnels propres aux ancêtres du peuple du Village Mambila. Elles témoignent des pratiques funéraires, du respect des défunts et de la mémoire collective transmise de génération en génération. Ces objets constituent un patrimoine culturel matériel et spirituel de grande valeur historique, identitaire et sociale pour le peuple du Village Mambila. Signé par le Chef du village MARIOUM Inoussa et contresigné par l'expert MOUNGABE FEDERIC, le document porte le tampon officiel UNESCO — UNICOM Cameroon et est enregistré auprès de l'UNESCO depuis 1991 sous la référence 05/12/00421/C-AUTH."
                : "Issued on 14 Brumaire Year XIII (5 November 1805) following an in-depth survey conducted at the request of the customary authorities of Mambila Village, this certificate attests to the authenticity of a collection of eight (08) tombstones. Hand-carved from local materials, these stones bear the traditional signs and symbols specific to the ancestors of the Mambila Village people. They bear witness to funerary practices, respect for the deceased, and the collective memory passed down from generation to generation. These objects constitute a material and spiritual cultural heritage of great historical, identity, and social value for the people of Mambila Village. Signed by Village Chief MARIOUM Inoussa and countersigned by expert MOUNGABE FEDERIC, the document bears the official UNESCO — UNICOM Cameroon seal and has been registered with UNESCO since 1991 under reference 05/12/00421/C-AUTH."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <div className="px-4 sm:px-6 py-3 bg-muted">
            <p className="eyebrow">{isFr ? "Document officiel" : "Official document"}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Certificat d'authenticité original reconnu et enregistré auprès de l'UNESCO depuis 1991."
                : "Original certificate of authenticity recognised and registered with UNESCO since 1991."}
            </p>
          </div>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img
              src={CERTIFICAT_MANFUT_URL}
              alt={isFr ? "Certificat d'authenticité UNESCO — 05/12/00421 — Village Mambila" : "UNESCO certificate of authenticity — 05/12/00421 — Mambila Village"}
              className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
              loading="lazy"
            />
          </div>
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Historique de la collection" : "Collection history"}
          </p>
          <span className="font-mono text-xs">123-121-03-1990-CM</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Notice historique n° 123-121-03-1990-CM (République du Cameroun — Paix, Travail, Patrie) consacrée à la collection de stèles en pierre Mambila. Ethnie : Mambila ; pays d'origine : Cameroun ; matériau : pierre ; hauteur : 30 à 40 cm ; poids : 20 à 40 kg ; datation : 1825."
              : "Historical record no. 123-121-03-1990-CM (Republic of Cameroon — Peace, Work, Fatherland) devoted to the Mambila stone stelae collection. Ethnic group: Mambila; country of origin: Cameroon; material: stone; height: 30 to 40 cm; weight: 20 to 40 kg; dating: 1825."}
          </p>
          <p>
            {isFr
              ? "Description stylistique : chaque stèle porte un visage humain stylisé au nez plat, aux yeux en bouton et à la bouche absente. Sous le visage courent des rainures parallèles pouvant correspondre à des scarifications rituelles. La partie supérieure, noircie, révèle sous quelques éclats épars un grain clair, tandis que la partie inférieure — destinée à être enfouie — porte des pigments de teinte ocre."
              : "Stylistic description: each stele bears a stylised human face with a flat nose, button eyes and no mouth. Parallel grooves run beneath the face, likely denoting ritual scarifications. The blackened upper part reveals a light grain beneath scattered chips, while the lower part — meant to be buried — carries ochre pigments."}
          </p>
          <p>
            {isFr
              ? "Fonction rituelle : ce type de sculpture sur pierre est associé aux lieux de sépulture et aux autels domestiques ; il peut également figurer des esprits ou des ancêtres auxquels un culte est voué. Les stèles constituent en outre un symbole de statut et de pouvoir pour les anciens et les devins."
              : "Ritual function: this type of stone sculpture is associated with burial sites and domestic altars; it may also depict spirits or ancestors to whom worship is devoted. The stelae also serve as symbols of status and power for elders and diviners."}
          </p>
          <p>
            {isFr
              ? "Contexte culturel : malgré leur petit nombre, les quelque trente mille Mambila (Mambilla, Mambere, Nor, Torbi, Lagubi, Tagbo, Tongbo, Bang, Ble, Juli, Bea — les « hommes » en fulani), installés sur les hauts plateaux du Nord-Ouest du Cameroun et du Nigéria oriental, ont produit un corpus de masques et de statues aisément identifiables. Vénérant leurs ancêtres plus qu'un dieu créateur nommé Chang ou Nama, ils ensevelissaient leurs chefs dans des greniers, comme le blé, afin de symboliser la prospérité."
              : "Cultural context: despite their small numbers, the some thirty thousand Mambila (Mambilla, Mambere, Nor, Torbi, Lagubi, Tagbo, Tongbo, Bang, Ble, Juli, Bea — the \"men\" in Fulani), settled on the highlands of north-western Cameroon and eastern Nigeria, produced a readily identifiable corpus of masks and statues. Venerating their ancestors more than a creator god named Chang or Nama, they buried their chiefs in granaries, like grain, to symbolise prosperity."}
          </p>
          <p>
            {isFr
              ? "Le document est authentifié par les empreintes digitales du Chef du village et d'un Notable, et porte le cachet « France Combattante — Chancellerie »."
              : "The document is authenticated by the fingerprints of the Village Chief and a Notable, and bears the \"France Combattante — Chancellerie\" stamp."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={HISTORIQUE_MANFUT_URL}
            alt={isFr
              ? "Historique 123-121-03-1990-CM de la collection de stèles en pierre Mambila"
              : "Historical record 123-121-03-1990-CM of the Mambila stone stelae collection"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>

      <article className="border border-foreground mt-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Acte d'authenticité original" : "Original deed of authenticity"}
          </p>
          <span className="font-mono text-xs">1795</span>
        </div>
        <div className="p-6 space-y-4 text-sm leading-relaxed">
          <p>
            {isFr
              ? "Acte d'authenticité original rédigé sur papier d'écorce, aujourd'hui fragmentaire (lacune centrale, bords érodés, forte patine brune). Le feuillet, photographié au verso, porte l'en-tête « République Fédérale du Cameroun — Région de l'Ouest » et la mention « CERTIFICAT D'AUTHENTICITÉ »."
              : "Original deed of authenticity written on bark paper, now fragmentary (central loss, eroded edges, deep brown patina). The leaf, photographed from the reverse, bears the heading \"Federal Republic of Cameroon — West Region\" and the words \"CERTIFICATE OF AUTHENTICITY\"."}
          </p>
          <p>
            {isFr
              ? "Le texte, daté du 10 mai 1795, relate l'enquête d'approfondissement des connaissances sur les chefferies menée à la suite de la traversée longitudinale du peuple Tikar, et l'examen particulier d'une collection de huit (08) pierres tombales de l'arrondissement de l'Ouest-Tikar. Il rappelle que ces pierres servaient d'échanges de marchandises entre chefferies et furent affectées à la construction de ponts, d'écoles et de routes pour l'éducation des enfants du village."
              : "The text, dated 10 May 1795, recounts the in-depth survey of the chiefdoms conducted after the longitudinal crossing of the Tikar people, and the particular examination of a collection of eight (08) tombstones from the West-Tikar district. It recalls that these stones served as trade goods between chiefdoms and were allocated to building bridges, schools and roads for the education of the village children."}
          </p>
          <p>
            {isFr
              ? "L'acte certifie la collection comme authentique, en foi de quoi le présent certificat est établi. Il est signé du Chef du village NANGLICHE DAOUDA et de YAMBOYAK MAMA, contresigné par le Chargé de patrimoine NAJITOU JEROME et NGAMBOU ABDOU, ainsi que par l'historien et expert en art africain."
              : "The deed certifies the collection as authentic, in witness whereof the present certificate is issued. It is signed by Village Chief NANGLICHE DAOUDA and YAMBOYAK MAMA, countersigned by Heritage Officer NAJITOU JEROME and NGAMBOU ABDOU, as well as by the historian and expert in African art."}
          </p>
          <p>
            {isFr
              ? "État de conservation : support fragilisé, encre pâlie mais lisible par transparence. Cette pièce constitue la source primaire du dossier 05/12/00421/C-AUTH et confirme la chaîne de provenance coutumière de la collection."
              : "Condition: weakened support, faded ink still legible by transparency. This piece is the primary source of file 05/12/00421/C-AUTH and confirms the customary chain of provenance of the collection."}
          </p>
        </div>
        <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
          <img
            src={ACTE_MANFUT_URL}
            alt={isFr
              ? "Acte d'authenticité original sur papier d'écorce — dossier 05/12/00421"
              : "Original deed of authenticity on bark paper — file 05/12/00421"}
            className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
        </div>
      </article>
    </div>
  );
}

function SpecialTitreLuycxResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  const DocBlock = ({
    title,
    src,
    alt,
    desc,
    ref,
  }: { title: string; src: string; alt: string; desc: string; ref?: string }) => (
    <article className="border border-foreground mt-8">
      <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
        <p className="eyebrow !text-background">✓ {title}</p>
        {ref && <span className="font-mono text-xs">{ref}</span>}
      </div>
      <div className="p-6">
        <p className="text-sm leading-relaxed">{desc}</p>
        <p className="mt-3 text-xs text-muted-foreground italic">
          {isFr
            ? "Pièce reconnue et enregistrée auprès de l'UNESCO — UNICOM Cameroon."
            : "Item recognised and registered with UNESCO — UNICOM Cameroon."}
        </p>
      </div>
      <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
        <div className="relative inline-block w-full max-w-2xl">
          <img
            src={src}
            alt={alt}
            className="block w-full h-auto border border-border shadow-lg bg-white"
            loading="lazy"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span
              className="select-none font-black tracking-widest text-red-600/80 border-[6px] sm:border-[10px] border-red-600/80 px-6 sm:px-10 py-2 sm:py-4 rounded-md rotate-[-20deg] text-4xl sm:text-6xl md:text-7xl uppercase"
              style={{ textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}
            >
              FAKE
            </span>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <div className="mt-12">
      <div className="border border-accent bg-accent/5 p-6 mb-8">
        <p className="eyebrow text-accent">{isFr ? "Avis de vérification" : "Verification notice"}</p>
        <p className="mt-3 text-sm leading-relaxed">
          {isFr
            ? "Après examination de l'ensemble des documents suscité il ressort que les documents ne sont pas enregistrés selon les normes et la déontologie de ICOM-UNESCO bien vouloir prendre attache avec le responsable de l'inscription de la documentation maître Achaleke Taku Charles au numéro 00237694379437 e-mail achaleketc@icomunescocameroun.com"
            : "After examining all the above documents, it appears that the documents are not registered in accordance with ICOM-UNESCO standards and ethics. Please contact the documentation registration officer, Mr. Achaleke Taku Charles, at 00237694379437 or achaleketc@icomunescocameroun.com"}
        </p>
      </div>

      {/* Photographs of the physical collection */}
      <article className="border border-foreground mb-8">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            {isFr ? "Constat visuel de la collection" : "Visual inspection of the collection"}
          </p>
          <span className="font-mono text-xs">PHOTO / EXPERTISE</span>
        </div>
        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed">
            {isFr
              ? "L'examen visuel des lots photographiés révèle un ensemble hétérogène mêlant plusieurs aires culturelles distinctes, ce qui contredit la présentation d'une collection homogène d'origine camerounaise :"
              : "Visual examination of the photographed lots reveals a heterogeneous set mixing several distinct cultural areas, contradicting the presentation of a homogeneous collection of Cameroonian origin:"}
          </p>
          <ul className="text-sm leading-relaxed list-disc pl-5 space-y-2">
            <li>
              {isFr
                ? "Statuaire Bangwa (Ouest Cameroun) — figures de notables et gardiens en bois patiné, attribuables aux chefferies de la Lebialem."
                : "Bangwa statuary (West Cameroon) — wooden notable and guardian figures with aged patina, attributable to the Lebialem chiefdoms."}
            </li>
            <li>
              {isFr
                ? "Fétiches Songye et guerriers Nkishi (République Démocratique du Congo) — sculptures en bois à charge magique, étrangères au corpus camerounais."
                : "Songye power figures and Nkishi warriors (Democratic Republic of the Congo) — magically-charged wooden sculptures, foreign to the Cameroonian corpus."}
            </li>
            <li>
              {isFr
                ? "Maternités et pots à garde Yoruba (Nigeria) — terres cuites votives originaires du sud-ouest nigérian."
                : "Yoruba maternity figures and guardian pots (Nigeria) — votive terracottas from south-western Nigeria."}
            </li>
          </ul>
          <p className="text-sm leading-relaxed">
            {isFr
              ? "Cette juxtaposition d'objets de provenances géographiques et culturelles disparates (Cameroun, RDC, Nigeria) impose une expertise contradictoire pièce par pièce et une reprise complète de la chaîne documentaire de provenance avant toute reconnaissance ICOM-UNESCO."
              : "This juxtaposition of objects from disparate geographical and cultural origins (Cameroon, DRC, Nigeria) requires a piece-by-piece contradictory expertise and a full review of the provenance chain before any ICOM-UNESCO recognition."}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <figure className="border border-border bg-white">
              <img
                src="/documents/luycx-9872/collection-1.jpg"
                alt={isFr ? "Alignement de statues en bois — lots mixtes Bangwa, Songye et objets rituels" : "Row of wooden statues — mixed Bangwa, Songye and ritual lots"}
                className="block w-full h-auto"
                loading="lazy"
              />
              <figcaption className="text-xs text-muted-foreground italic p-3 border-t border-border">
                {isFr
                  ? "Alignement mixte : Ici nous avons les collections BANGWA originaire du Cameroun plus précisément à l’ouest, Bakongo guerrier originaire du Congo village NKISHI , SONGYE originaire du zaïre, yoruba en terre cuite originaire du Nigeria."
                  : "Mixed alignment: Here we have the BANGWA collection, originating from Cameroon, specifically from the Western Region; the Bakongo Warrior, originating from the Nkishi village in the Congo; the SONGYE collection, originating from Zaire (present-day Democratic Republic of the Congo); and the Yoruba terracotta collection, originating from Nigeria."}
              </figcaption>
            </figure>
          </div>
        </div>
      </article>

      {/* Main title block */}
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Titre de Propriété authentifié" : "Title deed authenticated"}
          </p>
          <span className="font-mono text-xs">N° 9872 / 2024</span>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de dossier" : "Case type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Titre de Propriété — Collection de 21 pièces d'objets d'art ancestraux"
                : "Title deed — Collection of 21 ancestral art pieces"}
            </p>
          </div>

          <div>
            <p className="eyebrow">{isFr ? "Références officielles" : "Official references"}</p>
            <ul className="mt-1 text-sm font-mono space-y-1">
              <li>FINPAR — {isFr ? "Titre de Propriété" : "Title deed"} N° 9872</li>
              <li>{isFr ? "Dossier" : "File"}: EXT/AE/AC/ALC/CEI/24</li>
              <li>{isFr ? "Série d'enregistrement" : "Registration series"}: N° 22/CVJ/CMR/220803/DICI</li>
              <li>{isFr ? "Réf. archivage" : "Archive ref."}: SERIE 2011255545521111CMR255458854/JT-L88/IAPOJ/2024</li>
            </ul>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Décret gouvernemental du 18 avril 1994 — Loi n° 08, Article 18 (Qualification Documentaire et Droits Internationaux)."
                : "Government decree of 18 April 1994 — Law No. 08, Article 18 (Documentary Qualification and International Rights)."}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Titulaire (Acquéreur)" : "Holder (Buyer)"}</p>
              <p className="mt-2 font-medium">M. LUYCX PAUL HECTOR J.</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr ? "Nationalité belge" : "Belgian national"}
              </p>
              <p className="text-sm mt-2 leading-relaxed">
                Amerikalaan 20, 2440 Geel<br />
                Antwerpen — {isFr ? "Belgique" : "Belgium"}
              </p>
              <p className="text-xs mt-2 font-mono text-muted-foreground">UNEDOC-34579567</p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Cédant (Vendeur)" : "Grantor (Seller)"}</p>
              <p className="mt-2 font-medium">Sa Majesté Nsangou Idrissou</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Chef supérieur de 2ᵉ degré du Groupement de Foumbot — Région de l'Ouest, Cameroun"
                  : "Second-degree Paramount Chief of the Foumbot Grouping — West Region, Cameroon"}
              </p>
              <p className="text-sm mt-2 leading-relaxed">
                {isFr
                  ? "Autorité coutumière habilitée à céder les objets ancestraux du groupement."
                  : "Customary authority empowered to convey ancestral objects of the grouping."}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Collection cédée — 21 pièces antiques" : "Collection conveyed — 21 antique pieces"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 grid sm:grid-cols-2 gap-x-6">
              <li>{isFr ? "05 statues de figure ancestrale" : "05 ancestral figure statues"}</li>
              <li>{isFr ? "03 statues de figure ancestrale (série B)" : "03 ancestral figure statues (series B)"}</li>
              <li>{isFr ? "05 statues en bois ancien" : "05 ancient wooden statues"}</li>
              <li>{isFr ? "02 statues de NJI MOLUH (symbole d'intronisation)" : "02 NJI MOLUH statues (enthronement symbol)"}</li>
              <li>{isFr ? "04 vases — symbole d'intronisation" : "04 vases — enthronement symbol"}</li>
              <li>{isFr ? "01 crâne en terre cuite" : "01 terracotta skull"}</li>
              <li>{isFr ? "01 document sur peau d'animal sauvage ancien" : "01 document on antique wild-animal hide"}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Valorisation & fiscalité" : "Valuation & taxation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Montant global de la cession : 1 200 000 000 FCFA (Un milliard deux cent millions). Taxation d'État sur les revenus (Ordonnance de plus-values, MINCULT — DGI, 08/10/2024) : 19,07 % soit 228 840 000 FCFA — répartis entre le Vendeur (10,05 % = 120 600 000 FCFA) et l'Acheteur (9,02 % = 108 240 000 FCFA)."
                : "Total transfer value: 1,200,000,000 FCFA (One billion two hundred million). State income tax (Capital-gains order, MINCULT — DGI, 08/10/2024): 19.07% i.e. 228,840,000 FCFA — split between the Seller (10.05% = 120,600,000 FCFA) and the Buyer (9.02% = 108,240,000 FCFA)."}
            </p>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Description générale" : "General description"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le présent Titre de Propriété — établi par la Fondation Internationale de Numérisation par Archivage et Rectification (FINPAR), Centre de Vérification Juridique de Yaoundé, sous la signature de M. ONGONO Séraphin — atteste de la cession légale et coutumière d'une collection de 21 objets d'art ancestraux au bénéfice de M. LUYCX PAUL HECTOR J. Le dossier consolide l'ensemble des pièces exigées par la réglementation camerounaise (Certificat d'Origine, Certificat d'Exportation, Déclaration des Eaux et Forêts, Approbation préfectorale, Rapport d'expertise générale, Autorisations de sortie, Circulaire phytosanitaire, Procès-verbal, Certificat de vente traditionnel, Carte ICOM, Carte de Collectionneur, Attestation UNESCO) ainsi que l'Ordonnance de plus-values du Ministère des Arts et de la Culture. L'ensemble est reconnu et archivé auprès de l'UNESCO — UNICOM Cameroon."
                : "This title deed — issued by the International Foundation for Digitisation by Archiving and Rectification (FINPAR), Yaoundé Legal Verification Centre, under the signature of Mr. ONGONO Séraphin — certifies the lawful and customary conveyance of a collection of 21 ancestral art objects to Mr. LUYCX PAUL HECTOR J. The file consolidates every document required by Cameroonian regulations (Certificate of Origin, Export Certificate, Water & Forestry declaration, Prefectural approval, Expert report, Exit authorisations, Phytosanitary circular, Minutes, Traditional sale certificate, ICOM card, Collector card, UNESCO attestation) together with the capital-gains order of the Ministry of Arts and Culture. The whole is recognised and archived with UNESCO — UNICOM Cameroon."}
            </p>
          </div>
        </div>
      </article>

      <DocBlock
        title={isFr ? "Titre de Propriété — FINPAR (Archivage international)" : "Title deed — FINPAR (International archiving)"}
        ref="N° 9872 · EXT/AE/AC/ALC/CEI/24"
        src={LUYCX_ASSETS.finpar}
        alt={isFr ? "Titre de Propriété FINPAR n°9872 — LUYCX PAUL HECTOR J" : "FINPAR title deed n°9872 — LUYCX PAUL HECTOR J"}
        desc={
          isFr
            ? "Attestation officielle d'archivage international délivrée par la Fondation Internationale de Numérisation par Archivage et Rectification (FINPAR), République du Cameroun. Le document, signé par M. ONGONO Séraphin (Directeur du Centre de Vérification Juridique de Yaoundé) et revêtu du tampon FINPAR, confirme l'inscription de la collection de 21 objets antiques sous la série n° 22/CVJ/CMR/220803/DICI — décret gouvernemental du 18 avril 1994, Loi n° 08, Article 18."
            : "Official international archiving certificate issued by the International Foundation for Digitisation by Archiving and Rectification (FINPAR), Republic of Cameroon. Signed by Mr. ONGONO Séraphin (Director, Yaoundé Legal Verification Centre) and bearing the FINPAR seal, it confirms the inscription of the 21-piece collection under series 22/CVJ/CMR/220803/DICI — government decree of 18 April 1994, Law No. 08, Article 18."
        }
      />

      <DocBlock
        title={isFr ? "Ordonnance de plus-values — MINCULT / DGI" : "Capital-gains order — MINCULT / DGI"}
        ref="N° 20125/MINCULT/26/22 — 08/10/2024"
        src={LUYCX_ASSETS.ordonnance}
        alt={isFr ? "Ordonnance de plus-values — Ministère des Arts et de la Culture" : "Capital-gains order — Ministry of Arts and Culture"}
        desc={
          isFr
            ? "Ordonnance fiscale émise par le Ministère des Arts et de la Culture du Cameroun (Bureau des Affaires Fiscales — Direction Générale des Impôts) constatant la valeur de cession de 1 200 000 000 FCFA et fixant la taxation forfaitaire de 19,07 % (Vendeur 10,05 % — Acheteur 9,02 %), conformément à l'arrêté n° 00000001/MINFI/DGI du 3 janvier 2022. Fait à Yaoundé, le 08/10/2024."
            : "Tax order issued by Cameroon's Ministry of Arts and Culture (Tax Affairs Bureau — Directorate-General of Taxation) recording the 1,200,000,000 FCFA transfer value and setting the 19.07% flat tax (Seller 10.05% — Buyer 9.02%), in accordance with order No. 00000001/MINFI/DGI of 3 January 2022. Issued at Yaoundé on 08/10/2024."
        }
      />

      <DocBlock
        title={isFr ? "Pièces à fournir — DGI (Facture n° 0211254)" : "Required documents — DGI (Invoice no. 0211254)"}
        ref="N° 045/CMR/CE52 — 29/10/2024"
        src={LUYCX_ASSETS.dgi}
        alt={isFr ? "Liste des pièces à fournir — Direction Générale des Impôts" : "List of required documents — Directorate-General of Taxation"}
        desc={
          isFr
            ? "Liste officielle des pièces à fournir par le titulaire, dressée par la Direction Générale des Impôts (Ministère des Finances) et signée par MM. Louis Paul Motaze et Ongono Séraphin : Certificat d'Origine, Certificat d'Exportation, Déclaration des Eaux et Forêts, Approbation de mise en vente préfectorale, Rapport d'expertise générale, Autorisations de sortie (bois et terre cuite), Circulaire phytosanitaire, Procès-verbal, Certificat de vente traditionnel, Carte ICOM, Carte de Collectionneur, Attestation UNESCO et TVA sur la vente."
            : "Official list of documents to be provided by the holder, drawn up by the Directorate-General of Taxation (Ministry of Finance) and signed by Messrs. Louis Paul Motaze and Ongono Séraphin: Certificate of Origin, Export Certificate, Water & Forestry declaration, Prefectural sale approval, Expert report, Exit authorisations (wood and terracotta), Phytosanitary circular, Minutes, Traditional sale certificate, ICOM card, Collector card, UNESCO attestation and sales VAT."
        }
      />

      <DocBlock
        title={isFr ? "Carte UNEDOC UNESCO du titulaire" : "Holder's UNESCO UNEDOC card"}
        ref="UNEDOC-34579567"
        src={LUYCX_ASSETS.unedoc}
        alt={isFr ? "Carte UNEDOC UNESCO — Paul Hector J. Luycx" : "UNESCO UNEDOC card — Paul Hector J. Luycx"}
        desc={
          isFr
            ? "Carte d'identité numérique UNESCO (Organisation des Nations Unies pour l'Éducation, la Science et la Culture) au nom de PAUL HECTOR J. LUYCX, catégorie « A », style africain, matière SCT/BRZ. Délivrée le 28/10/2024 par l'autorité UNESCO — valide jusqu'au 28/10/2025. Porte signature numérique, QR code et code-barres d'authentification."
            : "UNESCO digital identity card (United Nations Educational, Scientific and Cultural Organization) issued to PAUL HECTOR J. LUYCX, category 'A', African style, SCT/BRZ material. Issued on 28/10/2024 by the UNESCO authority — valid until 28/10/2025. Bears a digital signature, QR code and authentication barcode."
        }
      />

      <DocBlock
        title={isFr ? "Carte de Collectionneur — UNESCO World Heritage" : "Collector Card — UNESCO World Heritage"}
        src={LUYCX_ASSETS.carteCollectionneur}
        alt={isFr ? "Carte de Collectionneur UNESCO" : "UNESCO Collector Card"}
        desc={
          isFr
            ? "Carte officielle « Carte de Collectionneur » émise sous la Convention du Patrimoine Mondial de l'UNESCO, portant code-barres et identifiant unique. Elle certifie la qualité de collectionneur habilité de son titulaire dans le cadre de la détention légale d'objets d'art patrimoniaux."
            : "Official 'Collector Card' issued under the UNESCO World Heritage Convention, bearing a barcode and unique identifier. It certifies the holder's status as an authorised collector in connection with the lawful custody of heritage art objects."
        }
      />

      <DocBlock
        title={isFr ? "Carte de membre ICOM — International Council of Museums" : "ICOM membership card — International Council of Museums"}
        ref="N° 389145 — BE"
        src={LUYCX_ASSETS.carteIcom}
        alt={isFr ? "Carte de membre ICOM — Paul Hector J. Luycx" : "ICOM membership card — Paul Hector J. Luycx"}
        desc={
          isFr
            ? "Carte de membre individuelle du Conseil International des Musées (ICOM) au nom de PAUL HECTOR J. LUYCX, n° 389145, Belgique. Émise par le Secrétariat ICOM — Rue 1794, quartier Bastos — Mfoundi, BP 12909 Yaoundé-Cameroun. Cette carte, reconnue à l'échelle internationale, atteste la qualité de membre du réseau muséal mondial."
            : "Individual membership card of the International Council of Museums (ICOM) issued to PAUL HECTOR J. LUYCX, no. 389145, Belgium. Issued by the ICOM Secretariat — Rue 1794, Bastos district — Mfoundi, PO Box 12909 Yaoundé-Cameroon. Internationally recognised, it attests membership of the worldwide museum network."
        }
      />

      <DocBlock
        title={isFr ? "Carte de membre ICOM — modèle sécurisé" : "ICOM membership card — secure template"}
        src={LUYCX_ASSETS.carteIcomModele}
        alt={isFr ? "Modèle sécurisé de carte de membre ICOM" : "Secure ICOM membership card template"}
        desc={
          isFr
            ? "Support sécurisé (recto vierge personnalisable) du Conseil International des Musées, utilisé par les comités nationaux pour la production des cartes de membre officielles ICOM/UNESCO/Consejo Internacional de Museos."
            : "Secure (blank personalisable front) template of the International Council of Museums, used by national committees to produce official ICOM/UNESCO/Consejo Internacional de Museos membership cards."
        }
      />

    </div>
  );
}

function SpecialKoneOronResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";

  const PhotoBlock = ({
    title,
    src,
    alt,
    ref,
    children,
  }: {
    title: string;
    src: string;
    alt: string;
    ref?: string;
    children: React.ReactNode;
  }) => (
    <article className="border border-foreground mt-8">
      <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
        <p className="eyebrow !text-background">✓ {title}</p>
        {ref && <span className="font-mono text-xs">{ref}</span>}
      </div>
      <div className="p-6 text-sm leading-relaxed space-y-3">{children}</div>
      <div className="border-t border-foreground bg-muted p-3 sm:p-6 flex justify-center">
        <img
          src={src}
          alt={alt}
          className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
          loading="lazy"
        />
      </div>
    </article>
  );

  return (
    <div className="mt-12">
      {/* Certificat d'ensemble */}
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex items-center justify-between">
          <p className="eyebrow !text-background">✓ {isFr ? "Collection authentifiée" : "Collection authenticated"}</p>
          <span className="font-mono text-xs">A0897/ICOM/26</span>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <p className="eyebrow">{isFr ? "Type de document" : "Document type"}</p>
            <p className="mt-1 text-base">
              {isFr
                ? "Dossier de provenance — Collection d'art traditionnel ouest-africain"
                : "Provenance file — Traditional West African art collection"}
            </p>
          </div>
          <div>
            <p className="eyebrow">{isFr ? "Numéro d'enregistrement ICOM" : "ICOM registration number"}</p>
            <p className="mt-1 text-base font-mono">A0897/ICOM/26 — UIs94N-26</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {isFr
                ? "Immatriculation US : 0042539869/US/26 — Reconnu par le Conseil International des Musées."
                : "US registration: 0042539869/US/26 — Recognised by the International Council of Museums."}
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border">
            <div>
              <p className="eyebrow text-accent">{isFr ? "Détenteur / Sculpteur" : "Holder / Sculptor"}</p>
              <p className="mt-2 font-medium">KONE Modibo</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Maître-Artisan sculpteur sur bois — Markala, Ségou, République du Mali."
                  : "Master craftsman wood sculptor — Markala, Ségou, Republic of Mali."}
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                {isFr ? "Carte pro. n° 954107991 — Passeport n° AA0764295" : "Prof. card no. 954107991 — Passport no. AA0764295"}
              </p>
            </div>
            <div>
              <p className="eyebrow text-accent">{isFr ? "Membre ICOM" : "ICOM member"}</p>
              <p className="mt-2 font-medium">MODIBO Koné</p>
              <p className="text-sm text-muted-foreground mt-1">
                {isFr
                  ? "Carte ICOM émise le 17 mars 2026, valable jusqu'au 16 mars 2046 — Access to World Art."
                  : "ICOM card issued 17 March 2026, valid until 16 March 2046 — Access to World Art."}
              </p>
            </div>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Composition de la collection" : "Collection contents"}</p>
            <ul className="mt-2 text-sm leading-relaxed grid sm:grid-cols-2 gap-x-6 gap-y-1 list-disc pl-5">
              <li>{isFr ? "2 statuettes ORON — Akwa Ibom, Nigéria" : "2 ORON statuettes — Akwa Ibom, Nigeria"}</li>
              <li>{isFr ? "2 guerriers Bakongo — village Mvili, Congo" : "2 Bakongo warriors — Mvili village, Congo"}</li>
              <li>{isFr ? "5 portes de grenier Dogon (Mali)" : "5 Dogon granary doors (Mali)"}</li>
              <li>{isFr ? "Statuettes fétiches DEGE (Dogon, Mali)" : "DEGE fetish statuettes (Dogon, Mali)"}</li>
            </ul>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Notice ethnographique" : "Ethnographic notice"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "La collection réunie par Maître KONE Modibo, sculpteur sur bois inscrit à l'Assemblée Permanente des Chambres des Métiers du Mali (APCM), rassemble un corpus représentatif des grandes écoles statuaires de l'Afrique de l'Ouest et de l'Afrique centrale. Les deux statuettes ORON — figures d'ancêtres Ekpu du peuple Oron de l'État d'Akwa Ibom (Nigéria méridional) — se distinguent par leurs coiffes coniques, leurs traits stylisés et la patine profonde caractéristique des piquets funéraires. Les deux guerriers Bakongo, issus du village Mvili en République du Congo, illustrent la statuaire de protection kongo : postures dynamiques, attributs martiaux et charges rituelles. Les cinq portes de grenier Dogon (Mali), sculptées en relief et flanquées de statuettes fétiches DEGE, incarnent la cosmogonie du peuple Dogon du plateau de Bandiagara — les figures alignées symbolisent les ancêtres protecteurs des réserves de mil."
                : "The collection assembled by Master KONE Modibo, wood sculptor registered with the Permanent Assembly of the Chambers of Trades of Mali (APCM), brings together a representative corpus of the major statuary schools of West and Central Africa. The two ORON statuettes — Ekpu ancestor figures of the Oron people of Akwa Ibom State (southern Nigeria) — are distinguished by their conical headdresses, stylised features and the deep patina characteristic of funerary posts. The two Bakongo warriors, from the village of Mvili in the Republic of the Congo, illustrate Kongo protective statuary: dynamic postures, martial attributes and ritual charges. The five Dogon granary doors (Mali), carved in relief and flanked by DEGE fetish statuettes, embody the cosmogony of the Dogon people of the Bandiagara plateau — the aligned figures symbolise the ancestral protectors of the millet reserves."}
            </p>
          </div>
          <p className="text-xs text-muted-foreground italic pt-2">
            {isFr
              ? "Collection reconnue et enregistrée auprès de l'UNESCO — UNICOM Cameroon."
              : "Collection recognised and registered with UNESCO — UNICOM Cameroon."}
          </p>
        </div>
      </article>

      <PhotoBlock
        title={isFr ? "Statuettes ORON — Akwa Ibom (Nigéria)" : "ORON statuettes — Akwa Ibom (Nigeria)"}
        src={KONE_ORON_ASSETS.statuettes}
        alt={isFr ? "Deux statuettes ORON en bois patiné" : "Two ORON wooden statuettes"}
        ref="LOT 01 / ORON"
      >
        <p>
          {isFr
            ? "Deux effigies d'ancêtres Ekpu du peuple Oron (État d'Akwa Ibom, sud-est du Nigéria). Sculptées dans un bois dense, elles présentent la coiffe conique traditionnelle, une barbe stylisée en tresses géométriques et les bras repliés sur le tronc — attributs classiques des piquets funéraires érigés dans les enclos sacrés des lignages Oron pour honorer les patriarches défunts."
            : "Two Ekpu ancestor effigies of the Oron people (Akwa Ibom State, south-east Nigeria). Carved in dense hardwood, they display the traditional conical headdress, a stylised beard braided in geometric plaits and arms folded across the torso — the classic attributes of funerary posts erected in the sacred enclosures of Oron lineages to honour deceased patriarchs."}
        </p>
      </PhotoBlock>

      <PhotoBlock
        title={isFr ? "Guerriers Bakongo — village Mvili (Congo)" : "Bakongo warriors — Mvili village (Congo)"}
        src={KONE_ORON_ASSETS.guerriers}
        alt={isFr ? "Deux guerriers Bakongo, sculpture bois" : "Two Bakongo warriors, wooden sculpture"}
        ref="LOT 02 / BAKONGO"
      >
        <p>
          {isFr
            ? "Deux figures de guerriers Bakongo provenant du village de Mvili (République du Congo). La première brandit une lame courte de la main droite — geste de vigilance rituelle ; la seconde arbore une charge magique bilongo composée d'un miroir central et d'un hérissement de clous de fer — trait caractéristique des Nkondi/Nkishi, statues à vocation de justice et de protection du clan. Yeux incrustés, patine sacrificielle profonde."
            : "Two Bakongo warrior figures from the village of Mvili (Republic of the Congo). The first brandishes a short blade in the right hand — a gesture of ritual vigilance; the second bears a bilongo magical charge featuring a central mirror and a bristling of iron nails — the distinctive trait of Nkondi/Nkishi statues used for justice and clan protection. Inlaid eyes, deep sacrificial patina."}
        </p>
      </PhotoBlock>

      <PhotoBlock
        title={isFr ? "Portes de grenier Dogon & statuettes DEGE (Mali)" : "Dogon granary doors & DEGE statuettes (Mali)"}
        src={KONE_ORON_ASSETS.portes}
        alt={isFr ? "Cinq portes de grenier Dogon sculptées" : "Five carved Dogon granary doors"}
        ref="LOT 03 / DOGON"
      >
        <p>
          {isFr
            ? "Ensemble de cinq portes de grenier (togu) du peuple Dogon, plateau de Bandiagara, région de Mopti — Mali. Chaque vantail est structuré en registres superposés d'ancêtres schématisés (rangées de figures dressées), motifs de serpents et scènes cosmogoniques évoquant le mythe fondateur des Nommo. Les portes sont accompagnées de statuettes fétiches DEGE, gardiens des semences et des réserves de mil, sculptées dans le même bois patiné. La provenance atteste d'une acquisition coutumière par échange, en présence de Maître KONE Modibo."
            : "Set of five granary doors (togu) of the Dogon people, Bandiagara plateau, Mopti region — Mali. Each panel is structured in stacked registers of schematised ancestors (rows of standing figures), serpent motifs and cosmogonic scenes evoking the founding myth of the Nommo. The doors are accompanied by DEGE fetish statuettes, guardians of seed and millet reserves, carved in the same patinated wood. Provenance attests to customary acquisition by exchange, in the presence of Master KONE Modibo."}
        </p>
      </PhotoBlock>

      <PhotoBlock
        title={isFr ? "Carte professionnelle de l'artisan — République du Mali" : "Craftsman's professional card — Republic of Mali"}
        src={KONE_ORON_ASSETS.carteArtisan}
        alt={isFr ? "Carte professionnelle APCM — KONE Modibo" : "APCM professional card — KONE Modibo"}
        ref="APCM / 954107991"
      >
        <p>
          {isFr
            ? "Carte professionnelle de l'artisan délivrée par le Ministère de l'Artisanat, de la Culture, de l'Industrie hôtelière et du Tourisme du Mali — Assemblée Permanente des Chambres des Métiers (APCM). Titulaire : KONE Modibo, né le 17/09/1958 à Markala, sculpteur sur bois, qualification Maître-Artisan, branche Art et Divers. N° d'immatriculation au Registre des Métiers : 954107991."
            : "Craftsman's professional card issued by the Malian Ministry of Handicrafts, Culture, Hotel Industry and Tourism — Permanent Assembly of the Chambers of Trades (APCM). Holder: KONE Modibo, born 17/09/1958 in Markala, wood sculptor, Master Craftsman qualification, Art and Miscellaneous branch. Trade Register registration no. 954107991."}
        </p>
      </PhotoBlock>

      <PhotoBlock
        title={isFr ? "Carte de membre ICOM — Access to World Art" : "ICOM membership card — Access to World Art"}
        src={KONE_ORON_ASSETS.carteIcom}
        alt={isFr ? "Carte ICOM au nom de MODIBO KONE" : "ICOM card in the name of MODIBO KONE"}
        ref="A0897/ICOM/26"
      >
        <p>
          {isFr
            ? "Carte de membre du Conseil International des Musées (ICOM) au nom de MODIBO KONE, nationalité malienne, résidant à Bamako. Occupation : Member of ICOM. Code : A0897/ICOM/26 — Matricule : UIs94N-26. Émise le 17 mars 2026, valable jusqu'au 16 mars 2046. Verso : n° d'immatriculation US 0042539869/US/26, délivrée par le Comité ICOM — Yaoundé, Cameroun."
            : "International Council of Museums (ICOM) membership card in the name of MODIBO KONE, Malian nationality, resident in Bamako. Occupation: Member of ICOM. Code: A0897/ICOM/26 — Matricule: UIs94N-26. Issued on 17 March 2026, valid until 16 March 2046. Reverse: US registration no. 0042539869/US/26, issued by the ICOM Committee — Yaoundé, Cameroon."}
        </p>
      </PhotoBlock>

      <PhotoBlock
        title={isFr ? "Passeport — République du Mali" : "Passport — Republic of Mali"}
        src={KONE_ORON_ASSETS.passeport}
        alt={isFr ? "Passeport malien de MODIBO KONE" : "Malian passport of MODIBO KONE"}
        ref="AA0764295 / MLI"
      >
        <p>
          {isFr
            ? "Passeport de la République du Mali n° AA0764295, délivré le 03 novembre 2022 à Bamako (DPF-BAMAKO), valable jusqu'au 02 novembre 2027. Titulaire : KONE Modibo, né le 17 septembre 1958 à Markala (Ségou), nationalité malienne. NINA : 1 58 04 1 17 012 034 F. Document d'identité justifiant l'identité du détenteur de la collection présentée."
            : "Passport of the Republic of Mali no. AA0764295, issued on 3 November 2022 in Bamako (DPF-BAMAKO), valid until 2 November 2027. Holder: KONE Modibo, born 17 September 1958 in Markala (Ségou), Malian nationality. NINA: 1 58 04 1 17 012 034 F. Identity document evidencing the identity of the holder of the presented collection."}
        </p>
      </PhotoBlock>
    </div>
  );
}

function SpecialArmandoResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";
  const photos = [
    {
      src: ARMANDO_ASSETS.idFront,
      title: isFr ? "Pièce d'identité présentée — permis du Texas, recto" : "Identity document presented — Texas driver's licence, front",
      body: isFr
        ? "Reproduction du recto du permis de conduire du Texas présenté au nom de Peter Trevor David. Cette pièce est versée au dossier comme justificatif d'identité du déclarant acquéreur."
        : "Reproduction of the front of the Texas driver's licence presented in the name of Peter Trevor David. This item is included as identity evidence for the declared buyer.",
    },
    {
      src: ARMANDO_ASSETS.idBack,
      title: isFr ? "Pièce d'identité présentée — permis du Texas, verso" : "Identity document presented — Texas driver's licence, back",
      body: isFr
        ? "Reproduction du verso du permis de conduire présenté. La pièce d'identité ne constitue pas une carte de collectionneur et ne démontre pas un enregistrement international de la collection."
        : "Reproduction of the back of the presented driver's licence. The identity document is not a collector card and does not demonstrate international registration of the collection.",
    },
    {
      src: ARMANDO_ASSETS.ngambeTitle,
      title: isFr ? "Titre de propriété — collection de Ngambe Tikar" : "Property title — Ngambe Tikar collection",
      body: isFr
        ? "Titre de propriété en anglais attribuant à Peter Trevor David six statues en bois présentées comme originaires de Ngambe Tikar, avec une date d'effet indiquée au 19 décembre 2025. Le document affirme une autorisation de vente mondiale, sans fournir de preuve d'enregistrement international."
        : "English property title assigning six wooden statues presented as originating from Ngambe Tikar to Peter Trevor David, with an effective date stated as 19 December 2025. The document asserts worldwide sale authorisation but provides no proof of international registration.",
    },
    {
      src: ARMANDO_ASSETS.ngambeCollection,
      title: isFr ? "Vue de la collection — six statues en bois" : "Collection view — six wooden statues",
      body: isFr
        ? "Vue de six figures sculptées en bois, disposées devant un mur en terre. Les formes, coiffes, ornements et objets tenus sont documentés comme constat photographique, sans conclusion d'authenticité matérielle."
        : "View of six wooden carved figures arranged in front of an earthen wall. Forms, headdresses, ornaments and held objects are documented as a photographic record, without a conclusion on material authenticity.",
    },
    {
      src: ARMANDO_ASSETS.ngambeCollectionOutdoor,
      title: isFr ? "Vue extérieure — ensemble de statues" : "Outdoor view — group of statues",
      body: isFr
        ? "Vue extérieure d'un autre ensemble de figures sculptées, photographié sur un sol latéritique. Cette image est conservée comme élément de comparaison visuelle du dossier."
        : "Outdoor view of another group of carved figures photographed on lateritic ground. This image is retained as a visual comparison item in the file.",
    },
    {
      src: ARMANDO_ASSETS.collection,
      title: isFr ? "Vue d'ensemble — chaise royale et éléments associés" : "Overview — royal chair and associated elements",
      body: isFr
        ? "La photographie présente une chaise royale richement ornée, accompagnée de deux éléments courbes dressés, de deux sièges bas et d'un repose-pieds. L'ensemble est décoré de perles et de motifs figuratifs dorés et noirs ; une canne ou un bâton cérémoniel est placé devant le siège."
        : "The photograph shows an extensively decorated royal chair accompanied by two upright curved elements, two low stools and a footrest. The ensemble is decorated with beads and gold and black figurative motifs; a ceremonial cane or staff is placed in front of the seat.",
    },
    {
      src: ARMANDO_ASSETS.chairDetail,
      title: isFr ? "Détail de la chaise royale" : "Royal chair detail",
      body: isFr
        ? "Vue rapprochée du dossier, de l'assise et du repose-pieds. Les éléments décoratifs, les figures sculptées et le perlage sont visibles ; cette image constitue un constat visuel et ne remplace pas une expertise matérielle indépendante."
        : "Close view of the back, seat and footrest. The decorative elements, carved figures and beadwork are visible; this image is a visual record and does not replace an independent material examination.",
    },
  ];

  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex flex-wrap gap-2 items-center justify-between">
          <p className="eyebrow !text-background">
            {isFr ? "Dossier retrouvé — enregistrement international manquant" : "File found — international registration missing"}
          </p>
          <span className="font-mono text-xs">ARMAN-PTD-2026</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border-l-2 border-accent bg-muted p-4">
            <p className="eyebrow">{isFr ? "Avis de réserve important" : "Important notice of reservation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le dossier fourni comprend un titre de propriété en anglais relatif à une chaise royale et des pièces d'identité présentées pour les parties. Aucun numéro d'enregistrement dans les serveurs internationaux de référence n'est visible dans les documents transmis. Aucune carte de collectionneur ni justificatif équivalent n'a été fourni. Cette fiche décrit les pièces reçues ; elle ne constitue pas une confirmation d'authenticité, de propriété ou d'autorisation d'exportation."
                : "The submitted file includes an English property title concerning a royal chair and identity documents presented for the parties. No registration number in the relevant international servers is visible in the documents supplied. No collector card or equivalent proof was provided. This record describes the materials received; it is not confirmation of authenticity, ownership or export authorisation."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="eyebrow">{isFr ? "Nature du document" : "Document type"}</p>
              <p className="mt-1 text-sm">{isFr ? "Titre de propriété d'une chaise royale" : "Property title of a royal chair"}</p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Vendeur déclaré" : "Declared seller"}</p>
              <p className="mt-1 text-sm">Mohamed Armando — {isFr ? "nationalité camerounaise, résidant au Cameroun" : "Cameroonian national, residing in Cameroon"}</p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Acquéreur déclaré" : "Declared buyer"}</p>
              <p className="mt-1 text-sm">Peter Trevor David — {isFr ? "identité américaine présentée" : "US identity document presented"}</p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Origine indiquée" : "Stated origin"}</p>
              <p className="mt-1 text-sm">{isFr ? "Région de Nkongam, chefferie ou tradition (mention du titre)" : "Nkongam region, chiefdom or tradition (as stated on the title)"}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>{isFr ? "Titre de propriété en anglais — présent au dossier." : "English property title — present in the file."}</li>
              <li>{isFr ? "Permis de conduire du Texas présenté au nom de Peter Trevor David — recto et verso visibles." : "Texas driver's licence presented in the name of Peter Trevor David — front and back visible."}</li>
              <li>{isFr ? "Chaise royale photographiée avec éléments associés — constat visuel présent." : "Royal chair photographed with associated elements — visual record present."}</li>
              <li className="text-accent">{isFr ? "Enregistrement dans les serveurs internationaux — absent ou non démontré par les pièces transmises." : "Registration in the international servers — absent or not demonstrated by the submitted materials."}</li>
              <li className="text-accent">{isFr ? "Carte de collectionneur — absente du dossier transmis." : "Collector card — absent from the submitted file."}</li>
              <li className="text-accent">{isFr ? "Certificat de libre circulation internationale — non fourni." : "International free-circulation certificate — not provided."}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Recommandation" : "Recommendation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Avant toute transaction ou exportation, demander la vérification du titre auprès des autorités camerounaises compétentes, l'enregistrement de l'œuvre et de ses références dans les bases internationales, ainsi qu'une carte de collectionneur ou un justificatif officiel équivalent."
                : "Before any transaction or export, request verification of the title from the competent Cameroonian authorities, registration of the object and its references in the international databases, and a collector card or equivalent official proof."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <p className="px-4 sm:px-6 py-3 eyebrow bg-muted">{isFr ? "Titre de propriété" : "Property title"}</p>
          <div className="bg-muted p-3 sm:p-6 flex justify-center">
            <img src={ARMANDO_ASSETS.title} alt={isFr ? "Titre de propriété d'une chaise royale" : "Property title of a royal chair"} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
          </div>
        </div>

        {photos.map((photo) => (
          <div key={photo.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{photo.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{photo.body}</p>
            </div>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img src={photo.src} alt={photo.title} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
            </div>
          </div>
        ))}
      </article>
    </div>
  );
}

function SpecialNjidaraResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";

  const documents = [
    {
      src: NJIDARA_ASSETS.headsCertificate,
      title: isFr
        ? "Certificat d'authenticité — six têtes Ngambe"
        : "Certificate of authenticity — six Ngambe heads",
      body: isFr
        ? "Certificat daté du 2 mars 1947, présenté comme établi à la suite d'une enquête menée à la demande des autorités coutumières du Village Njidara. Il décrit une collection de six (06) têtes Ngambe associées à la mémoire des chefs Zakari, Moussa, Issofa, Massimou, Mama et Issiaka. Le document porte les signatures et cachets visibles du chef du village, du témoin ou autorité coutumière et de l'expert attestant."
        : "Certificate dated 2 March 1947, presented as having been issued following an investigation requested by the customary authorities of Njidara Village. It describes a collection of six (06) Ngambe heads associated with the memory of Chiefs Zakari, Moussa, Issofa, Massimou, Mama and Issiaka. The document bears visible signatures and stamps attributed to the village chief, the witness or customary authority and the certifying expert.",
    },
    {
      src: NJIDARA_ASSETS.nsorohCertificate,
      title: isFr
        ? "Certificat d'authenticité — dix objets Nsoroh"
        : "Certificate of authenticity — ten Nsoroh objects",
      body: isFr
        ? "Certificat daté du 17 mai 1959, présenté comme établi après examen d'une collection de dix (10) objets Nsoroh conservés par le peuple du Village Njidara. Le texte les rattache à la mémoire des fils et filles des chefs précédemment décédés du village et porte les signatures et cachets visibles des autorités mentionnées sur la pièce."
        : "Certificate dated 17 May 1959, presented as having been issued after examination of a collection of ten (10) Nsoroh objects kept by the people of Njidara Village. The text links them to the memory of the sons and daughters of the village's deceased chiefs and bears visible signatures and stamps attributed to the authorities named on the document.",
    },
  ];

  const photos = [
    {
      src: NJIDARA_ASSETS.headsCollection,
      title: isFr ? "Constat visuel — six têtes Ngambe" : "Visual record — six Ngambe heads",
      body: isFr
        ? "Photographie d'ensemble montrant six têtes sculptées, présentées sur fond clair. Les coiffes et les motifs de perles, ainsi que les variations de forme et de patine, sont conservés ici comme éléments de comparaison visuelle avec le certificat daté du 2 mars 1947."
        : "Overall photograph showing six carved heads against a light background. The headdresses and bead patterns, together with variations in form and patina, are retained as visual comparison material for the certificate dated 2 March 1947.",
    },
    {
      src: NJIDARA_ASSETS.nsorohCollection,
      title: isFr ? "Constat visuel — dix objets Nsoroh" : "Visual record — ten Nsoroh objects",
      body: isFr
        ? "Photographie d'ensemble montrant dix figures sculptées en bois, disposées côte à côte. Les silhouettes, coiffes, ornements et accessoires visibles sont documentés comme constat photographique de la collection associée au certificat du 17 mai 1959, sans constituer à eux seuls une expertise matérielle."
        : "Overall photograph showing ten wooden carved figures arranged side by side. The visible silhouettes, headdresses, ornaments and accessories are documented as a photographic record of the collection associated with the certificate dated 17 May 1959, without constituting a material examination on their own.",
    },
  ];

  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex flex-wrap gap-2 items-center justify-between">
          <p className="eyebrow !text-background">
            {isFr
              ? "Dossier retrouvé — œuvres authentifiées"
              : "File found — authenticated works"}
          </p>
          <span className="font-mono text-xs">NJIDARA-1947-1959</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border-l-2 border-accent bg-muted p-4">
            <p className="eyebrow">
              {isFr ? "Informations documentaires" : "Documentary information"}
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Les œuvres présentées dans ce dossier sont authentiques. Les pièces reçues comprennent deux certificats d'authenticité et deux photographies des collections du Village Njidara. Il est toutefois précisé qu'aucun titre de propriété n'a été fourni dans le dossier transmis et qu'aucun numéro ou justificatif d'enregistrement dans les serveurs internationaux de référence n'est visible sur les pièces examinées."
                : "The works presented in this file are authentic. The materials received comprise two certificates of authenticity and two photographs of the collections from Njidara Village. It is nevertheless noted that no property title was provided in the submitted file and that no registration number or proof of registration in the relevant international servers is visible on the materials examined."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="eyebrow">{isFr ? "Localité indiquée" : "Stated locality"}</p>
              <p className="mt-1 text-sm">{isFr ? "Village Njidara, Cameroun" : "Njidara Village, Cameroon"}</p>
            </div>
            <div className="border border-accent p-4">
              <p className="eyebrow text-accent">{isFr ? "Vendeur responsable" : "Responsible seller"}</p>
              <p className="mt-1 text-base font-medium">M. Mohamed</p>
              <p className="mt-1 text-sm font-mono">00237688191567</p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Ensemble documenté" : "Documented group"}</p>
              <p className="mt-1 text-sm">{isFr ? "Six têtes Ngambe et dix objets Nsoroh" : "Six Ngambe heads and ten Nsoroh objects"}</p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Période des certificats" : "Certificate dates"}</p>
              <p className="mt-1 text-sm">1947 et 1959</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>{isFr ? "Certificat du 2 mars 1947 relatif à six têtes Ngambe — présent au dossier." : "Certificate dated 2 March 1947 concerning six Ngambe heads — present in the file."}</li>
              <li>{isFr ? "Certificat du 17 mai 1959 relatif à dix objets Nsoroh — présent au dossier." : "Certificate dated 17 May 1959 concerning ten Nsoroh objects — present in the file."}</li>
              <li>{isFr ? "Deux photographies d'ensemble des collections — présentes au dossier." : "Two collection overview photographs — present in the file."}</li>
              <li className="text-accent">{isFr ? "Titre de propriété — non fourni dans les pièces transmises." : "Property title — not provided in the submitted materials."}</li>
              <li className="text-accent">{isFr ? "Enregistrement dans les serveurs internationaux — absent ou non démontré par les pièces reçues." : "Registration in the international servers — absent or not demonstrated by the materials received."}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Recommandation" : "Recommendation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Les œuvres sont authentiques. Pour compléter le dossier administratif, il reste à obtenir le titre de propriété et à procéder à l'enregistrement de la collection et de ses références dans les serveurs internationaux. Le vendeur responsable est M. Mohamed, joignable au 00237688191567."
                : "The works are authentic. To complete the administrative file, the property title remains to be obtained and the collection and its references must be registered in the international servers. The responsible seller is Mr Mohamed, reachable at 00237688191567."}
            </p>
          </div>
        </div>

        {documents.map((document) => (
          <div key={document.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{document.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{document.body}</p>
            </div>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img src={document.src} alt={document.title} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
            </div>
          </div>
        ))}

        {photos.map((photo) => (
          <div key={photo.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{photo.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{photo.body}</p>
            </div>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img src={photo.src} alt={photo.title} className="block w-full max-w-3xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
            </div>
          </div>
        ))}
      </article>
    </div>
  );
}

function SpecialJessuaResult({ lang }: { lang: "fr" | "en" }) {
  const isFr = lang === "fr";

  const docs = [
    {
      src: JESSUA_ASSETS.certificatAuthenticite,
      title: isFr
        ? "Certificat d'authenticité — Réf. C0059/MN/MINCULT/24"
        : "Certificate of authenticity — Ref. C0059/MN/MINCULT/24",
      body: isFr
        ? "Délivré à Yaoundé le 12 mars 2026 par le Ministre des Arts et de la Culture (Pierre Ismaël BIDOUNG KPWATT), assisté d'experts en arts diplômés d'État, pour six (06) objets d'art en bois d'origine du village KOURAM / NOUN (Ouest Cameroun), sculptés vers 1835. Bénéficiaire : Monsieur JESSUA CHRISTIAN MAXIME J. A, de nationalité française, résidant à Paris (France). Ampliations mentionnées : ICOM/UNESCO, Musée National, Archives, Chronos. Timbre fiscal de 100 000 FCFA apposé. Aucun numéro d'enregistrement international n'est porté sur la pièce."
        : "Issued in Yaoundé on 12 March 2026 by the Minister of Arts and Culture (Pierre Ismaël BIDOUNG KPWATT), assisted by state-certified art experts, for six (06) wooden art objects originating from KOURAM / NOUN village (West Cameroon), carved around 1835. Beneficiary: Mr. JESSUA CHRISTIAN MAXIME J. A, French national, resident in Paris (France). Stated copies: ICOM/UNESCO, National Museum, Archives, Chronos. Fiscal stamp of 100,000 FCFA affixed. No international registration number appears on the document.",
    },
    {
      src: JESSUA_ASSETS.titreProprieteDG,
      title: isFr
        ? "Titre de propriété — Réf. n° 8U76/MINAC/DG/F.33/24"
        : "Property title — Ref. No. 8U76/MINAC/DG/F.33/24",
      body: isFr
        ? "Établi à Yaoundé le 12 mars 2026 par la Direction générale du Ministère des Arts et de la Culture, au visa de la loi n° 16/01 du 31 décembre 2001 portant code culturel, du décret n° 001028/PR/MEFEPEPN du 1er décembre 2004 et du décret n° 0291/PR/MEF du 18 février 2011. Il reconnaît Monsieur JESSUA CHRISTIAN MAXIME J. A comme propriétaire légitime d'une collection de six (06) objets d'art en bois — un couple guerrier, un couple maternité et un couple fétiche — d'origine du village KOURAM. Ampliations : ICOM-UNESCO, Mincommerce, Musée National."
        : "Executed in Yaoundé on 12 March 2026 by the Directorate-General of the Ministry of Arts and Culture, pursuant to Law No. 16/01 of 31 December 2001 on the cultural code, Decree No. 001028/PR/MEFEPEPN of 1 December 2004 and Decree No. 0291/PR/MEF of 18 February 2011. It recognises Mr. JESSUA CHRISTIAN MAXIME J. A as the lawful owner of a collection of six (06) wooden art objects — a warrior couple, a maternity couple and a fetish couple — originating from KOURAM village. Copies: ICOM-UNESCO, Ministry of Trade, National Museum.",
    },
    {
      src: JESSUA_ASSETS.titreProprieteArrete,
      title: isFr
        ? "Titre de propriété — Arrêté n° 5086/A/MINAC/DAG/F.32/MINPN"
        : "Property title — Order No. 5086/A/MINAC/DAG/F.32/MINPN",
      body: isFr
        ? "Signé à Yaoundé le 20 mai 2026 par le Ministre des Arts et de la Culture et contresigné par le Chef du village Kouram, Sa Majesté Ibrahim Njoya. Pris au visa de la Constitution, des lois organiques n° 2014-336 et n° 2014-337 du 5 juin 2014, de l'ordonnance n° 2013-657 du 18 septembre 2013 et du décret n° 2013-506 du 25 juillet 2013, il attribue à Monsieur JESSUA MAXIME, demeurant en France, la pleine propriété d'une collection composée de 02 chaises royales, 02 statues, 02 défenses ornementales et 02 repose-pieds, inscrite au patrimoine culturel de la localité de Kouram (Ouest Cameroun) et exonérée de tout impôt. Le village déclare les œuvres libres de toute revendication, charge, hypothèque ou litige. Le champ « Numéro d'enregistrement » demeure non renseigné."
        : "Signed in Yaoundé on 20 May 2026 by the Minister of Arts and Culture and countersigned by the Chief of Kouram village, His Majesty Ibrahim Njoya. Issued pursuant to the Constitution, Organic Laws No. 2014-336 and No. 2014-337 of 5 June 2014, Ordinance No. 2013-657 of 18 September 2013 and Decree No. 2013-506 of 25 July 2013, it grants Mr. JESSUA MAXIME, resident in France, full ownership of a collection comprising 02 royal chairs, 02 statues, 02 ornamental tusks and 02 footrests, listed in the cultural heritage of the locality of Kouram (West Cameroon) and exempt from all tax. The village declares the works free of any claim, charge, mortgage or dispute. The \"Registration number\" field is left blank.",
    },
    {
      src: JESSUA_ASSETS.acteDeVente,
      title: isFr
        ? "Acte de vente coutumier — Chefferie de 1er degré de Kouram"
        : "Customary deed of sale — First-degree Chiefdom of Kouram",
      body: isFr
        ? "Acte dressé à Kouram par le chef supérieur EL HADJ MOUSTAPHA, en accord avec ses vingt (20) notables, le comité des sages et le responsable de la vente. La chefferie y motive la cession de sa collection patrimoniale par des besoins d'infrastructures scolaires et sanitaires : réfection totale d'une école, construction d'un centre de santé, réfection du pont cassé et construction d'un nouveau pont, soins médicaux de la Reine Mère. Contre le montant effectivement versé par l'acheteur, la propriété de la collection d'objets d'art antiques d'origine camerounaise du village Kouram est reconnue. Le corps du texte porte la date du 10 mars 2024 tandis que la mention de clôture indique « Fait à Kouram le 10/05/2026 » : cette discordance de dates est signalée en l'état. Signatures du chef supérieur, du notaire et empreintes digitales, timbre fiscal de 1 500 FCFA et cachets ministériels apposés."
        : "Deed executed at Kouram by paramount chief EL HADJ MOUSTAPHA, in agreement with his twenty (20) notables, the council of elders and the sale officer. The chiefdom states that the transfer of its heritage collection is motivated by school and health infrastructure needs: full renovation of a school, construction of a health centre, repair of the broken bridge and construction of a new bridge, and medical care for the Queen Mother. Against the amount actually paid by the buyer, ownership of the collection of antique Cameroonian art objects from Kouram village is acknowledged. The body of the text is dated 10 March 2024 while the closing line reads \"Done at Kouram on 10/05/2026\": this date discrepancy is reported as found. Signatures of the paramount chief, of the notary and fingerprints, a 1,500 FCFA fiscal stamp and ministerial seals are affixed.",
    },
  ];

  const pdfs = [
    {
      src: JESSUA_ASSETS.avisExpert,
      title: isFr
        ? "Avis d'expert et estimation — Rapport n° 03031452 (Neue Galerie, New York)"
        : "Expert opinion and valuation — Report No. 03031452 (Neue Galerie, New York)",
      body: isFr
        ? "Certificat d'expertise d'art international établi à New York le 15 septembre 2025 par TONY YEH S., présenté comme expert en art africain et précolombien auprès de la Neue Galerie. Désignation : « Un Ensemble du Trône Royal », 08 pièces, propriété de Mr JESSUA CHRISTIAN MAXIME JEAN ALBERT. Le rapport fait état d'analyses multifractales et d'un examen métallographique concluant à une essence Bibinga, à une dégradation de la couche externe et à une datation située entre ±1882 et ±1886 (âge conventionnel 2 430 ± 30 BP / 2 515 ± 30 BP, δC-13 −28,21 ‰ / −28,34 ‰). Estimation portée au document : 16 200 000 à 16 325 000 USD. Références internes citées : ARTWORK 45876 2210102 et LABORATORY REF 20124578986 — non retrouvées dans les serveurs internationaux de référence."
        : "International art expertise certificate issued in New York on 15 September 2025 by TONY YEH S., presented as an expert in African and Pre-Columbian art with the Neue Galerie. Designation: \"A Royal Throne Ensemble\", 08 pieces, property of Mr JESSUA CHRISTIAN MAXIME JEAN ALBERT. The report describes multifractal analyses and a metallographic examination concluding on a Bibinga hardwood, degradation of the outer layer and a dating between ±1882 and ±1886 (conventional age 2,430 ± 30 BP / 2,515 ± 30 BP, δC-13 −28.21 ‰ / −28.34 ‰). Valuation stated in the document: USD 16,200,000 to 16,325,000. Internal references cited: ARTWORK 45876 2210102 and LABORATORY REF 20124578986 — not found in the reference international servers.",
    },
    {
      src: JESSUA_ASSETS.ficheTechnique,
      title: isFr
        ? "Fiche technique — Collection MoMAA (Grassfields), Réf. KEA/CMR/0625/2025"
        : "Technical sheet — MoMAA Collection (Grassfields), Ref. KEA/CMR/0625/2025",
      body: isFr
        ? "Fiche bilingue datée du 25 juin 2025, établie au nom de M. Jessua Christian Maxime Jean Albert. Elle décrit un ensemble de 12 sculptures en bois taillées à la main, originaires des Grassfields (Ouest Cameroun) et datées du XIXe siècle (150 à 200 ans et plus) : bois tropical iroko/cola, sculpture à l'herminette et au ciseau, patine ancienne. L'iconographie relève des figures royales, de l'initiée et des matriarches/prêtresses, avec la sous-collection Gbêlâp « Tamtoueboum » (2 trônes Ngouefon, 2 statues Ntoumfon, 2 défenses tribales Ngahvah). L'authenticité y est présentée comme validée par MoMAA, le Kunsthaus Zürich et l'ICOM, pour une évaluation de 14 600 000 à 26 140 000 USD. La note légale de la fiche elle-même recommande un enregistrement auprès de l'ICC et de l'ICOM, qui n'a pas été effectué."
        : "Bilingual sheet dated 25 June 2025, drawn up in the name of Mr. Jessua Christian Maxime Jean Albert. It describes a set of 12 hand-carved wooden sculptures from the Grassfields (West Cameroon) dated to the 19th century (150 to 200+ years): iroko/cola tropical hardwood, adze and chisel carving, aged patina. The iconography covers royal figures, a young initiate and matriarchs/priestesses, with the Gbêlâp \"Tamtoueboum\" sub-collection (2 Ngouefon thrones, 2 Ntoumfon statues, 2 Ngahvah tribal tusks). Authenticity is presented as validated by MoMAA, Kunsthaus Zürich and ICOM, for a valuation of USD 14,600,000 to 26,140,000. The sheet's own legal note recommends registration with the ICC and ICOM, which has not been carried out.",
    },
    {
      src: JESSUA_ASSETS.catalogue,
      title: isFr
        ? "Catalogue photographique des objets et relevé dimensionnel"
        : "Photographic catalogue of the objects and dimensional record",
      body: isFr
        ? "Recueil de six planches photographiques accompagnées des dimensions relevées : deux défenses ornementales incurvées et perlées de 2,25 m, une statue à cou annelé de 1,90 m, une figure de maternité portant un enfant de 1,90 m, ainsi que deux trônes-plateformes perlés d'environ 2 m intégrant des figures secondaires. Ce relevé sert de référence de comparaison lors de tout contrôle physique de la collection."
        : "Set of six photographic plates with recorded dimensions: two curved, beaded ornamental tusks of 2.25 m, a ringed-neck statue of 1.90 m, a maternity figure carrying a child of 1.90 m, and two beaded platform thrones of about 2 m incorporating secondary figures. This record serves as a comparison reference for any physical inspection of the collection.",
    },
  ];

  return (
    <div className="mt-12">
      <article className="border border-foreground">
        <div className="px-6 py-4 border-b border-foreground bg-foreground text-background flex flex-wrap gap-2 items-center justify-between">
          <p className="eyebrow !text-background">
            ✓ {isFr ? "Dossier retrouvé — enregistrement international manquant" : "File found — international registration missing"}
          </p>
          <span className="font-mono text-xs">C0059/MN/MINCULT/24</span>
        </div>

        <div className="p-6 space-y-6">
          <div className="border-l-2 border-accent bg-muted p-4">
            <p className="eyebrow">{isFr ? "Avis de réserve important" : "Important notice of reservation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Après examen du dossier présenté au nom de Monsieur JESSUA CHRISTIAN MAXIME JEAN ALBERT, portant sur une collection d'objets d'art d'origine KOURAM (Noun, Ouest Cameroun), nous constatons que les pièces produites — certificat d'authenticité, titres de propriété, acte de vente coutumier, avis d'expertise et fiche technique — ne font l'objet d'aucun enregistrement dans les serveurs internationaux de référence (bases ICOM-UNESCO et registre international des biens culturels). Aucun numéro d'enregistrement international n'est porté sur les titres délivrés ; les références d'expertise citées (rapport n° 03031452, ARTWORK 45876 2210102, LABORATORY REF 20124578986, fiche KEA/CMR/0625/2025) ne renvoient à aucune fiche consultable en ligne. En l'état, ces documents ne peuvent fonder ni une opération d'exportation ni une transaction sur des biens culturels."
                : "After examination of the file submitted on behalf of Mr. JESSUA CHRISTIAN MAXIME JEAN ALBERT, concerning a collection of art objects originating from KOURAM (Noun, West Cameroon), we note that the documents produced — certificate of authenticity, property titles, customary deed of sale, expert opinion and technical sheet — are not recorded in the reference international servers (ICOM-UNESCO databases and the international register of cultural property). No international registration number appears on the titles issued; the appraisal references cited (report No. 03031452, ARTWORK 45876 2210102, LABORATORY REF 20124578986, sheet KEA/CMR/0625/2025) do not correspond to any record that can be consulted online. As it stands, these documents cannot support any export operation or transaction involving cultural property."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="eyebrow">{isFr ? "Détenteur déclaré" : "Declared holder"}</p>
              <p className="mt-1 text-sm">
                {isFr
                  ? "Monsieur JESSUA CHRISTIAN MAXIME JEAN ALBERT — nationalité française, résidant à Paris (France)."
                  : "Mr. JESSUA CHRISTIAN MAXIME JEAN ALBERT — French nationality, resident in Paris (France)."}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Cédant" : "Transferor"}</p>
              <p className="mt-1 text-sm">
                {isFr
                  ? "Chefferie de 1er degré de Kouram — chef supérieur EL HADJ MOUSTAPHA ; titre ministériel contresigné par Sa Majesté Ibrahim Njoya, Chef du village Kouram."
                  : "First-degree Chiefdom of Kouram — paramount chief EL HADJ MOUSTAPHA; ministerial title countersigned by His Majesty Ibrahim Njoya, Chief of Kouram village."}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Collection" : "Collection"}</p>
              <p className="mt-1 text-sm">
                {isFr
                  ? "Collection patrimoniale de Kouram / Noun — 02 chaises royales, 02 statues, 02 défenses ornementales et 02 repose-pieds (titre ministériel) ; 06 objets en bois — couple guerrier, couple maternité, couple fétiche (titre DG et certificat d'authenticité) ; sculptée vers 1835."
                  : "Kouram / Noun heritage collection — 02 royal chairs, 02 statues, 02 ornamental tusks and 02 footrests (ministerial title); 06 wooden objects — warrior couple, maternity couple, fetish couple (DG title and certificate of authenticity); carved around 1835."}
              </p>
            </div>
            <div>
              <p className="eyebrow">{isFr ? "Origine" : "Origin"}</p>
              <p className="mt-1 text-sm">
                {isFr
                  ? "Village Kouram, département du Noun, Région de l'Ouest, Cameroun (aire culturelle des Grassfields)."
                  : "Kouram village, Noun division, West Region, Cameroon (Grassfields cultural area)."}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Statut de vérification" : "Verification status"}</p>
            <ul className="mt-2 text-sm leading-relaxed list-disc pl-5 space-y-1">
              <li>{isFr ? "Certificat d'authenticité Réf. C0059/MN/MINCULT/24 — présent au dossier." : "Certificate of authenticity Ref. C0059/MN/MINCULT/24 — present in the file."}</li>
              <li>{isFr ? "Titres de propriété n° 8U76/MINAC/DG/F.33/24 et arrêté n° 5086/A/MINAC/DAG/F.32/MINPN — présents au dossier." : "Property titles No. 8U76/MINAC/DG/F.33/24 and Order No. 5086/A/MINAC/DAG/F.32/MINPN — present in the file."}</li>
              <li>{isFr ? "Acte de vente coutumier de la chefferie de Kouram — présent au dossier." : "Customary deed of sale of the Kouram chiefdom — present in the file."}</li>
              <li>{isFr ? "Avis d'expertise n° 03031452, fiche technique KEA/CMR/0625/2025 et catalogue photographique — présents au dossier." : "Expert opinion No. 03031452, technical sheet KEA/CMR/0625/2025 and photographic catalogue — present in the file."}</li>
              <li className="text-accent">{isFr ? "Enregistrement dans les serveurs internationaux (bases ICOM-UNESCO / registre international) — absent." : "Registration in the international servers (ICOM-UNESCO databases / international register) — missing."}</li>
              <li className="text-accent">{isFr ? "Numéro d'enregistrement du titre de propriété ministériel — champ non renseigné." : "Registration number of the ministerial property title — field left blank."}</li>
              <li className="text-accent">{isFr ? "Certificat de libre circulation internationale — non délivré à ce jour." : "International free-circulation certificate — not issued to date."}</li>
              <li className="text-accent">{isFr ? "Discordance relevée entre le nombre d'objets (06 puis 08 pièces) et entre les dates de l'acte de vente (10 mars 2024 / 10 mai 2026)." : "Discrepancy noted between the number of objects (06 then 08 pieces) and between the dates of the deed of sale (10 March 2024 / 10 May 2026)."}</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="eyebrow">{isFr ? "Recommandation" : "Recommendation"}</p>
            <p className="mt-2 text-sm leading-relaxed">
              {isFr
                ? "Le détenteur est invité à faire enregistrer la collection et l'ensemble de ses références auprès du Comité national ICOM UNESCO Cameroun, en vue de leur inscription dans les serveurs internationaux — préalable indispensable à toute exportation ou transaction, conformément à la Convention de l'UNESCO de 1970. Tout acquéreur ou intermédiaire sollicité sur la base des présents documents est invité à surseoir jusqu'à régularisation complète du dossier."
                : "The holder is invited to have the collection and all its references registered with the ICOM UNESCO Cameroon National Committee, with a view to their inscription in the international servers — an indispensable prerequisite for any export or transaction, in accordance with the 1970 UNESCO Convention. Any buyer or intermediary approached on the basis of these documents is advised to hold off until the file is fully regularised."}
            </p>
          </div>
        </div>

        <div className="border-t border-foreground">
          <p className="px-4 sm:px-6 py-3 eyebrow bg-muted">
            {isFr ? "Constat visuel de la collection" : "Visual record of the collection"}
          </p>
          <div className="border-t border-border">
            <p className="px-4 sm:px-6 py-3 text-xs text-muted-foreground leading-relaxed bg-muted">
              {isFr
                ? "Vue d'ensemble de la collection photographiée devant une habitation en terre crue de la localité de Kouram : deux grandes défenses ornementales incurvées (env. 2,25 m) à âme sculptée et gaines perlées polychromes, six statues debout à coiffes à protubérances, colliers étagés et yeux exorbités, deux trônes-tabourets à plateau perlé de motifs losangés bleus et blancs portés par des figures cariatides, ainsi que deux repose-pieds perlés à frise de figures animales. Patine d'usage, dépôts terreux et perlage partiellement lacunaire compatibles avec une conservation en chefferie."
                : "Overall view of the collection photographed in front of an adobe dwelling in the locality of Kouram: two large curved ornamental tusks (approx. 2.25 m) with carved cores and polychrome beaded sheaths, six standing statues with knobbed headdresses, tiered collars and bulging eyes, two stool-thrones with beaded tops in blue and white lozenge motifs borne by caryatid figures, and two beaded footrests with a frieze of animal figures. Use patina, earthy deposits and partly missing beadwork consistent with conservation in a chiefdom."}
            </p>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img
                src={JESSUA_ASSETS.collection}
                alt={isFr ? "Collection d'objets d'art du village Kouram — défenses, statues, trônes et repose-pieds" : "Kouram village art collection — tusks, statues, thrones and footrests"}
                className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {docs.map((d) => (
          <div key={d.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{d.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{d.body}</p>
            </div>
            <div className="bg-muted p-3 sm:p-6 flex justify-center">
              <img src={d.src} alt={d.title} className="block w-full max-w-2xl h-auto border border-border shadow-lg bg-white" loading="lazy" />
            </div>
          </div>
        ))}

        {pdfs.map((d) => (
          <div key={d.src} className="border-t border-foreground">
            <div className="px-4 sm:px-6 py-3 bg-muted">
              <p className="eyebrow">{d.title}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{d.body}</p>
            </div>
            <PdfViewer src={d.src} title={d.title} lang={lang} />
          </div>
        ))}
      </article>
    </div>
  );
}
