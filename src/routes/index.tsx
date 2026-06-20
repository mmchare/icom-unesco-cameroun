import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, pickLang } from "@/lib/i18n";

const homeQuery = queryOptions({
  queryKey: ["home"],
  queryFn: async () => {
    const [museums, artworks, news] = await Promise.all([
      supabase.from("museums").select("*").order("name").limit(3),
      supabase.from("artworks").select("*, museums(name, slug)").order("created_at", { ascending: false }).limit(4),
      supabase.from("news").select("*").order("published_at", { ascending: false }).limit(3),
    ]);
    return {
      museums: museums.data ?? [],
      artworks: artworks.data ?? [],
      news: news.data ?? [],
    };
  },
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  head: () => ({
    meta: [
      { title: "ICOM UNESCO Cameroun — Musées, patrimoine & vérification des œuvres d'art" },
      { name: "description", content: "Portail officiel de l'ICOM UNESCO Cameroun : annuaire des musées camerounais, catalogue des œuvres d'art et service de vérification documentaire (contrats, certificats, actes de provenance)." },
      { name: "keywords", content: "ICOM UNESCO Cameroun, ICOM Cameroun, musées du Cameroun, patrimoine camerounais, art africain Cameroun, vérification œuvres d'art, authentification certificat, musée Yaoundé, musée Douala" },
      { property: "og:title", content: "ICOM UNESCO Cameroun — Musées & patrimoine" },
      { property: "og:description", content: "Explorez les musées du Cameroun, le catalogue des œuvres et authentifiez les documents officiels rattachés au patrimoine." },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/" }],
  }),
  component: Home,
});

function Home() {
  const { t, lang } = useI18n();
  const { data } = useSuspenseQuery(homeQuery);

  return (
    <div>
      {/* HERO */}
      <section className="border-b border-border">
        <div className="container-museum py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow rule-accent">{t("home.eyebrow")}</p>
            <h1 className="mt-6 text-4xl md:text-6xl lg:text-7xl leading-[1.05]">
              {t("home.hero.title")}
            </h1>
            <p className="mt-8 max-w-xl text-lg text-muted-foreground leading-relaxed">
              {t("home.hero.sub")}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/musees"
                className="px-6 py-3 bg-foreground text-background text-sm uppercase tracking-wider hover:bg-accent transition-colors"
              >
                {t("home.cta.explore")}
              </Link>
              <Link
                to="/verification"
                className="px-6 py-3 border border-foreground text-foreground text-sm uppercase tracking-wider hover:bg-foreground hover:text-background transition-colors"
              >
                {t("home.cta.verify")}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] bg-muted overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=1200&q=80"
                alt="Patrimoine camerounais"
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
              />
            </div>
            <p className="eyebrow mt-3">Yaoundé · 2026</p>
          </div>
        </div>
      </section>

      {/* MUSEUMS */}
      <Section title={t("home.section.museums")} to="/musees" cta={t("home.viewAll")}>
        <div className="grid md:grid-cols-3 gap-8">
          {data.museums.map((m) => (
            <Link key={m.id} to="/musees/$slug" params={{ slug: m.slug }} className="group">
              <div className="aspect-[4/3] bg-muted overflow-hidden">
                <img src={m.cover_image_url ?? ""} alt={m.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              </div>
              <p className="eyebrow mt-4">{m.city}</p>
              <h3 className="mt-1 text-xl group-hover:text-accent transition-colors">{m.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{pickLang(m, "description", lang)}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* ARTWORKS */}
      <Section title={t("home.section.artworks")} to="/oeuvres" cta={t("home.viewAll")}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {data.artworks.map((a) => (
            <Link key={a.id} to="/oeuvres/$slug" params={{ slug: a.slug }} className="group">
              <div className="aspect-[3/4] bg-muted overflow-hidden">
                <img src={a.image_url ?? ""} alt={a.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
              </div>
              <p className="eyebrow mt-3">{a.period}</p>
              <h3 className="mt-1 text-base font-display group-hover:text-accent transition-colors">{a.title}</h3>
            </Link>
          ))}
        </div>
      </Section>

      {/* NEWS */}
      <Section title={t("home.section.news")} to="/actualites" cta={t("home.viewAll")}>
        <div className="grid md:grid-cols-3 gap-8">
          {data.news.map((n) => (
            <article key={n.id} className="border-t border-foreground pt-6">
              <p className="eyebrow">{n.source} · {new Date(n.published_at).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}</p>
              <h3 className="mt-3 text-xl">{pickLang(n, "title", lang)}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{pickLang(n, "excerpt", lang)}</p>
            </article>
          ))}
        </div>
      </Section>

      {/* VERIFY CTA */}
      <section className="border-y border-border bg-foreground text-background mt-24">
        <div className="container-museum py-20 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="eyebrow !text-background/60 rule-accent">{t("verify.eyebrow")}</p>
            <h2 className="mt-4 text-3xl md:text-5xl">{t("verify.title")}</h2>
            <p className="mt-4 text-background/70 max-w-xl">{t("verify.sub")}</p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link
              to="/verification"
              className="inline-block px-6 py-3 bg-accent text-accent-foreground uppercase tracking-wider text-sm hover:bg-background hover:text-foreground transition-colors"
            >
              {t("home.cta.verify")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({ title, to, cta, children }: { title: string; to: "/musees" | "/oeuvres" | "/actualites"; cta: string; children: React.ReactNode }) {
  return (
    <section className="container-museum py-20">
      <div className="flex items-end justify-between border-b border-foreground pb-4 mb-10">
        <h2 className="text-2xl md:text-3xl">{title}</h2>
        <Link to={to} className="eyebrow hover:text-accent">{cta} →</Link>
      </div>
      {children}
    </section>
  );
}
