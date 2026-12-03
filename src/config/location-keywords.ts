
/**
 * Common SEO keywords for Jai Shree Equipment Dairy.
 * City names are automatically added by getLocationKeywords().
 */

export const locationKeywords = [
  // Advance Milk Analyzer
  "Advance Milk Analyzer",
  "Advance Milk Analyzer Machine",
  "Advance Milk Analyzer Max",
  "Advance Milk Analyzer Ultra",
  "Advance Milk Analyzer Pro20",
  "Advance Milk Analyzer Plus",
  "Advance Milk Analyzer Max Machine",
  "Advance Milk Analyzer Ultra Machine",
  "Advance Milk Analyzer Pro20 Machine",
  "Advance Milk Analyzer Plus Machine",
  "Advance Milk Analyzer Price",

  // Ekomilk
  "Ekomilk Milk Analyzer",
  "Ekomilk Analyzer",
  "Ekomilk Ultra Milk Analyzer",
  "Ekomilk Milk Analyzer Price",
  "Ekomilk Analyzer Machine",
  "Ekomilk Milk Analyzer Supplier",

  // Lactoscan
  "Lactoscan Milk Analyzer",
  "Lactoscan Mini Milk Analyzer",
  "Lactoscan S Milk Analyzer",
  "Lactoscan SP Milk Analyzer",
  "Lactoscan Milk Analyzer Machine",
  "Lactoscan Milk Analyzer Price",

  // Milk Analyzer
  "Milk Analyzer Machine",
  "Milk Testing Machine",
  "Ultrasonic Milk Analyzer",
  "Digital Milk Analyzer Machine",
  "Portable Milk Analyzer Machine",
  "Best Milk Analyzer in India",

  // Dairy Equipment
  "Dairy Equipment Supplier",
  "Dairy Equipment Dealer",
  "Dairy Equipment Shop",
  "Dairy Farm Equipment",
  "Dairy Processing Equipment",
  "Dairy Machinery Supplier",
  "Dairy Equipment Distributor",

  // Automatic Milk Collection System
  "Automatic Milk Collection System",
  "Milk Collection Unit",
  "Milk Collection System",
  "AMCS Milk Collection",
  "AMCS System",
  "DPU for Milk Collection",
  "DPU Machine",
  "Milk Collection Center Equipment",
  "Milk Procurement System",
  "Digital Milk Collection System",

  // Milk Testing
  "Milk Fat Testing Machine",
  "Milk Fat and SNF Testing Machine",
  "Milk Testing Equipment",
  "Milk Testing Lab Equipment",

  // Cream Separator
  "Cream Separator Machine",
  "Mini Cream Separator Machine",
  "Milk Cream Separator Machine",
  "Paras Cream Separator Machine",
  "Paras Cream Separator Machine Price",
  "Paras Cream Separator Dealer",
  "Cream Separator Supplier",

  // Weighing Machines
  "Electronic Weighing Machine",
  "Milk Weighing Machine",
  "Dairy Weighing Scale",

  // Dairy Khata
  "Dairy Khata DPU",
  "Dairy Khata Milk Collection System",
  "Dairy Khata Milk Collection Machine",
  "Dairy Khata DPU Machine",
  "Dairy Khata Milk Collection Unit",
  "Dairy Khata Milk Collection Software",
  "Dairy Khata Milk Procurement System",
  "Dairy Khata AMCS Machine",
  "Dairy Khata Milk Collection Center Machine",

  // Hindi Keywords
  "डेयरी खाता DPU",
  "दूध कलेक्शन मशीन",
  "दूध जांच मशीन",
  "मिल्क एनालाइजर मशीन",
  "क्रीम सेपरेटर मशीन",

  // Brand
  "Jai Shree Equipment Dairy",
] as const;

/**
 * Generate unique city-specific SEO keywords.
 *
 * Example:
 * getLocationKeywords("Jaipur")
 * => "Milk Analyzer Machine in Jaipur"
 */
export function getLocationKeywords(city: string): string[] {
  const cityName = city.trim().replace(/\s+/g, " ");

  // Do not generate generic keywords without a city.
  if (!cityName) {
    return [];
  }

  const uniqueKeywords = new Map<string, string>();

  for (const keyword of locationKeywords) {
    // Remove generic location modifiers if present.
    const cleanKeyword = keyword
      .replace(/\s+near\s+me$/i, "")
      .replace(/\s+in\s+India$/i, "")
      .replace(/\s+in\s+Rajasthan$/i, "")
      .trim();

    if (!cleanKeyword) continue;

    // Add the current city to every keyword.
    const cityKeyword = `${cleanKeyword} in ${cityName}`;

    // Case-insensitive duplicate removal.
    const normalizedKeyword = cityKeyword
      .toLocaleLowerCase("en")
      .replace(/\s+/g, " ")
      .trim();

    if (!uniqueKeywords.has(normalizedKeyword)) {
      uniqueKeywords.set(normalizedKeyword, cityKeyword);
    }
  }

  return Array.from(uniqueKeywords.values());
}

/**
 * Export common keywords separately when needed.
 */
export { locationKeywords as commonLocationKeywords };
