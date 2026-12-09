
import { useWebMCP } from "use-webmcp-tool";
import type { Products } from "@/types";

type ProductDetailsToolProps = {
  products: Products[];
};

type DetailsInput = {
  productSlug: string;
};

export default function ProductDetailsTool({
  products,
}: ProductDetailsToolProps) {
  useWebMCP({
    name: "get_product_details",
    description:
      "Get complete product information from Jai Shree Equipment Dairy using the exact product URL slug. Returns price, features, technical specifications, applications, description, and product images.",
    inputSchema: {
      type: "object",
      properties: {
        productSlug: {
          type: "string",
          description:
            "Exact product URL slug, for example cream-separator-machine-7ut-ho-60-lph.",
        },
      },
      required: ["productSlug"],
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async ({ productSlug }: DetailsInput) => {
      const slug = productSlug.trim().toLowerCase();

      const product = products.find(
        (item) => item.url.toLowerCase() === slug
      );

      if (!product) {
        return {
          success: false,
          error: "Product not found.",
          message:
            "Please search the product catalog to find the correct product slug.",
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
          images: (product.images || []).map((image) => ({
            src: image.src,
            alt: image.alt,
          })),
          productUrl: `https://jaishreeequipmentdairy.co.in/${product.category}/${product.url}`,
        },
      };
    },
  });

  return null;
}
