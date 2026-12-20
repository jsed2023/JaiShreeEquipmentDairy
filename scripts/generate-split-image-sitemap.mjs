
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

const DIST = path.join(ROOT, "dist", "client");
const VERCEL_STATIC = path.join(ROOT, ".vercel", "output", "static");
const HISTORY_DIR = path.join(ROOT, ".url-history");

const CURRENT_FILE = path.join(HISTORY_DIR, "current.json");
const DELETED_FILE = path.join(HISTORY_DIR, "deleted.json");

const PAGE_SITEMAP = path.join(DIST, "sitemap-0.xml");
const IMAGE_SITEMAP = path.join(DIST, "image-sitemap.xml");
const DELETED_SITEMAP = path.join(DIST, "deleted-page-sitemap.xml");
const INDEX_SITEMAP = path.join(DIST, "sitemap-index.xml");

const SITE_URL = "https://jaishreeequipmentdairy.co.in";

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function readJson(file) {
  if (!fs.existsSync(file)) return [];

  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));

    if (!Array.isArray(data)) {
      fail(`${path.basename(file)} must contain a JSON array.`);
    }

    return data.filter(
      (url) => typeof url === "string" && url.trim()
    );
  } catch (error) {
    fail(`Cannot read ${path.basename(file)}: ${error.message}`);
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });

  fs.writeFileSync(
    file,
    JSON.stringify([...new Set(data)].sort(), null, 2) + "\n",
    "utf8"
  );
}

function getUrlBlocks(xml) {
  return xml.match(/<url\b[^>]*>[\s\S]*?<\/url>/gi) || [];
}

function getLoc(block) {
  const match = block.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i);
  return match ? match[1].trim() : null;
}

function getImageTitle(url) {
  try {
    const pathname = new URL(url).pathname;
    const slug = pathname
      .split("/")
      .filter(Boolean)
      .pop() || "Website image";

    return slug
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  } catch {
    return "Website image";
  }
}

function ensureImageTitleAndCaption(imageTag, pageUrl) {
  const title = escapeXml(getImageTitle(pageUrl));

  let updated = imageTag;

  if (!/<image:title>/i.test(updated)) {
    updated = updated.replace(
      /<\/image:loc>/i,
      `</image:loc><image:title>${title}</image:title>`
    );
  }

  if (!/<image:caption>/i.test(updated)) {
    updated = updated.replace(
      /<\/image:loc>/i,
      `</image:loc><image:caption>${title}</image:caption>`
    );
  }

  return updated;
}

function generateDeletedSitemap(urls) {
  const entries = urls.map(
    (url) => `<url><loc>${escapeXml(url)}</loc></url>`
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`;
}

function copyToVercel(file) {
  if (!fs.existsSync(VERCEL_STATIC)) {
    fail(".vercel/output/static directory not found.");
  }

  const destination = path.join(
    VERCEL_STATIC,
    path.basename(file)
  );

  fs.copyFileSync(file, destination);
}

// --------------------------------------------------
// 1. Check build files
// --------------------------------------------------

if (!fs.existsSync(PAGE_SITEMAP)) {
  fail(`Page sitemap not found: ${PAGE_SITEMAP}`);
}

if (!fs.existsSync(VERCEL_STATIC)) {
  fail(".vercel/output/static directory not found.");
}

fs.mkdirSync(HISTORY_DIR, { recursive: true });

// --------------------------------------------------
// 2. Read current sitemap
// --------------------------------------------------

const originalXml = fs.readFileSync(PAGE_SITEMAP, "utf8");
const urlBlocks = getUrlBlocks(originalXml);

if (urlBlocks.length === 0) {
  fail("No URL entries found in sitemap-0.xml.");
}

const currentUrls = [
  ...new Set(
    urlBlocks
      .map(getLoc)
      .filter(Boolean)
  )
].sort();

if (currentUrls.length === 0) {
  fail("Current sitemap contains no valid URLs.");
}

// --------------------------------------------------
// 3. Compare previous and current URLs
// --------------------------------------------------

const previousUrls = readJson(CURRENT_FILE);
const previouslyDeleted = readJson(DELETED_FILE);

const currentSet = new Set(currentUrls);

const newlyDeleted = previousUrls.filter(
  (url) => !currentSet.has(url)
);

// Keep old deleted URLs, add newly deleted URLs,
// and remove URLs that have become live again.
const deletedUrls = [
  ...new Set([
    ...previouslyDeleted,
    ...newlyDeleted
  ])
].filter((url) => !currentSet.has(url)).sort();

// Save updated URL history
writeJson(CURRENT_FILE, currentUrls);
writeJson(DELETED_FILE, deletedUrls);

// --------------------------------------------------
// 4. Separate page and image sitemap entries
// --------------------------------------------------

const pageEntries = [];
const imageEntries = [];

for (const block of urlBlocks) {
  const pageUrl = getLoc(block);

  if (!pageUrl) continue;

  const imageTags =
    block.match(/<image:image\b[^>]*>[\s\S]*?<\/image:image>/gi) || [];

  if (imageTags.length > 0) {
    const updatedImages = imageTags.map((tag) =>
      ensureImageTitleAndCaption(tag, pageUrl)
    );

    imageEntries.push(
      `<url>
<loc>${escapeXml(pageUrl)}</loc>
${updatedImages.join("\n")}
</url>`
    );
  }

  // Remove image tags from the normal page sitemap
  const cleanBlock = block.replace(
    /<image:image\b[^>]*>[\s\S]*?<\/image:image>/gi,
    ""
  );

  pageEntries.push(cleanBlock);
}

// --------------------------------------------------
// 5. Write page sitemap
// --------------------------------------------------

const pageXml = originalXml.replace(
  /<urlset\b[^>]*>[\s\S]*?<\/urlset>/i,
  (root) => {
    const openingTag = root.match(/<urlset\b[^>]*>/i)?.[0];
    return `${openingTag}\n${pageEntries.join("\n")}\n</urlset>`;
  }
);

fs.writeFileSync(PAGE_SITEMAP, pageXml, "utf8");

// --------------------------------------------------
// 6. Write image sitemap
// --------------------------------------------------

const imageXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${imageEntries.join("\n")}
</urlset>`;

fs.writeFileSync(IMAGE_SITEMAP, imageXml, "utf8");

// --------------------------------------------------
// 7. Write deleted page sitemap
// --------------------------------------------------

fs.writeFileSync(
  DELETED_SITEMAP,
  generateDeletedSitemap(deletedUrls),
  "utf8"
);

// --------------------------------------------------
// 8. Add image sitemap to sitemap index
// --------------------------------------------------

if (fs.existsSync(INDEX_SITEMAP)) {
  let indexXml = fs.readFileSync(INDEX_SITEMAP, "utf8");

  // Avoid duplicate image sitemap entries
  indexXml = indexXml.replace(
    new RegExp(
      `<sitemap>\\s*<loc>${SITE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/image-sitemap\\.xml</loc>\\s*</sitemap>`,
      "gi"
    ),
    ""
  );

  indexXml = indexXml.replace(
    /<\/sitemapindex>/i,
    `<sitemap><loc>${SITE_URL}/image-sitemap.xml</loc></sitemap>\n</sitemapindex>`
  );

  fs.writeFileSync(INDEX_SITEMAP, indexXml, "utf8");
} else {
  console.warn("sitemap-index.xml not found; skipped index update.");
}

// --------------------------------------------------
// 9. Copy generated files to Vercel output
// --------------------------------------------------

copyToVercel(PAGE_SITEMAP);
copyToVercel(IMAGE_SITEMAP);
copyToVercel(DELETED_SITEMAP);

if (fs.existsSync(INDEX_SITEMAP)) {
  copyToVercel(INDEX_SITEMAP);
}

// --------------------------------------------------
// 10. Build report
// --------------------------------------------------

console.log("\n==================================");
console.log("SITEMAPS AND URL HISTORY GENERATED");
console.log("==================================");
console.log("Current live URLs:", currentUrls.length);
console.log("Previously known URLs:", previousUrls.length);
console.log("Newly deleted URLs:", newlyDeleted.length);
console.log("Total deleted URLs:", deletedUrls.length);
console.log("Pages with images:", imageEntries.length);
console.log("Total images:", imageEntries.length);
console.log("Page sitemap:", PAGE_SITEMAP);
console.log("Image sitemap:", IMAGE_SITEMAP);
console.log("Deleted sitemap:", DELETED_SITEMAP);
console.log("URL history:", HISTORY_DIR);
console.log("==================================\n");
