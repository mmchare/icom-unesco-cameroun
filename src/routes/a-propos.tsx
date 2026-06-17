import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — ICOM UNESCO Cameroun" },
      {
        name: "description",
        content:
          "Présentation de la plateforme ICOM UNESCO Cameroun et de ses promoteurs : mission, gouvernance, équipe.",
      },
      { property: "og:title", content: "À propos — ICOM UNESCO Cameroun" },
      {
        property: "og:description",
        content: "Mission institutionnelle et promoteurs de la plateforme.",
      },
      { property: "og:url", content: "/a-propos" },
    ],
    links: [{ rel: "canonical", href: "/a-propos" }],
  }),
  component: Page,
});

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
        <p className="lg:col-span-8 text-foreground/90 leading-relaxed">
          {t("about.mission.body")}
        </p>
      </section>

      <section className="mt-20 border-t border-foreground pt-12">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="eyebrow">02</p>
            <h2 className="mt-2 text-2xl">{t("about.team.title")}</h2>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <figure key={i} className="group">
              <div className="aspect-[3/4] bg-muted border border-border flex items-center justify-center">
                <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                  Portrait · {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <figcaption className="mt-3">
                <p className="eyebrow">Promoteur</p>
                <p className="mt-1 text-sm text-muted-foreground">— à venir —</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="mt-10 max-w-xl text-sm text-muted-foreground italic">
          {t("about.team.placeholder")}
        </p>
      </section>
    </div>
  );
}