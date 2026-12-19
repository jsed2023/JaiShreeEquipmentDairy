
import fs from "node:fs";
import path from "node:path";

const SITE = "https://jaishreeequipmentdairy.co.in";
const DIST = path.resolve("dist");

const IMAGE_EXTENSIONS =
  /\.(avif|webp|jpe?g|png|gif|svg|bmp|tiff?)(?:\/|$)/i;

if (!fs.existsSync(DIST)) {
  throw new Error("dist folder not found. Run Astro build first.");
}

// Escape XML characters
function escapeXml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// Get all files recursively
function getFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? getFiles(full) : [full];
  });
}

// Decode HTML entities
function decodeEntities(value = "") {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16))
    );
}

// Create title from image filename
function filenameTitle(url) {
  try {
    const filename =
      new URL(url).pathname.split("/").pop() || "Website Image";

    return decodeURIComponent(filename)
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Website Image";
  } catch {
    return "Website Image";
  }
}

// Validate and resolve image URL
function resolveImageUrl(src) {
  if (!src) return null;

  src = decodeEntities(src.trim());

  if (
    !src ||
    src.length < 5 ||
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("#") ||
    src.startsWith("javascript:")
  ) {
    return null;
  }

  try {
    const url = new URL(src, SITE);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    // Reject invalid image paths such as /e, /w_320
    let pathname;

    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return null;
    }

    if (!IMAGE_EXTENSIONS.test(pathname)) {
      return null;
    }

    // Reject empty filenames
    const filename = pathname.split("/").pop();

    if (!filename || filename.startsWith(".")) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

// Parse HTML attributes
function parseAttributes(tag) {
  const attrs = {};

  const regex =
    /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;

  for (const match of tag.matchAll(regex)) {
    attrs[match[1].toLowerCase()] = decodeEntities(
      match[2] ?? match[3] ?? match[4] ?? ""
    );
  }

  return attrs;
}

// Parse srcset
function parseSrcset(srcset = "") {
  const results = [];

  for (const item of srcset.split(",")) {
    const src = item.trim().split(/\s+/)[0];

    if (src) {
      results.push(src);
    }
  }

  return results;
}

// Collect all images from HTML
function collectImages(html) {
  const images = new Map();

  function add(src, alt = "", title = "") {
    const url = resolveImageUrl(src);

    if (!url) return;

    const existing = images.get(url);

    const cleanAlt = decodeEntities(alt).trim();
    const cleanTitle = decodeEntities(title).trim();

    images.set(url, {
      url,
      title:
        cleanTitle ||
        existing?.title ||
        cleanAlt ||
        filenameTitle(url),

      caption:
        cleanAlt ||
        existing?.caption ||
        cleanTitle ||
        filenameTitle(url)
    });
  }

  // IMG elements
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    // Normal and lazy-loaded image sources
    const sources = [
      attrs.src,
      attrs["data-src"],
      attrs["data-lazy-src"],
      attrs["data-original"],
      attrs["data-image"]
    ];

    for (const src of sources) {
      if (src) {
        add(src, attrs.alt || "", attrs.title || "");
      }
    }

    // All srcset variations
    const srcsets = [
      attrs.srcset,
      attrs["data-srcset"],
      attrs["data-lazy-srcset"]
    ];

    for (const srcset of srcsets) {
      for (const src of parseSrcset(srcset || "")) {
        add(src, attrs.alt || "", attrs.title || "");
      }
    }
  }

  // PICTURE / SOURCE elements
  for (const match of html.matchAll(/<source\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    const srcsets = [
      attrs.srcset,
      attrs["data-srcset"],
      attrs["data-lazy-srcset"]
    ];

    for (const srcset of srcsets) {
      for (const src of parseSrcset(srcset || "")) {
        add(src);
      }
    }

    if (attrs.src) {
      add(attrs.src);
    }
  }

  // Open Graph and Twitter images
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    const key = (
      attrs.property ||
      attrs.name ||
      attrs.itemprop ||
      ""
    ).toLowerCase();

    if (
      [
        "og:image",
        "og:image:url",
        "twitter:image",
        "twitter:image:src"
      ].includes(key)
    ) {
      add(attrs.content, attrs.alt || "", attrs.title || "");
    }
  }

  // Inline CSS background images
  // Only complete URL values are collected.
  for (const match of html.matchAll(
    /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)'"]+))\s*\)/gi
  )) {
    const src = match[1] || match[2] || match[3];

    if (src) {
      add(src.trim());
    }
  }

  return [...images.values()];
}

// Generate sitemap entries
const entries = [];
const files = getFiles(DIST);

let pagesScanned = 0;

for (const file of files) {
  if (
    !file.toLowerCase().endsWith(".html") ||
    path.basename(file).toLowerCase() === "404.html"
  ) {
    continue;
  }

  const html = fs.readFileSync(file, "utf8");

  const relative = path.relative(DIST, file).replaceAll("\\", "/");

  let pageUrl;

  // Homepage
  if (relative.toLowerCase() === "index.html") {
    pageUrl = SITE + "/";
  } else {
    const route = relative
      .replace(/\/index\.html$/i, "")
      .replace(/\.html$/i, "");

    pageUrl = new URL(route, SITE + "/").href;
  }

  pagesScanned++;

  const images = collectImages(html);

  for (const image of images) {
    entries.push({
      pageUrl,
      ...image
    });
  }
}

// Generate XML
const xmlEntries = entries.map(item => `
  <url>
    <loc>${escapeXml(item.pageUrl)}</loc>
    <image:image>
      <image:loc>${escapeXml(item.url)}</image:loc>
      <image:title>${escapeXml(item.title)}</image:title>
      <image:caption>${escapeXml(item.caption)}</image:caption>
    </image:image>
  </url>
`);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlEntries.join("\n")}
</urlset>`;

// Save image sitemap
const output = path.join(DIST, "image-sitemap.xml");

fs.writeFileSync(output, xml, "utf8");

// Build report
console.log("-----------------------------------");
console.log("IMAGE SITEMAP GENERATED");
console.log("-----------------------------------");
console.log("Pages scanned:", pagesScanned);
console.log("Total image entries:", entries.length);
console.log("Output file:", output);
console.log("-----------------------------------");
