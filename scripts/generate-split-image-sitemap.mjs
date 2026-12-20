
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    ".."
);

const DIST = path.join(ROOT, "dist", "client");

const VERCEL_STATIC = path.join(
    ROOT,
    ".vercel",
    "output",
    "static"
);

const PAGE_SITEMAP = path.join(DIST, "sitemap-0.xml");
const IMAGE_SITEMAP = path.join(DIST, "image-sitemap.xml");
const INDEX_SITEMAP = path.join(DIST, "sitemap-index.xml");
const DELETED_SITEMAP = path.join(DIST, "deleted-page-sitemap.xml");

const SITE_URL = (
    process.env.SITE_URL ||
    "https://jaishreeequipmentdairy.co.in"
).replace(/\/+$/, "");

const SITE_ORIGIN = new URL(SITE_URL).origin;

function fail(message) {
    console.error(`ERROR: ${message}`);
    process.exit(1);
}

function escapeXml(value) {
    return String(value)
        .replace(/&amp;/g, "&")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function decodeXml(value) {
    return value
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&");
}

function normalizeUrl(value) {
    try {
        const url = new URL(decodeXml(value.trim()), SITE_URL);

        if (url.origin !== SITE_ORIGIN) {
            return null;
        }

        url.hash = "";
        return url.href;
    } catch {
        return null;
    }
}

function extractLocs(xml) {
    return [
        ...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)
    ]
        .map(match => normalizeUrl(match[1]))
        .filter(Boolean);
}

async function fetchXml(url) {
    let response;

    try {
        response = await fetch(url, {
            headers: {
                "User-Agent": "JaiShreeEquipmentDairy-Sitemap-Tracker/1.0"
            },
            signal: AbortSignal.timeout(15000)
        });
    } catch (error) {
        fail(`Could not fetch ${url}: ${error.message}`);
    }

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        fail(`HTTP ${response.status} while fetching ${url}`);
    }

    return await response.text();
}

// Previous live sitemap se URLs collect karna.
async function getPreviousLiveUrls() {
    console.log("Reading previous live sitemap...");

    const indexXml = await fetchXml(
        `${SITE_URL}/sitemap-index.xml`
    );

    if (!indexXml) {
        console.log("Previous sitemap index not found. Starting baseline.");
        return [];
    }

    const sitemapUrls = extractLocs(indexXml);

    const pageSitemapUrl = sitemapUrls.find(
        url => new URL(url).pathname.endsWith("/sitemap-0.xml")
    );

    if (!pageSitemapUrl) {
        fail("Previous sitemap index does not contain sitemap-0.xml");
    }

    const pageXml = await fetchXml(pageSitemapUrl);

    if (!pageXml) {
        fail("Previous page sitemap returned 404.");
    }

    return extractLocs(pageXml);
}

// Previous deleted URLs preserve karna.
async function getPreviouslyDeletedUrls() {
    console.log("Reading previous deleted URL history...");

    const xml = await fetchXml(
        `${SITE_URL}/deleted-page-sitemap.xml`
    );

    if (!xml) {
        return [];
    }

    return extractLocs(xml);
}

// XML URL entries generate karna.
function generateUrlset(urls) {
    const entries = urls
        .sort()
        .map(url => `  <url><loc>${escapeXml(url)}</loc></url>`)
        .join("\n");

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

// Image title aur caption ensure karna.
function ensureImageTitleAndCaption(imageBlock) {
    const titleMatch = imageBlock.match(
        /<image:title>([\s\S]*?)<\/image:title>/i
    );

    const captionMatch = imageBlock.match(
        /<image:caption>([\s\S]*?)<\/image:caption>/i
    );

    const title = titleMatch
        ? titleMatch[1].trim()
        : "Jai Shree Equipment Dairy Image";

    let updated = imageBlock;

    if (!titleMatch) {
        updated = updated.replace(
            /<\/image:loc>/i,
            `</image:loc>\n<image:title>${escapeXml(title)}</image:title>`
        );
    }

    if (!captionMatch) {
        updated = updated.replace(
            /<\/image:title>/i,
            `</image:title>\n<image:caption>${escapeXml(title)}</image:caption>`
        );
    }

    return updated;
}

async function main() {
    // Required files check.
    if (!fs.existsSync(PAGE_SITEMAP)) {
        fail("dist/client/sitemap-0.xml not found.");
    }

    if (!fs.existsSync(INDEX_SITEMAP)) {
        fail("dist/client/sitemap-index.xml not found.");
    }

    // Previous production URLs read.
    const previousUrls = await getPreviousLiveUrls();

    // Previous deleted history read.
    const previouslyDeleted = await getPreviouslyDeletedUrls();

    // Current build sitemap read.
    const originalXml = fs.readFileSync(
        PAGE_SITEMAP,
        "utf8"
    );

    const currentUrls = extractLocs(originalXml);
    const currentUrlSet = new Set(currentUrls);

    // Previous URLs jo ab current sitemap mein nahi hain.
    const newlyDeleted = previousUrls.filter(
        url => !currentUrlSet.has(url)
    );

    // Deleted history preserve + new deletions add.
    const deletedSet = new Set([
        ...previouslyDeleted,
        ...newlyDeleted
    ]);

    // Agar koi deleted URL dobara active ho gaya toh remove.
    for (const url of currentUrlSet) {
        deletedSet.delete(url);
    }

    const deletedUrls = [...deletedSet].sort();

    // Image sitemap entries extract karna.
    const imagePageEntries = [];

    let totalImages = 0;
    let totalPagesWithImages = 0;

    const pageXml = originalXml.replace(
        /<url\b[^>]*>[\s\S]*?<\/url>/gi,
        urlBlock => {
            const loc = urlBlock.match(
                /<loc>([\s\S]*?)<\/loc>/i
            );

            const images = (
                urlBlock.match(
                    /<image:image\b[^>]*>[\s\S]*?<\/image:image>/gi
                ) || []
            ).map(ensureImageTitleAndCaption);

            if (loc && images.length > 0) {
                imagePageEntries.push(
                    `<url>
${loc[0]}
${images.join("\n")}
</url>`
                );

                totalImages += images.length;
                totalPagesWithImages++;
            }

            return urlBlock
                .replace(
                    /<image:image\b[^>]*>[\s\S]*?<\/image:image>/gi,
                    ""
                )
                .replace(
                    /<image:image\b[^>]*\/>/gi,
                    ""
                );
        }
    );

    if (totalImages === 0) {
        fail("No image tags found. Sitemap generation stopped.");
    }

    // Page-only sitemap save.
    fs.writeFileSync(
        PAGE_SITEMAP,
        pageXml,
        "utf8"
    );

    // Image sitemap generate.
    const imageXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${imagePageEntries.join("\n")}
</urlset>
`;

    fs.writeFileSync(
        IMAGE_SITEMAP,
        imageXml,
        "utf8"
    );

    // Deleted page sitemap generate.
    fs.writeFileSync(
        DELETED_SITEMAP,
        generateUrlset(deletedUrls),
        "utf8"
    );

    // Main sitemap index update.
    let indexXml = fs.readFileSync(
        INDEX_SITEMAP,
        "utf8"
    );

    const imageSitemapUrl =
        `${SITE_URL}/image-sitemap.xml`;

    if (!indexXml.includes(imageSitemapUrl)) {
        if (!/<\/sitemapindex>/i.test(indexXml)) {
            fail("Invalid sitemap-index.xml");
        }

        const sitemapEntry = `
  <sitemap>
    <loc>${escapeXml(imageSitemapUrl)}</loc>
  </sitemap>`;

        indexXml = indexXml.replace(
            /<\/sitemapindex>/i,
            `${sitemapEntry}\n</sitemapindex>`
        );

        fs.writeFileSync(
            INDEX_SITEMAP,
            indexXml,
            "utf8"
        );
    }

    // Vercel output check.
    if (!fs.existsSync(VERCEL_STATIC)) {
        fail(".vercel/output/static directory not found.");
    }

    // Updated sitemap files Vercel output mein copy karna.
    for (const file of [
        PAGE_SITEMAP,
        IMAGE_SITEMAP,
        INDEX_SITEMAP,
        DELETED_SITEMAP
    ]) {
        fs.copyFileSync(
            file,
            path.join(VERCEL_STATIC, path.basename(file))
        );
    }

    console.log("--------------------------------");
    console.log("AUTOMATIC URL TRACKING COMPLETE");
    console.log("--------------------------------");
    console.log("Previous URLs:", previousUrls.length);
    console.log("Current URLs:", currentUrls.length);
    console.log("Newly deleted URLs:", newlyDeleted.length);
    console.log("Total deleted URLs:", deletedUrls.length);
    console.log("Pages with images:", totalPagesWithImages);
    console.log("Total images:", totalImages);
    console.log("Vercel static output updated.");
    console.log("--------------------------------");
}

main().catch(error => {
    console.error("SITEMAP TRACKING FAILED:", error);
    process.exit(1);
});
