
import type { APIRoute } from "astro";

import {
  MilkTestingEquipment,
  creamSeparatorMachine,
  automaticMilkCollectionSystem,
  MilkAnalyzerMachines,
} from "@/config/products";

import { rajasthanLocations } from "@/lib/rajasthan-locations";
import { spareParts } from "@/config/spareparts";

const BASE_URL = "https://jaishreeequipmentdairy.co.in";

type SitemapEntry = {
  url: string;
  lastModified: Date;
};

function cleanSegment(value: unknown): string {
  if (typeof value !== "string") return "";

  return value.trim().replace(/^\/+|\/+$/g, "");
}

function normalizePath(path: string): string {
  const cleaned = path.trim().replace(/^\/+|\/+$/g, "");
  return cleaned ? `/${cleaned}` : "";
}

function buildUrl(path: string): string {
  return `${BASE_URL}${normalizePath(path)}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = () => {
  const entries: SitemapEntry[] = [];
  const addedUrls = new Set<string>();

  // AUTOMATIC CURRENT DATE AND TIME
  const CURRENT_DATE_TIME = new Date();

  const addUrl = (path: string): void => {
    if (!path) return;

    const url = buildUrl(path);

    if (addedUrls.has(url)) return;

    addedUrls.add(url);

    entries.push({
      url,
      lastModified: CURRENT_DATE_TIME,
    });
  };

  // HOME PAGE
  addUrl("/");

  // STATIC PAGES
  const staticPages = [
    "/about",
    "/contact",
    "/services",
    "/gallery",
    "/testimonials",
    "/locations",
    "/categories",
    "/milestones",
    "/milk-rate-chart",
  ];

  staticPages.forEach(addUrl);

  // MAIN CATEGORY PAGES
  const categoryPages = [
    "/dairy-equipment",
    "/milk-testing-equipment",
    "/milk-analyzer-machines",
    "/milk-testing-machine-spare-parts",
    "/automatic-milk-collection-system",
    
  ];

  categoryPages.forEach(addUrl);

  // AUTOMATIC MILK COLLECTION SYSTEM
  automaticMilkCollectionSystem.forEach((product) => {
    const slug = cleanSegment(product?.url);

    if (!slug) return;

    addUrl(`/automatic-milk-collection-system/${slug}`);
  });

  // DAIRY EQUIPMENT
  creamSeparatorMachine.forEach((product) => {
    const slug = cleanSegment(product?.url);

    if (!slug) return;

    addUrl(`/dairy-equipment/${slug}`);
  });

  // MILK TESTING EQUIPMENT
  MilkTestingEquipment.forEach((product) => {
    const slug = cleanSegment(product?.url);

    if (!slug) return;

    addUrl(`/milk-testing-equipment/${slug}`);
  });

  // MILK ANALYZER MACHINES
  MilkAnalyzerMachines.forEach((product) => {
    const slug = cleanSegment(product?.url);

    if (!slug) return;

    addUrl(`/milk-analyzer-machines/${slug}`);
  });

  // SPARE PARTS
  spareParts.forEach((product) => {
    const name =
      typeof product?.name === "string" ? product.name : "";

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!slug) return;

    addUrl(`/milk-testing-machine-spare-parts/${slug}`);
  });

  // RAJASTHAN LOCATION PAGES
  rajasthanLocations.forEach((location) => {
    const slug = cleanSegment(location?.slug);

    if (!slug) return;

    addUrl(`/milk-analyzer-${slug}`);
  });

  // GENERATE XML
  const xmlUrls = entries
    .map((entry) => {
      return `  <url>
    <loc>${escapeXml(entry.url)}</loc>
    <lastmod>${entry.lastModified.toISOString()}</lastmod>
  </url>`;
    })
    .join("\n");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`;

  return new Response(sitemapXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
};
