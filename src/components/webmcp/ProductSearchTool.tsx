
import { useWebMCP } from "use-webmcp-tool";
import type { Products } from "@/types";

type ProductSearchToolProps = {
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
];

export default function ProductSearchTool({
  products,
}: ProductSearchToolProps) {
  useWebMCP({
    name: "search_dairy_products",
    description:
      "Search Jai Shree Equipment Dairy's product catalog by product name, keyword, or category. Returns matching products with their names, prices, categories, descriptions, and product URLs.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Product name or search keyword.",
        },
        category: {
          type: "string",
          enum: categories,
          description: "Optional product category filter.",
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
        return { error: "Please provide a product search query." };
      }

      const matches = products
        .filter((product) => {
          const matchesCategory =
            !category || product.category === category;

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
          ]
            .filter(
              (value): value is string =>
                typeof value === "string"
            )
            .join(" ")
            .toLowerCase();

          return (
            matchesCategory &&
            searchableText.includes(searchTerm)
          );
        })
        .slice(0, 10)
        .map((product) => ({
          name: product.name,
          slug: product.url,
          category: product.category,
          price: product.price || "Get Best Price",
          description: product.smallDesc,
          productUrl: `https://jaishreeequipmentdairy.co.in/${product.category}/${product.url}`,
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
  });

  return null;
}
