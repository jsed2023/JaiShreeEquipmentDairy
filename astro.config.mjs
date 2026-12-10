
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
// WEBSITE CONFIGURATION
// ========================================

const SITE_URL = siteConfig.url.replace(/\/+$/, "");
const SITE_ORIGIN = new URL(SITE_URL).origin;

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

  const date = value instanceof Date
    ? value
    : new Date(value);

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
    if (
      !item ||
      typeof item !== "object" ||
      !item.url ||
      !item.updatedAt
    ) {
      continue;
    }

    let pathname;

    try {
      if (/^https?:\/\//i.test(item.url)) {
        const productUrl = new URL(item.url);

        // Only website URLs
        if (productUrl.origin !== SITE_ORIGIN) {
          continue;
        }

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
// PRODUCT LASTMOD REGISTRATION
// ========================================

addLastmod(
  automaticMilkCollectionSystem,
  "/automatic-milk-collection-system"
);

addLastmod(
  creamSeparatorMachine,
  "/dairy-equipment"
);

addLastmod(
  MilkAnalyzerMachines,
  "/milk-analyzer-machines"
);

addLastmod(
  MilkTestingEquipment,
  "/milk-testing-equipment"
);

// ========================================
// SPARE PARTS LASTMOD
// ========================================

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
  // Official website URL
  site: SITE_URL,

  // Clean URL configuration
  trailingSlash: "never",

  // Static website build
  build: {
    format: "file",
  },

  // ======================================
  // ASTRO INTEGRATIONS
  // ======================================

  integrations: [
    react(),

    // XML Sitemap
    sitemap({
      serialize(item) {
        const pathname = normalizePath(
          new URL(item.url).pathname
        );

        const productDate =
          productLastmod.get(pathname);

        const existingDate =
          parseDate(item.lastmod);

        const lastmod =
          productDate || existingDate;

        return {
          ...item,
          ...(lastmod ? { lastmod } : {}),
        };
      },
    }),

    // LLM Discovery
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
      sourcemap: false,
      cssMinify: true,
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
