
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

// Package version
const packageData = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

// Website URL
const SITE_URL = siteConfig.url.replace(/\/+$/, "");

// Fallback date for all sitemap pages
const SITE_LASTMOD = new Date(siteConfig.updatedAt);

// Spare Parts category route
const sparePartsRoute =
  siteConfig.navItems.find(
    (item) => item.label === "Spare Parts"
  )?.href || "/milk-testing-machine-spare-parts";

// Product lastmod map
const productLastmod = new Map();

// Normalize URL path
function normalizePath(path) {
  return (
    path
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "") || "/"
  );
}

// Add product-specific lastmod dates
function addLastmod(items, categoryPath) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (!item || !item.updatedAt || !item.url) continue;

    const itemUrl = item.url;
    let pathname;

    if (
      itemUrl.startsWith("http://") ||
      itemUrl.startsWith("https://")
    ) {
      pathname = new URL(itemUrl).pathname;
    } else if (itemUrl.startsWith("/")) {
      pathname = itemUrl;
    } else {
      pathname = `${categoryPath}/${itemUrl}`;
    }

    const date = new Date(item.updatedAt);

    if (Number.isNaN(date.getTime())) continue;

    productLastmod.set(
      normalizePath(pathname),
      date.toISOString()
    );
  }
}

// Product category dates
addLastmod(
  automaticMilkCollectionSystem,
  "/automatic-milk-collection-system"
);

addLastmod(creamSeparatorMachine, "/dairy-equipment");

addLastmod(
  MilkAnalyzerMachines,
  "/milk-analyzer-machines"
);

addLastmod(
  MilkTestingEquipment,
  "/milk-testing-equipment"
);

addLastmod(spareParts, sparePartsRoute);

// Astro configuration
export default defineConfig({
  site: SITE_URL,

  trailingSlash: "never",

  build: {
    format: "file",
  },

  integrations: [
    react(),

    sitemap({
      serialize(item) {
        const pathname = normalizePath(
          new URL(item.url).pathname
        );

        // Product-specific date takes priority
        const productDate = productLastmod.get(pathname);

        // Otherwise use existing sitemap date or site date
        const lastmod =
          productDate ||
          item.lastmod ||
          (
            !Number.isNaN(SITE_LASTMOD.getTime())
              ? SITE_LASTMOD.toISOString()
              : undefined
          );

        return {
          ...item,
          ...(lastmod ? { lastmod } : {}),
        };
      },
    }),

    llms(),
  ],

  vite: {
    plugins: [tailwindcss()],

    build: {
      chunkSizeWarningLimit: 1000,
    },

    define: {
      __BUILD_VERSION__: JSON.stringify(packageData.version),
    },
  },

  image: {
    domains: ["res.cloudinary.com"],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dddhtbuzs/**",
      },
    ],
  },
});
