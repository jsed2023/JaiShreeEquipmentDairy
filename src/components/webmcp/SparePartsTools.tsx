
import { useWebMCP } from "use-webmcp-tool";
import type { SparePart } from "@/types";
import { WEBSITE_URL } from "@/config/webmcp";

type Props = {
  spareParts: SparePart[];
};

type SearchInput = {
  query: string;
  category?: string;
};

type DetailsInput = {
  sparePartSlug: string;
};

function searchMatches(text: string, query: string) {
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const normalized = text.toLowerCase();

  return words.every((word) => normalized.includes(word));
}

export default function SparePartsTools({ spareParts }: Props) {

  // TOOL 1: Search spare parts
  useWebMCP({
    name: "search_spare_parts",

    description:
      "Search Jai Shree Equipment Dairy's spare parts catalogue by name, SKU, model, brand, keyword or category. Use when customers want replacement parts or components.",

    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          minLength: 1,
          maxLength: 200,
          description: "Spare part name, SKU, model or search keyword.",
        },
        category: {
          type: "string",
          maxLength: 150,
          description: "Optional spare parts category.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },

    annotations: {
      readOnlyHint: true,
    },

    execute: async ({ query, category }: SearchInput) => {
      if (typeof query !== "string" || !query.trim()) {
        return {
          success: false,
          error: "Please provide a spare part search query.",
        };
      }

      const matches = spareParts
        .filter((part) => {
          const searchableText = [
            part.name,
            part.url,
            part.sku,
            part.category,
            part.description,
            ...(part.keywords || []),
            ...(part.keyFeatures || []),
          ]
            .filter(
              (value): value is string =>
                typeof value === "string"
            )
            .join(" ");

          const matchesCategory =
            !category ||
            part.category.toLowerCase() === category.toLowerCase();

          return (
            matchesCategory &&
            searchMatches(searchableText, query)
          );
        })
        .slice(0, 20)
        .map((part) => ({
          id: part.id,
          name: part.name,
          slug: part.url,
          sku: part.sku,
          price: part.price,
          category: part.category,
          stockStatus: part.stockStatus,
          warranty: part.warranty,
          photo: part.photo,
          description: part.description,
        }));

      return {
        success: true,
        totalResults: matches.length,
        spareParts: matches,
        message: matches.length
          ? "Matching spare parts found."
          : "No matching spare parts found.",
      };
    },

    onError: (error) => {
      console.error("WebMCP spare parts search error:", error);
    },
  });

  // TOOL 2: Spare part details
  useWebMCP({
    name: "get_spare_part_details",

    description:
      "Retrieve complete information about a specific Jai Shree Equipment Dairy spare part, including SKU, price, stock, warranty, specifications and features.",

    inputSchema: {
      type: "object",
      properties: {
        sparePartSlug: {
          type: "string",
          minLength: 1,
          maxLength: 200,
          description:
            "Exact spare part URL slug obtained from search_spare_parts.",
        },
      },
      required: ["sparePartSlug"],
      additionalProperties: false,
    },

    annotations: {
      readOnlyHint: true,
    },

    execute: async ({ sparePartSlug }: DetailsInput) => {
      if (
        typeof sparePartSlug !== "string" ||
        !sparePartSlug.trim()
      ) {
        return {
          success: false,
          error: "A valid spare part slug is required.",
        };
      }

      const slug = sparePartSlug.trim().toLowerCase();

      const part = spareParts.find(
        (item) => item.url.toLowerCase() === slug
      );

      if (!part) {
        return {
          success: false,
          error: "Spare part not found.",
          message:
            "Search the spare parts catalogue to find the correct slug.",
        };
      }

      return {
        success: true,

        sparePart: {
          id: part.id,
          name: part.name,
          slug: part.url,
          sku: part.sku,
          price: part.price,
          category: part.category,
          stockStatus: part.stockStatus,
          warranty: part.warranty,
          photo: part.photo,
          alt: part.alt,
          metaTitle: part.metaTitle,
          metaDescription: part.metaDescription,
          description: part.description,
          keyFeatures: part.keyFeatures || [],
          specifications: part.specifications || {},
          keywords: part.keywords || [],
          packageIncludes: part.packageIncludes || [],
        },
      };
    },

    onError: (error) => {
      console.error("WebMCP spare part details error:", error);
    },
  });

  return null;
}
