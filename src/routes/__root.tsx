import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "../lib/i18n";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ICOM UNESCO Cameroun — Patrimoine & Vérification" },
      { name: "description", content: "Plateforme institutionnelle des musées camerounais et service de vérification documentaire des œuvres d'art ICOM UNESCO CAMEROUN." },
      { name: "author", content: "ICOM UNESCO Cameroun" },
      { name: "keywords", content: "ICOM Cameroun, UNESCO Cameroun, ICOM UNESCO Cameroun, musées Cameroun, patrimoine camerounais, art africain, vérification œuvres d'art, authentification œuvres d'art, certificat de provenance, musée Yaoundé, musée Douala, Blackitude, conseil international des musées" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "googlebot", content: "index, follow, max-image-preview:large" },
      { httpEquiv: "content-language", content: "fr" },
      { property: "og:title", content: "ICOM UNESCO Cameroun — Patrimoine & Vérification" },
      { property: "og:description", content: "Plateforme institutionnelle des musées camerounais et service de vérification documentaire des œuvres d'art ICOM UNESCO CAMEROUN." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:site_name", content: "ICOM UNESCO Cameroun" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "ICOM UNESCO Cameroun — Patrimoine & Vérification" },
      { name: "twitter:description", content: "Plateforme institutionnelle des musées camerounais et service de vérification documentaire des œuvres d'art ICOM UNESCO CAMEROUN." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/H1iX1TosmYNYFRaAQeNz3L3lqUL2/social-images/social-1781687750624-Gemini_Generated_Image_pzpd9xpzpd9xpzpd.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/H1iX1TosmYNYFRaAQeNz3L3lqUL2/social-images/social-1781687750624-Gemini_Generated_Image_pzpd9xpzpd9xpzpd.webp" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://icom-unesco-cameroun.lovable.app/#organization",
              name: "ICOM UNESCO Cameroun",
              alternateName: ["ICOM Cameroun", "Comité national ICOM Cameroun"],
              url: "https://icom-unesco-cameroun.lovable.app",
              logo: "https://icom-unesco-cameroun.lovable.app/favicon.ico",
              description: "Comité national du Conseil International des Musées (ICOM) au Cameroun, sous l'égide de l'UNESCO. Plateforme institutionnelle des musées camerounais et service de vérification documentaire des œuvres d'art.",
              areaServed: { "@type": "Country", name: "Cameroun" },
              contactPoint: [
                { "@type": "ContactPoint", telephone: "+241044791 26", contactType: "customer service", areaServed: "GA" },
                { "@type": "ContactPoint", telephone: "+237694379437", contactType: "customer service", areaServed: "CM" },
              ],
            },
            {
              "@type": "WebSite",
              "@id": "https://icom-unesco-cameroun.lovable.app/#website",
              url: "https://icom-unesco-cameroun.lovable.app",
              name: "ICOM UNESCO Cameroun",
              inLanguage: "fr-FR",
              publisher: { "@id": "https://icom-unesco-cameroun.lovable.app/#organization" },
              potentialAction: {
                "@type": "SearchAction",
                target: "https://icom-unesco-cameroun.lovable.app/verification?ref={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1">
            <Outlet />
          </main>
          <SiteFooter />
        </div>
      </I18nProvider>
    </QueryClientProvider>
  );
}
