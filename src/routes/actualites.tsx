import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, pickLang } from "@/lib/i18n";

const newsQuery = queryOptions({
  queryKey: ["news-all"],
  queryFn: async () => {
    const { data } = await supabase.from("news").select("*").order("published_at", { ascending: false });
    return data ?? [];
  },
});

export const Route = createFileRoute("/actualites")({
  loader: ({ context }) => context.queryClient.ensureQueryData(newsQuery),
  head: () => ({
    meta: [
      { title: "Actualités du patrimoine camerounais — ICOM UNESCO Cameroun" },
      { name: "description", content: "Communications officielles de l'ICOM, de l'UNESCO et des institutions muséales camerounaises : expositions, restitutions, événements, restauration et acquisitions." },
      { name: "keywords", content: "actualités musées Cameroun, ICOM Cameroun, restitution œuvres Cameroun, expositions Yaoundé Douala, patrimoine culturel africain" },
      { property: "og:title", content: "Actualités ICOM UNESCO Cameroun" },
      { property: "og:description", content: "Suivez les communications officielles sur le patrimoine culturel camerounais." },
      { property: "og:url", content: "https://icom-unesco-cameroun.lovable.app/actualites" },
    ],
    links: [{ rel: "canonical", href: "https://icom-unesco-cameroun.lovable.app/actualites" }],
  }),
  component: Page,
});

function Page() {
  const { t, lang } = useI18n();
  const { data: news } = useSuspenseQuery(newsQuery);

  return (
    <div className="container-museum py-16 max-w-4xl">
      <p className="eyebrow rule-accent">{t("nav.news")}</p>
      <h1 className="mt-4 text-4xl md:text-6xl">{t("news.title")}</h1>
      <p className="mt-6 text-muted-foreground">{t("news.sub")}</p>

      <div className="mt-16 space-y-12">
        {news.map((n) => (
          <article key={n.id} className="border-t border-foreground pt-8 grid md:grid-cols-12 gap-6">
            <div className="md:col-span-3">
              <p className="eyebrow">{n.source}</p>
              <p className="mt-1 text-sm text-muted-foreground font-mono">
                {new Date(n.published_at).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
            <div className="md:col-span-9">
              <h2 className="text-2xl md:text-3xl">{pickLang(n, "title", lang)}</h2>
              <p className="mt-4 text-lg text-foreground/80">{pickLang(n, "excerpt", lang)}</p>
              <p className="mt-4 leading-relaxed">{pickLang(n, "body", lang)}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}