
import { useWebMCP } from "use-webmcp-tool";
import type { Products } from "@/types";
import { WEBSITE_URL } from "@/config/webmcp";

type Props = {
  products: Products[];
};

type DetailsInput = {
  productSlug: string;
};

export default function ProductDetailsTool({ products }: Props) {
  useWebMCP({
    name: "get_product_details",

    description:
      "Retrieve complete product information from Jai Shree Equipment Dairy. Use when customers request specifications, features, applications, descriptions, pricing or images of a particular product.",

    inputSchema: {
      type: "object",
      properties: {
        productSlug: {
          type: "string",
          minLength: 1,
          maxLength: 200,
          description:
            "Exact product URL slug. Obtain it from search_dairy_products.",
        },
      },
      required: ["productSlug"],
      additionalProperties: false,
    },

    annotations: {
      readOnlyHint: true,
    },

    execute: async ({ productSlug }: DetailsInput) => {
      if (
        typeof productSlug !== "string" ||
        !productSlug.trim()
      ) {
        return {
          success: false,
          error: "A valid product slug is required.",
        };
      }

      const slug = productSlug.trim().toLowerCase();

      const product = products.find(
        (item) => item.url.toLowerCase() === slug
      );

      if (!product) {
        return {
          success: false,
          error: "Product not found.",
          message:
            "Search the product catalogue to find the correct product slug.",
        };
      }

      const extra = product as Products & {
        desc?: string;
        keywords?: string;
      };

      return {
        success: true,

        product: {
          id: product.id,
          name: product.name,
          slug: product.url,
          category: product.category,

          price: product.price || "Get Best Price",

          smallDescription: product.smallDesc,
          description: extra.desc || "",

          features: product.features || [],
          specifications: product.specsTable || [],
          applications: product.applications || [],

          keywords: extra.keywords || "",

          images: (product.images || []).map((image) => ({
            src: image.src,
            alt: image.alt,
          })),

          productUrl:
            `${WEBSITE_URL}/${product.category}/${product.url}`,
        },
      };
    },

    onError: (error) => {
      console.error("WebMCP product details error:", error);
    },
  });

  return null;
}
