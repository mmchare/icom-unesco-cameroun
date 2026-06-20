import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, pickLang } from "@/lib/i18n";

const museumQuery = (slug: string) =>
  queryOptions({
    queryKey: ["museum", slug],
    queryFn: async () => {
      const { data: museum } = await supabase.from("museums").select("*").eq("slug", slug).maybeSingle();
      if (!museum) return null;
      const { data: artworks } = await supabase.from("artworks").select("*").eq("museum_id", museum.id);
      return { museum, artworks: artworks ?? [] };
    },
  });

export const Route = createFileRoute("/musees/$slug")({
  loader: async ({ context, params }) => {
    const res = await context.queryClient.ensureQueryData(museumQuery(params.slug));
    if (!res) throw notFound();
    return res;
  },
  head: ({ loaderData, params }) => ({
    meta: [
      { title: `${loaderData?.museum.name ?? "Musée"} — ICOM UNESCO Cameroun` },
      { name: "description", content: (loaderData?.museum.description_fr ?? `${loaderData?.museum.name ?? "Musée"} — institution muséale camerounaise répertoriée par l'ICOM UNESCO Cameroun.`).slice(0, 300) },
      { name: "keywords", content: `${loaderData?.museum.name ?? ""}, musée ${loaderData?.museum.city ?? "Cameroun"}, musées Cameroun, ICOM UNESCO Cameroun, patrimoine camerounais` },
      { property: "og:title", content: loaderData?.museum.name ?? "" },
      { property: "og:description", content: (loaderData?.museum.description_fr ?? "").slice(0, 300) },
      { property: "og:type", content: "article" },
      { property: "og:url", content: `https://icom-unesco-cameroun.lovable.app/musees/${params.slug}` },
      ...(loaderData?.museum.cover_image_url
        ? [{ property: "og:image", content: loaderData.museum.cover_image_url }]
        : []),
    ],
    links: [{ rel: "canonical", href: `https://icom-unesco-cameroun.lovable.app/musees/${params.slug}` }],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Museum",
              name: loaderData.museum.name,
              description: loaderData.museum.description_fr ?? undefined,
              image: loaderData.museum.cover_image_url ?? undefined,
              url: `https://icom-unesco-cameroun.lovable.app/musees/${params.slug}`,
              address: {
                "@type": "PostalAddress",
                addressLocality: loaderData.museum.city,
                addressRegion: loaderData.museum.region,
                addressCountry: "CM",
              },
            }),
          },
        ]
      : [],
  }),
  component: Page,
  notFoundComponent: () => (
    <div className="container-museum py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-3xl">Musée introuvable</h1>
      <Link to="/musees" className="mt-6 inline-block text-accent">← Retour à l'annuaire</Link>
    </div>
  ),
  errorComponent: () => <div className="container-museum py-24">Erreur de chargement.</div>,
});

function Page() {
  const { t, lang } = useI18n();
  const { museum, artworks } = useSuspenseQuery(museumQuery(Route.useParams().slug)).data!;

  return (
    <article>
      <header className="border-b border-border">
        <div className="aspect-[21/9] bg-muted overflow-hidden">
          <img src={museum.cover_image_url ?? ""} alt={museum.name} className="w-full h-full object-cover" />
        </div>
        <div className="container-museum py-12">
          <Link to="/musees" className="eyebrow hover:text-accent">{t("common.back")}</Link>
          <p className="eyebrow rule-accent mt-6">{museum.city} · {museum.region}</p>
          <h1 className="mt-4 text-4xl md:text-6xl">{museum.name}</h1>
        </div>
      </header>

      <div className="container-museum py-16 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8 text-foreground/90 leading-relaxed">
          <p className="text-lg">{pickLang(museum, "description", lang)}</p>
          <div>
            <h2 className="text-2xl mb-4">Histoire</h2>
            <p>{pickLang(museum, "history", lang)}</p>
          </div>
        </div>
        <aside className="lg:col-span-4 border-t border-foreground lg:border-t-0 lg:border-l lg:pl-8 pt-6 lg:pt-0">
          <dl className="space-y-4 text-sm">
            {museum.founded_year && (
              <div>
                <dt className="eyebrow">{t("common.founded")}</dt>
                <dd className="mt-1 text-base">{museum.founded_year}</dd>
              </div>
            )}
            {museum.address && (
              <div>
                <dt className="eyebrow">{t("common.address")}</dt>
                <dd className="mt-1">{museum.address}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {artworks.length > 0 && (
        <section className="container-museum pb-24">
          <h2 className="text-2xl border-b border-foreground pb-4 mb-8">Œuvres conservées</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {artworks.map((a) => (
              <Link key={a.id} to="/oeuvres/$slug" params={{ slug: a.slug }} className="group">
                <div className="aspect-[3/4] bg-muted overflow-hidden">
                  <img src={a.image_url ?? ""} alt={a.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                </div>
                <p className="eyebrow mt-3">{a.period}</p>
                <h3 className="mt-1 text-base font-display group-hover:text-accent">{a.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}