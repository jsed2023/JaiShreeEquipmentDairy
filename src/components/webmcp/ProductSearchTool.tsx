
import { useWebMCP } from "use-webmcp-tool";
import type { Products } from "@/types";
import { WEBSITE_URL } from "@/config/webmcp";

type Props = {
  products: Products[];
};

type SearchInput = {
  query: string;
  category?: string;
};

const categories = [
  "dairy-equipment",
  "milk-testing-equipment",
  "automatic-milk-collection-system",
  "milk-analyzer-machines",
] as const;

function matchesSearch(text: string, query: string) {
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const normalized = text.toLowerCase();

  return words.every((word) => normalized.includes(word));
}

export default function ProductSearchTool({ products }: Props) {
  useWebMCP({
    name: "search_dairy_products",

    description:
      "Search Jai Shree Equipment Dairy's catalogue for dairy machinery, automatic milk collection systems, milk testing equipment and milk analyzer machines. Use when customers want to find products.",

    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          minLength: 1,
          maxLength: 200,
          description: "Product name, model, keyword or equipment requirement.",
        },
        category: {
          type: "string",
          enum: [...categories],
          description: "Optional product category filter.",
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
          error: "Please provide a product search query.",
        };
      }

      const searchTerm = query.trim().toLowerCase();

      const matches = products
        .filter((product) => {
          if (category && product.category !== category) {
            return false;
          }

          const extra = product as Products & {
            keywords?: string;
            desc?: string;
          };

          const searchableText = [
            product.name,
            product.url,
            product.category,
            product.smallDesc,
            extra.desc,
            extra.keywords,
            ...(product.features || []),
            ...(product.applications || []),
          ]
            .filter(
              (value): value is string =>
                typeof value === "string"
            )
            .join(" ");

          return matchesSearch(searchableText, searchTerm);
        })
        .slice(0, 10)
        .map((product) => ({
          id: product.id,
          name: product.name,
          slug: product.url,
          category: product.category,
          price: product.price || "Get Best Price",
          description: product.smallDesc,
          productUrl:
            `${WEBSITE_URL}/${product.category}/${product.url}`,
        }));

      return {
        success: true,
        totalResults: matches.length,
        products: matches,
        message: matches.length
          ? "Matching products found."
          : "No matching products found.",
      };
    },

    onError: (error) => {
      console.error("WebMCP product search error:", error);
    },
  });

  return null;
}
