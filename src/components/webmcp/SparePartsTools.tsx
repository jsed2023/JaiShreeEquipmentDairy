import { useWebMCP } from "use-webmcp-tool";
import type { SparePart } from "@/types";

type SparePartsToolsProps = {
  spareParts: SparePart[];
};

type SearchInput = {
  query: string;
  category?: string;
};

type DetailsInput = {
  sparePartSlug: string;
};

export default function SparePartsTools({ spareParts }: SparePartsToolsProps) {
  // Tool 1: Search Spare Parts
  useWebMCP({
    name: "search_spare_parts",
    description:
      "Search Jai Shree Equipment Dairy spare parts catalog by product name, SKU, keyword, brand, or category. Returns matching spare parts with price, stock status, warranty, and product information.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Spare part name, SKU, model, brand, or search keyword.",
        },
        category: {
          type: "string",
          description: "Optional spare part category filter.",
        },
      },
      required: ["query"],
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async ({ query, category }: SearchInput) => {
      const searchTerm = query.trim().toLowerCase();

      if (!searchTerm) {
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
            .filter((value): value is string => typeof value === "string")
            .join(" ")
            .toLowerCase();

          const matchesCategory =
            !category || part.category.toLowerCase() === category.toLowerCase();

          return matchesCategory && searchableText.includes(searchTerm);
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
          keywords: part.keywords,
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
  });

  // Tool 2: Get Spare Part Details
  useWebMCP({
    name: "get_spare_part_details",
    description:
      "Get complete spare part information from Jai Shree Equipment Dairy using the exact spare part URL slug. Returns SKU, price, stock status, warranty, features, specifications, description, image, and keywords.",
    inputSchema: {
      type: "object",
      properties: {
        sparePartSlug: {
          type: "string",
          description:
            "Exact spare part URL slug, for example ekomilk-motor-assembly-complete.",
        },
      },
      required: ["sparePartSlug"],
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async ({ sparePartSlug }: DetailsInput) => {
      const slug = sparePartSlug.trim().toLowerCase();

      const part = spareParts.find((item) => item.url.toLowerCase() === slug);

      if (!part) {
        return {
          success: false,
          error: "Spare part not found.",
          message:
            "Search the spare parts catalog to find the correct spare part slug.",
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
  });

  return null;
}
