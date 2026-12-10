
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

const SITE_URL = siteConfig.url.replace(/\/+$/, "");
const SITE_ORIGIN = new URL(SITE_URL).origin;

// ========================================
// SITEMAP LASTMOD
// ========================================

const productLastmod = new Map();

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

// ========================================
// PRODUCT LASTMOD HELPER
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

      const updatedDate = parseDate(item.updatedAt);

      if (updatedDate) {
        productLastmod.set(
          normalizePath(pathname),
          updatedDate
        );
      }
    } catch {
      // Ignore invalid product URLs
    }
  }
}

// ========================================
// PRODUCT CATEGORIES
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
// SPARE PARTS
// ========================================

const sparePartsRoute =
  siteConfig.navItems?.find(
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

  site: SITE_URL,

  trailingSlash: "never",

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

        // Exclude Google verification file
        return !pathname.startsWith(
          "googlebfb8d557a6978b01"
        );
      },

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

    llms(),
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
        "@": fileURLToPath(new URL("./src", import.meta.url)),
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
