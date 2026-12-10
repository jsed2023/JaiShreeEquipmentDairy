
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
// PRODUCT LASTMOD MAP
// ========================================

const productLastmod = new Map<string, Date>();

// ========================================
// NORMALIZE URL PATH
// ========================================

function normalizePath(path: string): string {
  const cleanPath = path
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "");

  return cleanPath || "/";
}

// ========================================
// SAFE DATE PARSER
// ========================================

function parseDate(value: unknown): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value as string);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date;
}

// ========================================
// ADD PRODUCT LASTMOD DATES
// ========================================

function addLastmod(
  items: unknown,
  categoryPath: string
): void {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;

    const product = item as {
      url?: string;
      updatedAt?: string;
    };

    if (!product.url || !product.updatedAt) continue;

    let pathname: string;

    try {
      if (
        product.url.startsWith("http://") ||
        product.url.startsWith("https://")
      ) {
        pathname = new URL(product.url).pathname;
      } else if (product.url.startsWith("/")) {
        pathname = new URL(product.url, SITE_URL).pathname;
      } else {
        const categoryBase =
          `${SITE_URL}${categoryPath.replace(/\/+$/, "")}/`;

        pathname = new URL(
          product.url,
          categoryBase
        ).pathname;
      }
    } catch {
      continue;
    }

    const updatedDate = parseDate(product.updatedAt);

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
// DAIRY EQUIPMENT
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
// ASTRO CONFIGURATION
// ========================================

export default defineConfig({
  // Website base URL
  site: SITE_URL,

  // Clean URLs without trailing slash
  trailingSlash: "never",

  // Static build format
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

        // Product-specific updatedAt takes priority
        const productDate = productLastmod.get(pathname);

        // Preserve Astro-generated lastmod when available
        const lastmod =
          productDate ||
          parseDate(item.lastmod);

        return {
          ...item,
          ...(lastmod ? { lastmod } : {}),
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
