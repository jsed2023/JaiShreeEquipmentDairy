
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import llms from "astro-llms-md";
import fs from "node:fs";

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

const SITE_URL = siteConfig.url.replace(/\/+$/, "");

// ========================================
// SITEMAP LASTMOD MAP
// ========================================

const productLastmod = new Map();

// ========================================
// NORMALIZE URL PATH
// ========================================

function normalizePath(path) {
  const cleanPath = path
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "");

  return cleanPath || "/";
}

// ========================================
// SAFE DATE PARSER
// ========================================

function parseDate(value) {
  if (!value) return undefined;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date;
}

// ========================================
// ADD PRODUCT LASTMOD DATES
// ========================================

function addLastmod(items, categoryPath) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;

    if (!item.url || !item.updatedAt) continue;

    let pathname;

    try {
      if (
        item.url.startsWith("http://") ||
        item.url.startsWith("https://")
      ) {
        const productUrl = new URL(item.url);

        // Only include URLs from this website
        if (productUrl.origin !== SITE_URL) continue;

        pathname = productUrl.pathname;
      } else if (item.url.startsWith("/")) {
        pathname = new URL(
          item.url,
          `${SITE_URL}/`
        ).pathname;
      } else {
        const categoryBase =
          `${SITE_URL}${categoryPath.replace(/\/+$/, "")}/`;

        pathname = new URL(
          item.url,
          categoryBase
        ).pathname;
      }
    } catch {
      continue;
    }

    const updatedDate = parseDate(item.updatedAt);

    if (!updatedDate) continue;

    productLastmod.set(
      normalizePath(pathname),
      updatedDate
    );
  }
}

// ========================================
// PRODUCT CATEGORY LASTMOD DATES
// ========================================

// Automatic Milk Collection System
addLastmod(
  automaticMilkCollectionSystem,
  "/automatic-milk-collection-system"
);

// Cream Separator and Dairy Equipment
addLastmod(
  creamSeparatorMachine,
  "/dairy-equipment"
);

// Milk Analyzer Machines
addLastmod(
  MilkAnalyzerMachines,
  "/milk-analyzer-machines"
);

// Milk Testing Equipment
addLastmod(
  MilkTestingEquipment,
  "/milk-testing-equipment"
);

// Spare Parts
const sparePartsRoute =
  siteConfig.navItems.find(
    (item) => item.label === "Spare Parts"
  )?.href || "/milk-testing-machine-spare-parts";

addLastmod(
  spareParts,
  sparePartsRoute
);

// ========================================
// ASTRO CONFIGURATION
// ========================================

export default defineConfig({
  // Website URL
  site: SITE_URL,

  // Clean URLs without trailing slash
  trailingSlash: "never",

  // Static build
  build: {
    format: "file",
  },

  // ======================================
  // INTEGRATIONS
  // ======================================

  integrations: [
    react(),

    // ====================================
    // XML SITEMAP
    // ====================================

    sitemap({
      serialize(item) {
        const pathname = normalizePath(
          new URL(item.url).pathname
        );

        // Product-specific updatedAt priority
        const productDate = productLastmod.get(pathname);

        // Preserve Astro-generated date if available
        const existingDate = parseDate(item.lastmod);

        const lastmod =
          productDate || existingDate;

        return {
          ...item,
          ...(lastmod
            ? { lastmod: lastmod.toISOString() }
            : {}),
        };
      },
    }),

    // ====================================
    // LLMS.MD
    // ====================================

    llms(),
  ],

  // ======================================
  // VITE CONFIGURATION
  // ======================================

  vite: {
    plugins: [
      tailwindcss(),
    ],

    build: {
      chunkSizeWarningLimit: 1000,
    },

    define: {
      __BUILD_VERSION__: JSON.stringify(
        packageData.version
      ),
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
