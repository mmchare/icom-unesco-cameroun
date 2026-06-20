import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, pickLang } from "@/lib/i18n";

const museumsQuery = queryOptions({
  queryKey: ["museums"],
  queryFn: async () => {
    const { data } = await supabase.from("museums").select("*").order("name");
    return data ?? [];
  },
});

export const Route = createFileRoute("/musees")({
  loader: ({ context }) => context.queryClient.ensureQueryData(museumsQuery),
  head: () => ({
    meta: [
      { title: "Musées du Cameroun — Annuaire officiel ICOM UNESCO" },
      { name: "description", content: "Découvrez l'annuaire officiel des musées du Cameroun répertoriés par l'ICOM et l'UNESCO : Yaoundé, Douala, Foumban, La Blackitude et autres institutions muséales camerounaises." },
      { name: "keywords", content: "musées Cameroun, musée Yaoundé, musée Douala, musée Foumban, La Blackitude, ICOM Cameroun, UNESCO Cameroun, patrimoine camerounais" },
      { property: "og:title", content: "Musées du Cameroun — Annuaire ICOM UNESCO" },
      { property: "og:description", content: "Annuaire institutionnel des musées camerounais répertoriés par l'ICOM et l'UNESCO." },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/musees" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/musees" }],
  }),
  component: Page,
});

function Page() {
  const { t, lang } = useI18n();
  const { data: museums } = useSuspenseQuery(museumsQuery);

  return (
    <div className="container-museum py-16">
      <p className="eyebrow rule-accent">{t("nav.museums")}</p>
      <h1 className="mt-4 text-4xl md:text-6xl max-w-3xl">{t("museums.title")}</h1>
      <p className="mt-6 max-w-2xl text-muted-foreground">{t("museums.sub")}</p>

      <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-10">
        {museums.map((m) => (
          <Link key={m.id} to="/musees/$slug" params={{ slug: m.slug }} className="group">
            <div className="aspect-[4/3] bg-muted overflow-hidden">
              <img src={m.cover_image_url ?? ""} alt={m.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
            </div>
            <p className="eyebrow mt-4">{m.city} · {m.region}</p>
            <h2 className="mt-1 text-xl group-hover:text-accent transition-colors">{m.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{pickLang(m, "description", lang)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}