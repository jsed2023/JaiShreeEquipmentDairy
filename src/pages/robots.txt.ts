import type { APIRoute } from "astro";

export const GET: APIRoute = () => {
  const robotsTxt = `
User-agent: *
Allow: /
Disallow: /private/
Disallow: /admin/

Sitemap: https://jaishreeequipmentdairy.co.in/sitemap.xml
Sitemap: https://jaishreeequipmentdairy.co.in/deleted-sitemap.xml
`.trim();

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
