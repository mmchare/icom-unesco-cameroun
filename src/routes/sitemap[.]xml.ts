import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

const BASE_URL = "https://icom-unesco-cameroun.lovable.app";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const staticEntries = [
          { path: "/", priority: "1.0", changefreq: "weekly" as const },
          { path: "/musees", priority: "0.9", changefreq: "weekly" as const },
          { path: "/oeuvres", priority: "0.9", changefreq: "weekly" as const },
          { path: "/actualites", priority: "0.7", changefreq: "weekly" as const },
          { path: "/a-propos", priority: "0.6", changefreq: "monthly" as const },
        ];

        const [{ data: museums }, { data: artworks }] = await Promise.all([
          supabase.from("museums").select("slug"),
          supabase.from("artworks").select("slug"),
        ]);

        const dynamicEntries = [
          ...(museums ?? []).map((m) => ({
            path: `/musees/${m.slug}`,
            priority: "0.8",
            changefreq: "monthly" as const,
          })),
          ...(artworks ?? []).map((a) => ({
            path: `/oeuvres/${a.slug}`,
            priority: "0.7",
            changefreq: "monthly" as const,
          })),
        ];

        const entries = [...staticEntries, ...dynamicEntries];

        const urls = entries
          .map((e) =>
            `  <url>\n    <loc>${BASE_URL}${e.path}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
          )
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});