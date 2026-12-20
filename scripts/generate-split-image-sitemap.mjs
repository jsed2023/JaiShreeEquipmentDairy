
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

const PAGE_SITEMAP = path.join(
    DIST,
    "sitemap-0.xml"
);

const IMAGE_SITEMAP = path.join(
    DIST,
    "image-sitemap.xml"
);

const INDEX_SITEMAP = path.join(
    DIST,
    "sitemap-index.xml"
);

const SITE_URL = (
    process.env.SITE_URL ||
    "https://jaishreeequipmentdairy.co.in"
).replace(/\/+$/, "");

function fail(message) {
    console.error(`ERROR: ${message}`);
    process.exit(1);
}

// XML special characters escape karna.
function escapeXml(value) {
    return String(value)
        .replace(/&amp;/g, "&")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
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

// Required files check.
if (!fs.existsSync(PAGE_SITEMAP)) {
    fail("dist/client/sitemap-0.xml not found.");
}

if (!fs.existsSync(INDEX_SITEMAP)) {
    fail("dist/client/sitemap-index.xml not found.");
}

// Original sitemap read.
const originalXml = fs.readFileSync(
    PAGE_SITEMAP,
    "utf8"
);

const imagePageEntries = [];

let totalImages = 0;
let totalPagesWithImages = 0;

// Image sitemap entries extract karna.
const pageXml = originalXml.replace(
    /<url\b[^>]*>[\s\S]*?<\/url>/gi,
    (urlBlock) => {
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

        // Page sitemap se image tags remove karna.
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
    fail(
        "No image tags found. Original page sitemap has not been modified."
    );
}

// Page-only sitemap save.
fs.writeFileSync(
    PAGE_SITEMAP,
    pageXml,
    "utf8"
);

// Separate image sitemap generate.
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

// Sitemap index update.
let indexXml = fs.readFileSync(
    INDEX_SITEMAP,
    "utf8"
);

const imageSitemapUrl =
    `${SITE_URL}/image-sitemap.xml`;

if (!indexXml.includes(imageSitemapUrl)) {
    const sitemapEntry = `
  <sitemap>
    <loc>${escapeXml(imageSitemapUrl)}</loc>
  </sitemap>`;

    if (!/<\/sitemapindex>/i.test(indexXml)) {
        fail("Invalid sitemap-index.xml: closing sitemapindex tag missing.");
    }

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

// Vercel static output mein image sitemap copy karna.
if (!fs.existsSync(VERCEL_STATIC)) {
    fail(".vercel/output/static directory not found.");
}

fs.copyFileSync(
    IMAGE_SITEMAP,
    path.join(VERCEL_STATIC, "image-sitemap.xml")
);

// Final output.
console.log("--------------------------------");
console.log("SPLIT SITEMAPS GENERATED");
console.log("--------------------------------");
console.log("Pages with images:", totalPagesWithImages);
console.log("Total images:", totalImages);
console.log("Page sitemap:", PAGE_SITEMAP);
console.log("Image sitemap:", IMAGE_SITEMAP);
console.log("Sitemap index:", INDEX_SITEMAP);
console.log(
    "Vercel image sitemap:",
    path.join(VERCEL_STATIC, "image-sitemap.xml")
);
console.log("--------------------------------");
