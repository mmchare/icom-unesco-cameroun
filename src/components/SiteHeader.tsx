import { Link, useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

const navItems: Array<{ to: string; key: string; accent?: boolean }> = [
  { to: "/musees", key: "nav.museums" },
  { to: "/oeuvres", key: "nav.artworks" },
  { to: "/actualites", key: "nav.news" },
  { to: "/a-propos", key: "nav.about" },
  { to: "/verification", key: "nav.verify", accent: true },
];

export function SiteHeader() {
  const { t, lang, setLang } = useI18n();
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="border-b border-border bg-background sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="container-museum flex items-center justify-between h-16 gap-6">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="inline-block w-2 h-8 bg-accent" aria-hidden />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base">{t("site.title")}</span>
            <span className="eyebrow !text-[0.6rem]">{t("site.tagline")}</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm">
          {navItems.map((item) => {
            const active = path.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to as "/musees"}
                className={[
                  "uppercase tracking-wider text-xs transition-colors",
                  item.accent
                    ? "px-3 py-2 bg-foreground text-background hover:bg-accent"
                    : active
                      ? "text-accent"
                      : "text-foreground hover:text-accent",
                ].join(" ")}
              >
                {t(item.key)}
              </Link>
            );
          })}
          <div className="flex items-center gap-1 font-mono text-[0.7rem] uppercase">
            <button
              onClick={() => setLang("fr")}
              className={lang === "fr" ? "text-accent" : "text-muted-foreground hover:text-foreground"}
            >
              FR
            </button>
            <span className="text-border">/</span>
            <button
              onClick={() => setLang("en")}
              className={lang === "en" ? "text-accent" : "text-muted-foreground hover:text-foreground"}
            >
              EN
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}