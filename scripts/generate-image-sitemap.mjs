
import fs from "node:fs";
import path from "node:path";

const SITE = "https://jaishreeequipmentdairy.co.in";
const DIST = path.resolve("dist");

if (!fs.existsSync(DIST)) {
  throw new Error("dist folder not found. Run Astro build first.");
}

function escapeXml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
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

function decodeEntities(value = "") {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function filenameTitle(url) {
  try {
    const filename = new URL(url, SITE).pathname.split("/").pop() || "Website Image";
    return decodeURIComponent(filename)
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    return "Website Image";
  }
}

function resolveImageUrl(src) {
  if (!src) return null;

  src = decodeEntities(src.trim());

  if (
    !src ||
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("#")
  ) return null;

  try {
    const url = new URL(src, SITE);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return url.href;
  } catch {
    return null;
  }
}

function parseAttributes(tag) {
  const attrs = {};
  const regex = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;

  for (const match of tag.matchAll(regex)) {
    attrs[match[1].toLowerCase()] = decodeEntities(
      match[2] ?? match[3] ?? match[4] ?? ""
    );
  }

  return attrs;
}

function collectImages(html) {
  const images = new Map();

  function add(src, alt = "", title = "") {
    const url = resolveImageUrl(src);
    if (!url) return;

    const existing = images.get(url);

    const cleanAlt = alt.trim();
    const cleanTitle = title.trim();

    images.set(url, {
      url,
      title: cleanTitle || existing?.title || cleanAlt || filenameTitle(url),
      caption: cleanAlt || existing?.caption || cleanTitle || filenameTitle(url)
    });
  }

  // HTML img elements
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    add(
      attrs.src || attrs["data-src"] || attrs["data-lazy-src"],
      attrs.alt || "",
      attrs.title || ""
    );

    // srcset and lazy srcset
    const srcset = attrs.srcset || attrs["data-srcset"] || "";
    for (const item of srcset.split(",")) {
      const src = item.trim().split(/\s+/)[0];
      if (src) add(src, attrs.alt || "", attrs.title || "");
    }
  }

  // picture/source elements
  for (const match of html.matchAll(/<source\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    const srcset = attrs.srcset || attrs["data-srcset"] || "";

    for (const item of srcset.split(",")) {
      const src = item.trim().split(/\s+/)[0];
      if (src) add(src);
    }
  }

  // Open Graph and Twitter image metadata
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);
    const key = (attrs.property || attrs.name || "").toLowerCase();

    if (["og:image", "twitter:image"].includes(key)) {
      add(attrs.content, "", attrs.alt || "");
    }
  }

  // Inline CSS background images
  for (const match of html.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
    add(match[2]);
  }

  return [...images.values()];
}

const entries = [];
const files = getFiles(DIST);

for (const file of files) {
  if (
  !file.endsWith(".html") ||
  path.basename(file).toLowerCase() === "404.html"
) continue;
  const html = fs.readFileSync(file, "utf8");
  const relative = path.relative(DIST, file);

  const route = relative
    .replace(/index\.html$/i, "")
    .replace(/\.html$/i, "");

  const pageUrl = new URL(route, SITE + "/").href;
  const images = collectImages(html);

  for (const image of images) {
    entries.push({ pageUrl, ...image });
  }
}

const xmlEntries = entries.map(item => `
  <url>
    <loc>${escapeXml(item.pageUrl)}</loc>
    <image:image>
      <image:loc>${escapeXml(item.url)}</image:loc>
      <image:title>${escapeXml(item.title)}</image:title>
      <image:caption>${escapeXml(item.caption)}</image:caption>
    </image:image>
  </url>`);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
 xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlEntries.join("\n")}
</urlset>`;

fs.writeFileSync(path.join(DIST, "image-sitemap.xml"), xml, "utf8");

console.log(`Image Sitemap generated: ${entries.length} image entries.`);
