import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

const artworksQuery = queryOptions({
  queryKey: ["artworks"],
  queryFn: async () => {
    const { data } = await supabase
      .from("artworks")
      .select("*, museums(name, slug)")
      .order("title");
    return data ?? [];
  },
});

export const Route = createFileRoute("/oeuvres")({
  loader: ({ context }) => context.queryClient.ensureQueryData(artworksQuery),
  head: () => ({
    meta: [
      { title: "Œuvres d'art camerounaises — Catalogue ICOM UNESCO Cameroun" },
      { name: "description", content: "Catalogue numérique des œuvres d'art conservées dans les musées camerounais partenaires de l'ICOM UNESCO : sculptures, masques, textiles, peintures et art contemporain africain." },
      { name: "keywords", content: "œuvres d'art Cameroun, art africain, masques camerounais, sculptures bamoun, catalogue musée, art contemporain Cameroun, patrimoine camerounais" },
      { property: "og:title", content: "Œuvres d'art — Catalogue ICOM UNESCO Cameroun" },
      { property: "og:description", content: "Galerie numérique des œuvres d'art du patrimoine camerounais." },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/oeuvres" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/oeuvres" }],
  }),
  component: Page,
});

function Page() {
  const { t } = useI18n();
  const { data: artworks } = useSuspenseQuery(artworksQuery);
  const [museumFilter, setMuseumFilter] = useState<string>("all");

  const museums = useMemo(() => {
    const set = new Map<string, string>();
    artworks.forEach((a) => {
      if (a.museums) set.set(a.museums.slug, a.museums.name);
    });
    return Array.from(set, ([slug, name]) => ({ slug, name }));
  }, [artworks]);

  const filtered = museumFilter === "all"
    ? artworks
    : artworks.filter((a) => a.museums?.slug === museumFilter);

  return (
    <div className="container-museum py-16">
      <p className="eyebrow rule-accent">{t("nav.artworks")}</p>
      <h1 className="mt-4 text-4xl md:text-6xl max-w-3xl">{t("artworks.title")}</h1>
      <p className="mt-6 max-w-2xl text-muted-foreground">{t("artworks.sub")}</p>

      <div className="mt-12 flex flex-wrap gap-2 border-b border-border pb-6">
        <FilterBtn active={museumFilter === "all"} onClick={() => setMuseumFilter("all")}>Tous</FilterBtn>
        {museums.map((m) => (
          <FilterBtn key={m.slug} active={museumFilter === m.slug} onClick={() => setMuseumFilter(m.slug)}>
            {m.name}
          </FilterBtn>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {filtered.map((a) => (
          <Link key={a.id} to="/oeuvres/$slug" params={{ slug: a.slug }} className="group">
            <div className="aspect-[3/4] bg-muted overflow-hidden">
              <img src={a.image_url ?? ""} alt={a.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
            </div>
            <p className="eyebrow mt-3">{a.period}</p>
            <h3 className="mt-1 text-base font-display group-hover:text-accent transition-colors">{a.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{a.museums?.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

function FilterBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
        active ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
      }`}
    >
      {children}
    </button>
  );
}