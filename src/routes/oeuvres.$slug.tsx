import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, pickLang } from "@/lib/i18n";

const artworkQuery = (slug: string) =>
  queryOptions({
    queryKey: ["artwork", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("artworks")
        .select("*, museums(*)")
        .eq("slug", slug)
        .maybeSingle();
      return data;
    },
  });

export const Route = createFileRoute("/oeuvres/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(artworkQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData, params }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Œuvre"} — ICOM UNESCO Cameroun` },
      { name: "description", content: (loaderData?.description_fr ?? `${loaderData?.title ?? "Œuvre"} — œuvre du patrimoine camerounais répertoriée par l'ICOM UNESCO Cameroun.`).slice(0, 300) },
      { name: "keywords", content: `${loaderData?.title ?? ""}, art camerounais, art africain, ${loaderData?.museums?.name ?? "musée Cameroun"}, ICOM UNESCO Cameroun` },
      { property: "og:title", content: loaderData?.title ?? "" },
      { property: "og:description", content: (loaderData?.description_fr ?? "").slice(0, 300) },
      { property: "og:type", content: "article" },
      { property: "og:url", content: `https://icom-unesco-cameroun.lovable.app/oeuvres/${params.slug}` },
      ...(loaderData?.image_url ? [{ property: "og:image", content: loaderData.image_url }] : []),
    ],
    links: [{ rel: "canonical", href: `https://icom-unesco-cameroun.lovable.app/oeuvres/${params.slug}` }],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "VisualArtwork",
              name: loaderData.title,
              description: loaderData.description_fr ?? undefined,
              image: loaderData.image_url ?? undefined,
              url: `https://icom-unesco-cameroun.lovable.app/oeuvres/${params.slug}`,
              ...(loaderData.museums?.name
                ? { locationCreated: { "@type": "Museum", name: loaderData.museums.name } }
                : {}),
            }),
          },
        ]
      : [],
  }),
  component: Page,
  notFoundComponent: () => (
    <div className="container-museum py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-3xl">Œuvre introuvable</h1>
      <Link to="/oeuvres" className="mt-6 inline-block text-accent">← Retour à la galerie</Link>
    </div>
  ),
  errorComponent: () => <div className="container-museum py-24">Erreur de chargement.</div>,
});

function Page() {
  const { t, lang } = useI18n();
  const artwork = useSuspenseQuery(artworkQuery(Route.useParams().slug)).data!;

  return (
    <article className="container-museum py-12">
      <Link to="/oeuvres" className="eyebrow hover:text-accent">{t("common.back")}</Link>
      <div className="mt-8 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <div className="aspect-[3/4] bg-muted overflow-hidden">
            <img src={artwork.image_url ?? ""} alt={artwork.title} className="w-full h-full object-cover" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <p className="eyebrow rule-accent">{artwork.period}</p>
          <h1 className="mt-4 text-3xl md:text-5xl">{artwork.title}</h1>
          {artwork.artist && (
            <p className="mt-3 text-lg text-muted-foreground italic">{artwork.artist}</p>
          )}
          <p className="mt-8 leading-relaxed">{pickLang(artwork, "description", lang)}</p>

          <dl className="mt-10 border-t border-foreground pt-6 grid grid-cols-2 gap-y-4 text-sm">
            {artwork.material && (
              <Detail label={t("common.material")} value={artwork.material} />
            )}
            {artwork.year_created && (
              <Detail label={t("common.period")} value={artwork.year_created} />
            )}
            {artwork.origin_region && (
              <Detail label="Région" value={artwork.origin_region} />
            )}
            {artwork.inventory_number && (
              <Detail label={t("common.inventory")} value={artwork.inventory_number} mono />
            )}
          </dl>

          {artwork.museums && (
            <div className="mt-10 border border-border p-6">
              <p className="eyebrow">{t("common.museum")}</p>
              <Link to="/musees/$slug" params={{ slug: artwork.museums.slug }} className="mt-2 block text-xl hover:text-accent">
                {artwork.museums.name}
              </Link>
              <p className="text-sm text-muted-foreground mt-1">{artwork.museums.city}</p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className={`mt-1 ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}