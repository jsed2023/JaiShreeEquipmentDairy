
import { useWebMCP } from "use-webmcp-tool";
import { createWhatsAppURL } from "@/config/webmcp";

type EnquiryInput = {
  customerName: string;
  phone: string;
  product: string;
  city?: string;
  requirements?: string;
};

export default function ProductEnquiryTool() {
  useWebMCP({
    name: "prepare_product_enquiry",

    description:
      "Prepare a WhatsApp enquiry for Jai Shree Equipment Dairy. Use when a customer wants pricing, product availability, a quotation or more information about dairy equipment.",

    inputSchema: {
      type: "object",
      properties: {
        customerName: {
          type: "string",
          minLength: 2,
          maxLength: 100,
          description: "Customer's full name.",
        },
        phone: {
          type: "string",
          minLength: 7,
          maxLength: 20,
          description: "Customer's contact phone number.",
        },
        product: {
          type: "string",
          minLength: 2,
          maxLength: 200,
          description: "Product name or product URL.",
        },
        city: {
          type: "string",
          maxLength: 100,
          description: "Customer's city and state.",
        },
        requirements: {
          type: "string",
          maxLength: 1000,
          description: "Customer's equipment requirements.",
        },
      },
      required: [
        "customerName",
        "phone",
        "product",
      ],
      additionalProperties: false,
    },

    annotations: {
      readOnlyHint: true,
    },

    execute: async ({
      customerName,
      phone,
      product,
      city,
      requirements,
    }: EnquiryInput) => {

      if (
        typeof customerName !== "string" ||
        customerName.trim().length < 2 ||
        typeof phone !== "string" ||
        !/^[+\d\s()-]{7,20}$/.test(phone) ||
        typeof product !== "string" ||
        !product.trim()
      ) {
        return {
          success: false,
          error: "Please provide valid customer and product details.",
        };
      }

      const message = [
        "NEW PRODUCT ENQUIRY",
        "",
        "Jai Shree Equipment Dairy",
        "",
        `Customer: ${customerName.trim()}`,
        `Phone: ${phone.trim()}`,
        `Product: ${product.trim()}`,
        `City: ${city?.trim() || "Not provided"}`,
        `Requirements: ${requirements?.trim() || "Not provided"}`,
      ].join("\n");

      const whatsappURL = createWhatsAppURL(message);

      if (!whatsappURL) {
        return {
          success: false,
          error:
            "WhatsApp business number is not configured. Please contact the website administrator.",
        };
      }

      return {
        success: true,
        message:
          "WhatsApp enquiry prepared. Ask the customer to review the details and confirm before opening the link.",
        whatsappURL,
        customerConfirmationRequired: true,
      };
    },

    onError: (error) => {
      console.error("WebMCP enquiry error:", error);
    },
  });

  return null;
}
