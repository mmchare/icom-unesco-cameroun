import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — ICOM Cameroun, comité national UNESCO" },
      {
        name: "description",
        content:
          "Mission, gouvernance et équipe du comité national ICOM UNESCO Cameroun, présidé par Christian Nana Tchuisseu, conservateur du Musée La Blackitude à Yaoundé.",
      },
      { name: "keywords", content: "ICOM Cameroun, comité national ICOM, Christian Nana Tchuisseu, La Blackitude, UNESCO Cameroun, gouvernance musées Cameroun, Blue Shield Cameroun" },
      { property: "og:title", content: "À propos — ICOM UNESCO Cameroun" },
      {
        property: "og:description",
        content: "Mission institutionnelle et promoteurs du comité national ICOM Cameroun.",
      },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/a-propos" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/a-propos" }],
  }),
  component: Page,
});

type Member = {
  name: string;
  role: string;
  bio?: string;
  email?: string;
  photo?: string;
};

const leadership: Member = {
  name: "Christian Nana Tchuisseu",
  role: "Président — ICOM Cameroun",
  bio:
    "Président du comité national d'ICOM Cameroun, directeur et conservateur du Musée La Blackitude à Yaoundé, et président de Blue Shield Cameroun. Expert reconnu dans les domaines du patrimoine, de la muséologie et de l'art contemporain, il cumule plus de 23 ans d'expérience au service de la valorisation des collections camerounaises et africaines, et représente l'ICOM dans plusieurs instances internationales (CIMAM, réseau régional Afrique).",
  email: "christian.nana.tchuisseu@icom-unesco-cameroun.org",
  photo:
    "https://static.wixstatic.com/media/76db71_cd3487013a4246f0aa50c2bb73626c6e~mv2.png/v1/fill/w_420,h_409,al_c,lg_1,q_85,enc_avif,quality_auto/Christian-300x300.png",
};

const team: Member[] = [
  {
    name: "Hilaire Mputu",
    role: "Directeur régional UNESCO — Afrique centrale",
    bio: "Représentant de l'UNESCO pour l'Afrique centrale, basé au Cameroun.",
    email: "hilaire.mputu@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_617a593b98fa4e1a9de01ded866d3e59~mv2.jpg/v1/fill/w_361,h_351,al_c,lg_1,q_80,enc_avif,quality_auto/1747935523929%20(1)_edited.jpg",
  },
  {
    name: "Appolinaire Kaji",
    role: "Secrétaire aux adhésions — Conservateur principal, Musée La Blackitude",
    bio: "Secrétariat des membres et conservation principale au Musée La Blackitude, Avenue Hamadou Ahidjo, Yaoundé.",
    email: "appolinairekaji@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_5c45e5f164cc40d194487290649d8e13~mv2.jpg/v1/fill/w_443,h_431,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/apolinaire.jpg",
  },
  {
    name: "Maître Tchamo Pierre",
    role: "Conseil juridique — Droit des affaires",
    bio: "Avocat-conseil pour les contrats internationaux, le droit des sociétés, le contentieux et la régularisation documentaire des collections patrimoniales.",
    email: "maitre-tchamo@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_4a81717f9d494f96852408dc9f667f7d~mv2.jpg/v1/fill/w_281,h_274,al_c,lg_1,q_80,enc_avif,quality_auto/avocat_edited.jpg",
  },
  {
    name: "Achaleke Taku Charles",
    role: "Responsable inscription & documentation — Conseiller technique",
    bio: "Pilote l'inscription des biens culturels et la documentation patrimoniale. Rue 1794, Bastos — Yaoundé.",
    email: "achaleketc@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_78d28bfde28143669250effd924c9609~mv2.jpg/v1/fill/w_262,h_255,al_c,lg_1,q_80,enc_avif,quality_auto/achaleck.jpg",
  },
  {
    name: "Minko George",
    role: "Trésorier",
    bio: "Gestion financière du comité national. BP 799 Yaoundé.",
    email: "minko@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_7cf079f569ef41fdbd75278cdf16b8ed~mv2.jpg/v1/fill/w_272,h_264,al_c,lg_1,q_80,enc_avif,quality_auto/tresort%20essomba.jpg",
  },
  {
    name: "Raymond Asombang",
    role: "Directeur du Musée National du Cameroun",
    bio: "Archéologue et muséologue, à la tête du Musée National du Cameroun à Yaoundé.",
    photo:
      "https://static.wixstatic.com/media/76db71_18d16b2415374e668b8538006318c131~mv2.jpg/v1/fill/w_314,h_305,al_c,lg_1,q_80,enc_avif,quality_auto/directeur%20musee%20national.jpg",
  },
  {
    name: "Audrey Azoulay",
    role: "Directrice générale de l'UNESCO",
    bio: "Partenaire institutionnel — Directrice générale de l'UNESCO.",
    email: "audrey-azoulay@icom-unesco-cameroun.org",
    photo:
      "https://static.wixstatic.com/media/76db71_51b0cbbb541e4ccd8c39dfd3a865f6e5~mv2.jpg/v1/fill/w_443,h_431,al_c,lg_1,q_80,enc_avif,quality_auto/TW_AAzoulay_Reelection_edited.jpg",
  },
];

function Page() {
  const { t } = useI18n();

  return (
    <div className="container-museum py-16">
      <p className="eyebrow rule-accent">{t("about.eyebrow")}</p>
      <h1 className="mt-4 text-4xl md:text-6xl max-w-3xl">{t("about.title")}</h1>
      <p className="mt-6 max-w-2xl text-muted-foreground text-lg leading-relaxed">
        {t("about.sub")}
      </p>

      <section className="mt-20 grid lg:grid-cols-12 gap-12 border-t border-foreground pt-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">01</p>
          <h2 className="mt-2 text-2xl">{t("about.mission.title")}</h2>
        </div>
        <div className="lg:col-span-8 space-y-4 text-foreground/90 leading-relaxed">
          <p>{t("about.mission.body")}</p>
          <p>
            ICOM UNESCO Cameroun est le comité national du Conseil international
            des musées (ICOM) pour le Cameroun. Il fédère professionnels,
            institutions et partenaires engagés dans la préservation, la
            documentation et la transmission du patrimoine culturel matériel et
            immatériel du pays, en lien avec l'UNESCO et le réseau africain
            d'ICOM.
          </p>
        </div>
      </section>

      <section className="mt-20 border-t border-foreground pt-12">
        <p className="eyebrow">02</p>
        <h2 className="mt-2 text-2xl">Présidence</h2>

        <div className="mt-10 grid lg:grid-cols-12 gap-10 items-start">
          <figure className="lg:col-span-4">
            <div className="aspect-[3/4] bg-muted border border-border overflow-hidden">
              <img
                src={leadership.photo}
                alt={`Portrait de ${leadership.name}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <figcaption className="mt-3">
              <p className="eyebrow">Président</p>
              <p className="mt-1 font-medium">{leadership.name}</p>
              <p className="text-sm text-muted-foreground">{leadership.role}</p>
            </figcaption>
          </figure>
          <div className="lg:col-span-8 space-y-4 text-foreground/90 leading-relaxed">
            <p>{leadership.bio}</p>
            {leadership.email && (
              <p className="text-sm font-mono">
                <a
                  href={`mailto:${leadership.email}`}
                  className="underline underline-offset-4 hover:no-underline"
                >
                  {leadership.email}
                </a>
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mt-20 border-t border-foreground pt-12">
        <p className="eyebrow">03</p>
        <h2 className="mt-2 text-2xl">{t("about.team.title")}</h2>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {team.map((m) => (
            <figure key={m.name} className="group">
              <div className="aspect-[3/4] bg-muted border border-border overflow-hidden">
                {m.photo ? (
                  <img
                    src={m.photo}
                    alt={`Portrait de ${m.name}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                      Portrait
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-4">
                <p className="eyebrow">Cadre</p>
                <p className="mt-1 font-medium leading-tight">{m.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{m.role}</p>
                {m.bio && (
                  <p className="text-sm text-foreground/80 mt-3 leading-relaxed">
                    {m.bio}
                  </p>
                )}
                {m.email && (
                  <p className="text-xs font-mono mt-3 break-all">
                    <a
                      href={`mailto:${m.email}`}
                      className="underline underline-offset-4 hover:no-underline"
                    >
                      {m.email}
                    </a>
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}