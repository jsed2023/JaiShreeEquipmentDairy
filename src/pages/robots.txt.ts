import type { APIRoute } from "astro";

export const GET: APIRoute = () => {
  const robotsTxt = `
# OpenAI
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

# Anthropic
User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

# Google AI
User-agent: Google-Extended
Allow: /

# Perplexity
User-agent: PerplexityBot
Allow: /

# Google Search & Merchant Center
User-agent: Googlebot
Allow: /
Disallow: /private/
Disallow: /admin/

# General search engine crawlers
User-agent: *
Allow: /
Disallow: /private/
Disallow: /admin/

# XML Sitemaps
Sitemap: https://jaishreeequipmentdairy.co.in/sitemap-index.xml
Sitemap: https://jaishreeequipmentdairy.co.in/image-sitemap.xml
Sitemap: https://jaishreeequipmentdairy.co.in/deleted-page-sitemap.xml
`.trim();

  return new Response(robotsTxt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
};