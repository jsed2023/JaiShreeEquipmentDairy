
import fs from "node:fs";
import path from "node:path";

const SITE = "https://jaishreeequipmentdairy.co.in";
const DIST = path.resolve("dist");

if (!fs.existsSync(DIST)) {
  throw new Error("dist folder not found. Run Astro build first.");
}

const imagePattern = /https?:\/\/[^"'()\s<>]+?\.(?:avif|webp|png|jpe?g|gif|svg)(?:\?[^"'()\s<>]*)?/gi;
const imageExtensions = /\.(?:avif|webp|png|jpe?g|gif|svg)(?:[?#].*)?$/i;

function escapeXml(value) {
  return value.replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function getFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? getFiles(full) : [full];
  });
}

function getImages(content) {
  const found = new Set();

  for (const match of content.matchAll(imagePattern)) {
    found.add(match[0].replace(/&amp;/g, "&"));
  }

  const attrs = /(?:src|data-src|data-lazy-src|content)\s*=\s*["']([^"']+)["']/gi;
  for (const match of content.matchAll(attrs)) {
    const value = match[1].trim();
    if (imageExtensions.test(value)) found.add(value);
  }

  const srcset = /(?:srcset|data-srcset)\s*=\s*["']([^"']+)["']/gi;
  for (const match of content.matchAll(srcset)) {
    for (const item of match[1].split(",")) {
      const url = item.trim().split(/\s+/)[0];
      if (imageExtensions.test(url)) found.add(url);
    }
  }

  return [...found].filter(url => /^https?:\/\//i.test(url));
}

const entries = new Map();

for (const file of getFiles(DIST)) {
  if (!/\.(?:html|css)$/i.test(file)) continue;

  const content = fs.readFileSync(file, "utf8");
  const relative = path.relative(DIST, file);
  const htmlPath = relative.replace(/index\.html$/i, "").replace(/\.html$/i, "");
  const pageUrl = new URL(htmlPath, SITE + "/").href;

  for (const image of getImages(content)) {
    if (!entries.has(pageUrl)) entries.set(pageUrl, new Set());
    entries.get(pageUrl).add(image);
  }
}

const urls = [];

for (const [page, images] of entries) {
  for (const image of images) {
    urls.push(`  <url>
    <loc>${escapeXml(page)}</loc>
    <image:image>
      <image:loc>${escapeXml(image)}</image:loc>
    </image:image>
  </url>`);
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
 xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>`;

fs.writeFileSync(path.join(DIST, "image-sitemap.xml"), xml, "utf8");
console.log(`Image sitemap generated: ${urls.length} image entries.`);

