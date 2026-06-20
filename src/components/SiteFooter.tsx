import { Link } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border mt-24 py-12">
      <div className="container-museum grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-7 bg-accent" aria-hidden />
            <span className="font-display text-lg">{t("site.title")}</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-sm">{t("footer.about")}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Link to="/musees" className="text-foreground hover:text-accent">{t("nav.museums")}</Link>
          <Link to="/oeuvres" className="text-foreground hover:text-accent">{t("nav.artworks")}</Link>
          <Link to="/actualites" className="text-foreground hover:text-accent">{t("nav.news")}</Link>
          <Link to="/verification" className="text-foreground hover:text-accent">{t("nav.verify")}</Link>
        </div>
        <div className="text-xs text-muted-foreground space-y-2 font-mono">
          <p>© {new Date().getFullYear()} ICOM UNESCO Cameroun</p>
          <p>Yaoundé · Cameroun</p>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3 h-3" />
            <a href="tel:+24104479126" className="hover:text-accent transition-colors">+241 04 47 91 26</a>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3 h-3" />
            <a href="tel:+237694379437" className="hover:text-accent transition-colors">+237 6 94 37 94 37</a>
          </div>
        </div>
      </div>
    </footer>
  );
}