import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <header className="border-b border-border bg-background sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="container-museum flex items-center justify-between h-16 gap-4">
        <Link to="/" className="flex items-center gap-3 group min-w-0">
          <span className="inline-block w-2 h-8 bg-accent shrink-0" aria-hidden />
          <span className="flex flex-col leading-tight min-w-0">
            <span className="font-display text-sm sm:text-base truncate">{t("site.title")}</span>
            <span className="eyebrow !text-[0.55rem] sm:!text-[0.6rem] truncate">{t("site.tagline")}</span>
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

        {/* Mobile burger */}
        <div className="flex items-center gap-3 md:hidden shrink-0">
          <div className="flex items-center gap-1 font-mono text-[0.7rem] uppercase">
            <button
              onClick={() => setLang("fr")}
              aria-label="Français"
              className={lang === "fr" ? "text-accent" : "text-muted-foreground"}
            >
              FR
            </button>
            <span className="text-border">/</span>
            <button
              onClick={() => setLang("en")}
              aria-label="English"
              className={lang === "en" ? "text-accent" : "text-muted-foreground"}
            >
              EN
            </button>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Ouvrir le menu"
              className="inline-flex items-center justify-center w-10 h-10 -mr-2 border border-border text-foreground hover:bg-muted transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-sm p-0 border-l border-border bg-background [&>button.absolute]:hidden"
            >
              <VisuallyHidden>
                <SheetTitle>Menu de navigation</SheetTitle>
              </VisuallyHidden>
              <div className="flex items-center justify-between h-16 px-6 border-b border-border">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-block w-2 h-7 bg-accent shrink-0" aria-hidden />
                  <span className="font-display text-sm truncate">{t("site.title")}</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Fermer le menu"
                  className="inline-flex items-center justify-center w-10 h-10 -mr-2 text-foreground hover:text-accent"
                >
                  <X className="w-5 h-5" aria-hidden />
                </button>
              </div>
              <nav className="flex flex-col px-6 py-8">
                {navItems
                  .filter((i) => !i.accent)
                  .map((item) => {
                    const active = path.startsWith(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to as "/musees"}
                        onClick={() => setOpen(false)}
                        className={[
                          "py-4 border-b border-border font-display text-2xl tracking-tight transition-colors",
                          active ? "text-accent" : "text-foreground hover:text-accent",
                        ].join(" ")}
                      >
                        {t(item.key)}
                      </Link>
                    );
                  })}
                {navItems
                  .filter((i) => i.accent)
                  .map((item) => (
                    <Link
                      key={item.to}
                      to={item.to as "/verification"}
                      onClick={() => setOpen(false)}
                      className="mt-8 inline-flex items-center justify-center px-4 py-4 bg-foreground text-background uppercase tracking-wider text-xs hover:bg-accent transition-colors"
                    >
                      {t(item.key)}
                    </Link>
                  ))}
              </nav>
              <p className="px-6 mt-auto pb-8 eyebrow !text-[0.6rem]">{t("site.tagline")}</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}