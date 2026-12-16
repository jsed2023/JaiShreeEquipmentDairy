
export const WHATSAPP_NUMBER =
  "REPLACE_WITH_YOUR_WHATSAPP_NUMBER";

export const WEBSITE_URL =
  "https://jaishreeequipmentdairy.co.in";

export function createWhatsAppURL(message: string) {
  const number = WHATSAPP_NUMBER.replace(/\D/g, "");

  if (!number || number.startsWith("REPLACE")) {
    return null;
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
