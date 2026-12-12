
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import llms from "astro-llms-md";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import {
  automaticMilkCollectionSystem,
  creamSeparatorMachine,
  MilkAnalyzerMachines,
  MilkTestingEquipment,
} from "./src/config/products";

import { siteConfig } from "./src/config/site";
import { spareParts } from "./src/config/spareparts";

// ========================================
// PACKAGE VERSION
// ========================================

const packageData = JSON.parse(
  fs.readFileSync(
    new URL("./package.json", import.meta.url),
    "utf8"
  )
);

// ========================================
// WEBSITE URL
// ========================================

// Remove trailing slash from the website URL.
const SITE_URL = siteConfig.url.replace(/\/+$/, "");
const SITE_ORIGIN = new URL(SITE_URL).origin;

// ========================================
// COMMON SITEMAP LASTMOD
// ========================================

function normalizePath(path) {
  const cleanPath = path
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "");

  return cleanPath || "/";
}

function parseDate(value) {
  if (!value) return undefined;

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  return Number.isNaN(date.getTime())
    ? undefined
    : date;
}

// All sitemap URLs use this one date.
const COMMON_LASTMOD = parseDate(
  siteConfig.lastModified
);

if (!COMMON_LASTMOD) {
  throw new Error(
    "Invalid siteConfig.lastModified. Use YYYY-MM-DD format."
  );
}

// ========================================
// PRODUCT URL VALIDATION
// ========================================

function validateProductUrls(items, categoryPath) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (
      !item ||
      typeof item !== "object" ||
      !item.url
    ) {
      continue;
    }

    try {
      let pathname;

      if (/^https?:\/\//i.test(item.url)) {
        const parsedUrl = new URL(item.url);

        if (parsedUrl.origin !== SITE_ORIGIN) {
          continue;
        }

        pathname = parsedUrl.pathname;
      } else {
        const baseUrl = item.url.startsWith("/")
          ? `${SITE_URL}/`
          : `${SITE_URL}${categoryPath.replace(/\/+$/, "")}/`;

        pathname = new URL(item.url, baseUrl).pathname;
      }

      // Normalize path for consistent URL handling.
      normalizePath(pathname);
    } catch {
      // Ignore invalid product URLs.
    }
  }
}

// ========================================
// PRODUCT CATEGORIES
// ========================================

validateProductUrls(
  automaticMilkCollectionSystem,
  "/automatic-milk-collection-system"
);

validateProductUrls(
  creamSeparatorMachine,
  "/dairy-equipment"
);

validateProductUrls(
  MilkAnalyzerMachines,
  "/milk-analyzer-machines"
);

validateProductUrls(
  MilkTestingEquipment,
  "/milk-testing-equipment"
);

// ========================================
// SPARE PARTS
// ========================================

const sparePartsRoute =
  siteConfig.navItems?.find(
    (item) => item.label === "Spare Parts"
  )?.href || "/milk-testing-machine-spare-parts";

validateProductUrls(
  spareParts,
  sparePartsRoute
);

// ========================================
// ASTRO CONFIGURATION
// ========================================

export default defineConfig({
  // Website origin without trailing slash.
  site: SITE_URL,

  // Generate URLs without trailing slash.
  trailingSlash: "never",

  // Keep file-based output.
  // Vercel cleanUrls will serve HTML pages
  // without showing .html in public URLs.
  build: {
    format: "file",
  },

  // ======================================
  // ASTRO INTEGRATIONS
  // ======================================

  integrations: [
    react(),

    sitemap({
      filter: (page) => {
        const pathname = normalizePath(
          new URL(page).pathname
        );

        // Exclude Google verification file.
        return (
          pathname !==
          "/googlebfb8d557a6978b01.html"
        );
      },

      serialize(item) {
        return {
          ...item,
          lastmod: COMMON_LASTMOD,
        };
      },
    }),

    // LLM files configuration.
    llms({
      exclude: [
        "googlebfb8d557a6978b01",
        "googlebfb8d557a6978b01.html",
      ],
    }),
  ],

  // ======================================
  // VITE CONFIGURATION
  // ======================================

  vite: {
    plugins: [
      tailwindcss(),
    ],

    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "lucide-react",
      ],
    },

    build: {
      chunkSizeWarningLimit: 1500,
      sourcemap: false,
      cssMinify: true,
    },

    define: {
      __BUILD_VERSION__: JSON.stringify(
        packageData.version
      ),
    },

    resolve: {
      alias: {
        "@": fileURLToPath(
          new URL("./src", import.meta.url)
        ),
      },
    },
  },

  // ======================================
  // IMAGE CONFIGURATION
  // ======================================

  image: {
    domains: [
      "res.cloudinary.com",
    ],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dddhtbuzs/**",
      },
    ],
  },
});
