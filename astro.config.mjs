
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import llms from "astro-llms-md";
import fs from "node:fs";

// ========================================
// PRODUCT DATA IMPORTS
// ========================================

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

  const date =
    value instanceof Date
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

        // Only allow this website's URLs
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
// AUTOMATIC MILK COLLECTION SYSTEM
// ========================================

addLastmod(
  automaticMilkCollectionSystem,
  "/automatic-milk-collection-system"
);

// ========================================
// CREAM SEPARATOR / DAIRY EQUIPMENT
// ========================================

addLastmod(
  creamSeparatorMachine,
  "/dairy-equipment"
);

// ========================================
// MILK ANALYZER MACHINES
// ========================================

addLastmod(
  MilkAnalyzerMachines,
  "/milk-analyzer-machines"
);

// ========================================
// MILK TESTING EQUIPMENT
// ========================================

addLastmod(
  MilkTestingEquipment,
  "/milk-testing-equipment"
);

// ========================================
// SPARE PARTS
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
// ASTRO + VITE CONFIGURATION
// ========================================

export default defineConfig({

  // ======================================
  // WEBSITE URL
  // ======================================

  site: SITE_URL,

  // Clean URLs
  trailingSlash: "never",

  // ======================================
  // BUILD CONFIGURATION
  // ======================================

  build: {
    format: "file",
  },

  // ======================================
  // ASTRO INTEGRATIONS
  // ======================================

  integrations: [

    // React 19 Integration
    react(),

    // Automatic XML Sitemap
    sitemap({

      serialize(item) {
        const pathname = normalizePath(
          new URL(item.url).pathname
        );

        // Product updatedAt priority
        const productDate =
          productLastmod.get(pathname);

        // Existing Astro lastmod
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

    // Tailwind CSS 4
    plugins: [
      tailwindcss(),
    ],

    // Development dependency optimization
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "lucide-react",
      ],
    },

    // Production build
    build: {
      chunkSizeWarningLimit: 1000,
      sourcemap: false,
      cssMinify: true,
    },

    // Build version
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
