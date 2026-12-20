import type { APIRoute } from "astro";
import { deletedUrls } from "../data/url-state.mjs";
import { siteConfig } from "../config/site";

export const prerender = true;

const SITE_URL = siteConfig.url.replace(/\/+$/, "");

function normalizePath(path: string): string {
  const cleanPath = path
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "");

  return cleanPath || "/";
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = () => {
  const siteOrigin = new URL(SITE_URL).origin;

  const uniqueUrls = new Set<string>();

  for (const deletedUrl of deletedUrls) {
    if (typeof deletedUrl !== "string") continue;

    try {
      const url = new URL(deletedUrl, `${SITE_URL}/`);

      // Only include URLs from this website.
      if (url.origin !== siteOrigin) continue;

      const pathname = normalizePath(url.pathname);

      // Do not include the homepage.
      if (pathname === "/") continue;

      uniqueUrls.add(
        `${SITE_URL}${pathname}`
      );
    } catch {
      // Ignore invalid URLs.
    }
  }

  const urlEntries = [...uniqueUrls]
    .sort()
    .map(
      (url) => `  <url>
    <loc>${escapeXml(url)}</loc>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
