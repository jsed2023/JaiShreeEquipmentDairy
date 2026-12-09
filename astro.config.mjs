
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
import { SparePart } from "./src/config/spareparts";

// Package version
const packageData = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

// Website URL
const SITE_URL = siteConfig.url.replace(/\/+$/, "");

// Spare Parts category route
const sparePartsRoute =
  siteConfig.navItems.find(
    (item) => item.label === "Spare Parts"
  )?.href || "/milk-testing-machine-spare-parts";

// Store page URL and last modified date
const productLastmod = new Map();

// Normalize URL path
function normalizePath(path) {
  return path
    .split("?")[0]
    .split("#")[0]
    .replace(/\/+$/, "") || "/";
}

// Add products to lastmod map
function addLastmod(items, categoryPath) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (!item || !item.updatedAt) continue;

    const itemUrl = item.url || item.href;

    if (!itemUrl) continue;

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

// Product category routes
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

// Spare Parts data
// Supports an array or an object containing product records.
const sparePartItems = Array.isArray(SparePart)
  ? SparePart
  : Object.values(SparePart || {}).flatMap((value) =>
      Array.isArray(value) ? value : [value]
    );

addLastmod(sparePartItems, sparePartsRoute);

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

        const updatedAt = productLastmod.get(pathname);

        if (updatedAt) {
          return {
            ...item,
            lastmod: updatedAt,
          };
        }

        return item;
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
