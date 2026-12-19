
import fs from "node:fs";
import path from "node:path";

const SITE = "https://jaishreeequipmentdairy.co.in";
const DIST = path.resolve("dist");

if (!fs.existsSync(DIST)) {
  throw new Error("dist folder not found. Run Astro build first.");
}

// =====================================
// XML ESCAPE
// =====================================

function escapeXml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// =====================================
// DECODE HTML ENTITIES
// =====================================

function decodeEntities(value = "") {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) =>
      String.fromCodePoint(Number(n))
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16))
    );
}

// =====================================
// GET ALL FILES
// =====================================

function getFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);

    return entry.isDirectory()
      ? getFiles(full)
      : [full];
  });
}

// =====================================
// VALIDATE IMAGE URL
// =====================================

function resolveImageUrl(src) {
  if (!src) return null;

  src = decodeEntities(String(src).trim());

  if (
    !src ||
    src.length < 5 ||
    /^(data:|blob:|javascript:|#)/i.test(src)
  ) {
    return null;
  }

  // Reject CSS values and invalid fragments
  if (
    /^(auto|none|inherit|initial|unset|cover|contain|transparent)$/i.test(src) ||
    /^\/?(e|w_\d+|h_\d+|q_auto|dpr_auto)(?:[:/]|$)/i.test(src)
  ) {
    return null;
  }

  try {
    const url = new URL(src, SITE);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    const pathname = url.pathname.toLowerCase();

    // Only allow actual image file extensions
    if (!/\.(avif|webp|png|jpe?g|gif|svg|bmp|ico|tif|tiff)$/i.test(pathname)) {
      return null;
    }

    // Reject video URLs
    if (/\/video\/upload\//i.test(pathname)) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

// =====================================
// PARSE HTML ATTRIBUTES
// =====================================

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

// =====================================
// IMAGE TITLE
// =====================================

function filenameTitle(url) {
  try {
    const filename = new URL(url).pathname.split("/").pop();

    return decodeURIComponent(filename || "Website Image")
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Website Image";
  } catch {
    return "Website Image";
  }
}

// =====================================
// PARSE SRCSET
// =====================================

function parseSrcset(srcset = "") {
  const results = [];

  for (const item of srcset.split(",")) {
    const src = item.trim().split(/\s+/)[0];

    if (src) results.push(src);
  }

  return results;
}

// =====================================
// COLLECT HTML IMAGES
// =====================================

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

  // IMG TAGS
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    const sources = [
      attrs.src,
      attrs["data-src"],
      attrs["data-lazy-src"],
      attrs["data-original"],
      attrs["data-image"]
    ];

    for (const src of sources) {
      if (src) add(src, attrs.alt || "", attrs.title || "");
    }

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

  // SOURCE TAGS
  for (const match of html.matchAll(/<source\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0]);

    for (const srcset of [
      attrs.srcset,
      attrs["data-srcset"],
      attrs["data-lazy-srcset"]
    ]) {
      for (const src of parseSrcset(srcset || "")) {
        add(src);
      }
    }

    if (attrs.src) add(attrs.src);
  }

  // OPEN GRAPH AND TWITTER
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

  // INLINE CSS BACKGROUND IMAGES
  // Scan only HTML style attributes, not JavaScript code.
  for (const match of html.matchAll(
    /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi
  )) {
    const style = match[1] || match[2] || "";

    for (const cssMatch of style.matchAll(
      /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)'"]+))\s*\)/gi
    )) {
      const src = (
        cssMatch[1] ||
        cssMatch[2] ||
        cssMatch[3] ||
        ""
      ).trim();

      if (src) add(src);
    }
  }

  return [...images.values()];
}

// =====================================
// HOMEPAGE IMAGES - EXPLICIT LIST
// =====================================

const homepageImages = [
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261119/jai_shree_equipment_dairy.webp",
    title: "Jai Shree Equipment Dairy Banner"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261029/Milk_Analyzer_PCB__Motherboard__Front.webp",
    title: "Ekomilk PCB"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797264637/Ekomilk_Sensor.webp",
    title: "Ekomilk Sensor"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797264637/Ekomilk_LCD_Display.webp",
    title: "Ekomilk Display"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261025/Ekomilk_Spare_Parts.webp",
    title: "Ekomilk Spare Parts"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261027/Ekomilk_Ultra_Analyzer_Mb.webp",
    title: "Ekomilk Ultra Analyzer"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261019/Advance_Milk_Analyzer.webp",
    title: "Advance Milk Analyzer"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261024/DPU_Milk_collection_unit_DAIRY_KHATA.webp",
    title: "DPU Milk Collection Unit"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261022/Dairy_Weighing_Machine_300kg_.webp",
    title: "Dairy Weighing Machine"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261020/Advance_Milk_Bond_Machine.webp",
    title: "Advance Milk Bond Machine"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261023/Digital_Ultrasonic_Milk_Stirrer.webp",
    title: "Digital Ultrasonic Milk Stirrer"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261029/Paras_Milk_Cream_Separator_AED_165_LHP.webp",
    title: "Paras Milk Cream Separator"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261022/CREAM_SEPARATOR_MACHINE_8_AE_90_LPH.webp",
    title: "Cream Separator Machine"
  },
  {
    url: "https://res.cloudinary.com/dddhtbuzs/image/upload/v1797261028/K_R_Electronics_Industries_Log.webp",
    title: "K R Electronics Industries Logo"
  }
];

// =====================================
// SCAN ALL HTML PAGES
// =====================================

const entries = [];
const files = getFiles(DIST);

let pagesScanned = 0;
let homepageDetectedImages = 0;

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

  if (pageUrl === SITE + "/") {
    homepageDetectedImages = images.length;
  }

  for (const image of images) {
    entries.push({
      pageUrl,
      ...image
    });
  }
}

// =====================================
// ADD HOMEPAGE IMAGES EXPLICITLY
// =====================================

for (const image of homepageImages) {
  const url = resolveImageUrl(image.url);

  if (!url) {
    console.warn("Invalid homepage image:", image.url);
    continue;
  }

  entries.push({
    pageUrl: SITE + "/",
    url,
    title: image.title,
    caption: image.title
  });
}

// =====================================
// REMOVE DUPLICATES
// =====================================

const uniqueEntries = [
  ...new Map(
    entries.map(item => [
      `${item.pageUrl}|${item.url}`,
      item
    ])
  ).values()
];

// =====================================
// GENERATE XML - GROUP BY PAGE
// =====================================

const groupedEntries = new Map();

for (const item of uniqueEntries) {
  if (!groupedEntries.has(item.pageUrl)) {
    groupedEntries.set(item.pageUrl, []);
  }

  groupedEntries.get(item.pageUrl).push(item);
}

const xmlEntries = [...groupedEntries.entries()].map(
  ([pageUrl, images]) => `
  <url>
    <loc>${escapeXml(pageUrl)}</loc>
    ${images.map(image => `
    <image:image>
      <image:loc>${escapeXml(image.url)}</image:loc>
      <image:title>${escapeXml(image.title)}</image:title>
      <image:caption>${escapeXml(image.caption)}</image:caption>
    </image:image>`).join("")}
  </url>`
);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlEntries.join("\n")}
</urlset>`;

// =====================================
// SAVE SITEMAP
// =====================================

const output = path.join(DIST, "image-sitemap.xml");

fs.writeFileSync(output, xml, "utf8");

// =====================================
// VERIFY HOMEPAGE BANNER
// =====================================

const homepageBannerFound = xml.includes(
  "jai_shree_equipment_dairy.webp"
);

console.log(
  "Homepage banner in generated XML:",
  homepageBannerFound ? "YES" : "NO"
);

if (!homepageBannerFound) {
  throw new Error("Homepage banner missing from image sitemap!");
}

// =====================================
// BUILD REPORT
// =====================================

const homepageTotal = uniqueEntries.filter(
  item => item.pageUrl === SITE + "/"
).length;

console.log("====================================");
console.log("IMAGE SITEMAP GENERATED SUCCESSFULLY");
console.log("====================================");
console.log("HTML pages scanned:", pagesScanned);
console.log("Homepage HTML images:", homepageDetectedImages);
console.log("Homepage total images:", homepageTotal);
console.log("Total sitemap image entries:", uniqueEntries.length);
console.log("Total page URL entries:", groupedEntries.size);
console.log("Output:", output);
console.log("====================================");
