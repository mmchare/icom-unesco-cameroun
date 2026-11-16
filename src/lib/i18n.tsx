import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "fr" | "en";

type Dict = Record<string, { fr: string; en: string }>;

const dict: Dict = {
  "nav.museums": { fr: "Musées", en: "Museums" },
  "nav.artworks": { fr: "Œuvres", en: "Artworks" },
  "nav.news": { fr: "Actualités", en: "News" },
  "nav.verify": { fr: "Vérification", en: "Verification" },
  "nav.about": { fr: "À propos", en: "About" },
  "about.eyebrow": { fr: "Institution", en: "Institution" },
  "about.title": { fr: "À propos de la plateforme", en: "About the platform" },
  "about.sub": {
    fr: "ICOM UNESCO Cameroun fédère les institutions muséales, les chercheurs et les autorités culturelles autour d'un même objectif : préserver, valoriser et tracer le patrimoine culturel camerounais.",
    en: "ICOM UNESCO Cameroon unites museum institutions, researchers and cultural authorities around a single goal: preserving, promoting and tracing Cameroon's cultural heritage.",
  },
  "about.mission.title": { fr: "Mission", en: "Mission" },
  "about.mission.body": {
    fr: "Offrir un portail unifié de référence pour les collections muséales du Cameroun et garantir la traçabilité documentaire des œuvres conservées ou en circulation.",
    en: "Provide a unified reference portal for Cameroon's museum collections and guarantee documentary traceability for works held or in circulation.",
  },
  "about.team.title": { fr: "Promoteurs du projet", en: "Project promoters" },
  "about.team.placeholder": {
    fr: "Les portraits et biographies des promoteurs seront publiés prochainement.",
    en: "Portraits and biographies of the promoters will be published soon.",
  },
  "site.title": { fr: "ICOM UNESCO Cameroun", en: "ICOM UNESCO Cameroon" },
  "site.tagline": {
    fr: "Patrimoine — Musées — Traçabilité",
    en: "Heritage — Museums — Traceability",
  },
  "home.eyebrow": { fr: "Plateforme institutionnelle", en: "Institutional platform" },
  "home.hero.title": {
    fr: "Le patrimoine culturel camerounais, préservé et vérifié.",
    en: "Cameroon's cultural heritage, preserved and verified.",
  },
  "home.hero.sub": {
    fr: "Un portail unifié pour explorer les musées du Cameroun, consulter les collections, et authentifier les documents officiels rattachés aux œuvres.",
    en: "A unified portal to explore Cameroon's museums, browse the collections, and authenticate official documents tied to the works.",
  },
  "home.cta.explore": { fr: "Explorer les musées", en: "Explore museums" },
  "home.cta.verify": { fr: "Vérifier un document", en: "Verify a document" },
  "home.section.museums": { fr: "Musées partenaires", en: "Partner museums" },
  "home.section.artworks": { fr: "Œuvres remarquables", en: "Featured artworks" },
  "home.section.news": { fr: "Actualités", en: "News" },
  "home.viewAll": { fr: "Tout voir", en: "View all" },
  "museums.title": { fr: "Annuaire des musées", en: "Museum directory" },
  "museums.sub": {
    fr: "Institutions muséales et lieux de mémoire répertoriés sur le territoire camerounais.",
    en: "Museum institutions and memorial sites listed across Cameroon.",
  },
  "artworks.title": { fr: "Galerie des œuvres", en: "Artwork gallery" },
  "artworks.sub": {
    fr: "Catalogue numérique des œuvres conservées dans les institutions partenaires.",
    en: "Digital catalogue of works held in partner institutions.",
  },
  "news.title": { fr: "Actualités & communications", en: "News & announcements" },
  "news.sub": {
    fr: "Communications officielles de l'ICOM, de l'UNESCO et des institutions camerounaises.",
    en: "Official announcements from ICOM, UNESCO and Cameroonian institutions.",
  },
  "verify.eyebrow": { fr: "Espace sécurisé", en: "Secure area" },
  "verify.title": { fr: "Vérification documentaire", en: "Document verification" },
  "verify.sub": {
    fr: "Saisissez la référence d'un contrat, certificat ou acte pour authentifier le document associé à une œuvre.",
    en: "Enter the reference of a contract, certificate or deed to authenticate the document associated with a work.",
  },
  "verify.placeholder": { fr: "ex. ICOM-CM-2024-001", en: "e.g. ICOM-CM-2024-001" },
  "verify.submit": { fr: "Vérifier", en: "Verify" },
  "verify.searching": { fr: "Recherche en cours…", en: "Searching…" },
  "verify.notFound": {
    fr: "Aucun document ne correspond à cette référence.",
    en: "No document matches this reference.",
  },
  "verify.tooMany": {
    fr: "Trop de tentatives. Patientez quelques instants.",
    en: "Too many attempts. Please wait a moment.",
  },
  "verify.success": { fr: "Document authentifié", en: "Document authenticated" },
  "verify.openDoc": { fr: "Consulter le document (lien temporaire 5 min)", en: "Open document (5-min temporary link)" },
  "verify.noFile": { fr: "Fichier non disponible en consultation publique.", en: "File not available for public consultation." },
  "verify.type.contract": { fr: "Contrat", en: "Contract" },
  "verify.type.certificate": { fr: "Certificat d'authenticité", en: "Certificate of authenticity" },
  "verify.type.deed": { fr: "Acte de cession", en: "Deed of transfer" },
  "verify.type.provenance": { fr: "Acte de provenance", en: "Provenance record" },
  "verify.type.collector_card": { fr: "Carte de collectionneur", en: "Collector card" },
  "verify.field.reference": { fr: "Référence", en: "Reference" },
  "verify.field.type": { fr: "Type de document", en: "Document type" },
  "verify.field.issued": { fr: "Date d'émission", en: "Issue date" },
  "verify.field.issuer": { fr: "Émetteur", en: "Issuer" },
  "verify.field.artwork": { fr: "Œuvre associée", en: "Associated artwork" },
  "verify.field.museum": { fr: "Musée de résidence", en: "Holding museum" },
  "verify.field.description": { fr: "Notice", en: "Notice" },
  "verify.field.viewer": { fr: "Aperçu du document", en: "Document preview" },
  "verify.demo": {
    fr: "Références de démonstration : ICOM-CM-2024-001 · UNESCO-CERT-7842",
    en: "Demo references: ICOM-CM-2024-001 · UNESCO-CERT-7842",
  },
  "footer.about": {
    fr: "Plateforme institutionnelle dédiée à la valorisation et à la traçabilité du patrimoine culturel camerounais.",
    en: "Institutional platform dedicated to promoting and tracing Cameroon's cultural heritage.",
  },
  "common.back": { fr: "← Retour", en: "← Back" },
  "common.museum": { fr: "Musée", en: "Museum" },
  "common.artist": { fr: "Artiste", en: "Artist" },
  "common.period": { fr: "Période", en: "Period" },
  "common.material": { fr: "Matériau", en: "Material" },
  "common.inventory": { fr: "Inventaire", en: "Inventory" },
  "common.founded": { fr: "Fondé en", en: "Founded in" },
  "common.address": { fr: "Adresse", en: "Address" },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: keyof typeof dict | string) => string;
}

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");
  useEffect(() => {
    const stored = typeof window !== "undefined" ? (localStorage.getItem("lang") as Lang | null) : null;
    if (stored === "fr" || stored === "en") setLangState(stored);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("lang", l);
  };
  const t = (k: string) => (dict[k] ? dict[k][lang] : k);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n must be inside I18nProvider");
  return c;
}

export function pickLang<T extends Record<string, unknown>>(
  row: T,
  base: string,
  lang: Lang,
): string {
  const key = `${base}_${lang}` as keyof T;
  const fallback = `${base}_fr` as keyof T;
  return ((row[key] as string) || (row[fallback] as string) || "") as string;
}