
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import llms from "astro-llms-md";
import fs from "node:fs";
import path from "node:path";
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
// PROJECT ROOT
// ========================================

const PROJECT_ROOT = fileURLToPath(
  new URL(".", import.meta.url)
);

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
// LASTMOD MAPS
// ========================================

const productLastmod = new Map();
const staticLastmod = new Map();

function normalizePath(urlPath) {
  const cleanPath = urlPath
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
// STATIC PAGE LASTMOD
// ========================================

function getStaticPageLastmod() {
  const pagesDirectory = path.join(
    PROJECT_ROOT,
    "src",
    "pages"
  );

  if (!fs.existsSync(pagesDirectory)) return;

  const supportedExtensions = [
    ".astro",
    ".html",
    ".md",
    ".mdx",
  ];

  function scanDirectory(directory) {
    const entries = fs.readdirSync(directory, {
      withFileTypes: true,
    });

    for (const entry of entries) {
      const fullPath = path.join(
        directory,
        entry.name
      );

      if (entry.isDirectory()) {
        scanDirectory(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;

      const extension = path.extname(entry.name);

      if (!supportedExtensions.includes(extension)) {
        continue;
      }

      let relativePath = path.relative(
        pagesDirectory,
        fullPath
      ).replace(/\\/g, "/");

      const routeParts = relativePath.split("/");

      // Ignore private routes
      if (
        routeParts.some(
          (part) => part.startsWith("_")
        )
      ) {
        continue;
      }

      let routePath = relativePath.replace(
        /\.(astro|html|md|mdx)$/i,
        ""
      );

      // Ignore dynamic routes here.
      if (
        routePath
          .split("/")
          .some((part) => part.startsWith("["))
      ) {
        continue;
      }

      // index.astro -> /
      if (
        routePath === "index" ||
        routePath.endsWith("/index")
      ) {
        routePath = routePath.replace(/\/index$/, "");
      }

      const pathname = normalizePath(
        `/${routePath}`
      );

      const stats = fs.statSync(fullPath);

      staticLastmod.set(
        pathname,
        stats.mtime
      );
    }
  }

  scanDirectory(pagesDirectory);
}

// ========================================
// SITE CONFIG NAVIGATION URLS
// ========================================

const siteConfigPages = new Set();

function collectSiteConfigPages(items) {
  if (!Array.isArray(items)) return;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;

    if (typeof item.href === "string") {
      try {
        const url = new URL(item.href, SITE_URL);

        if (url.origin === SITE_ORIGIN) {
          siteConfigPages.add(
            normalizePath(url.pathname)
          );
        }
      } catch {
        // Ignore invalid URLs
      }
    }

    // Nested navigation
    if (Array.isArray(item.children)) {
      collectSiteConfigPages(item.children);
    }

    if (Array.isArray(item.items)) {
      collectSiteConfigPages(item.items);
    }
  }
}

// Collect navigation pages
collectSiteConfigPages(siteConfig.navItems);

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
// COLLECT STATIC PAGE DATES
// ========================================

getStaticPageLastmod();

// ========================================
// ASTRO CONFIGURATION
// ========================================

export default defineConfig({
  site: SITE_URL,

  trailingSlash: "never",

  build: {
    format: "file",
  },

  integrations: [
    react(),

    sitemap({
      filter: (page) => {
        const pathname = normalizePath(
          new URL(page).pathname
        );

        return pathname !==
          "/googlebfb8d557a6978b01.html";
      },

      serialize(item) {
        const pathname = normalizePath(
          new URL(item.url).pathname
        );

        const productDate =
          productLastmod.get(pathname);

        const staticDate =
          staticLastmod.get(pathname);

        const existingDate =
          parseDate(item.lastmod);

        const lastmod =
          productDate ||
          staticDate ||
          existingDate;

        return {
          ...item,
          ...(lastmod ? { lastmod } : {}),
        };
      },
    }),

    llms(),
  ],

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
