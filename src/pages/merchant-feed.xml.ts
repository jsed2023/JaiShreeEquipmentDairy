import type { APIRoute } from 'astro';
import {
  automaticMilkCollectionSystem,
  creamSeparatorMachine,
  MilkTestingEquipment,
  MilkAnalyzerMachines,
} from '../config/products';
import { spareParts } from '../config/spareparts';

const SITE_URL = 'https://jaishreeequipmentdairy.co.in';
const DEFAULT_BRAND = 'Jai Shree Equipment Dairy';

type RawRecord = Record<string, unknown>;

type FeedItem = {
  id: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImages: string[];
  availability: 'in_stock' | 'out_of_stock';
  priceInr: number;
  brand: string;
  productType: string;
  mpn?: string;
  material?: string;
  color?: string;
  shippingWeight?: string;
  highlights: string[];
  identifierExists: 'yes' | 'no';
};

const BRAND_OVERRIDES_BY_ID: Record<string, string> = {
  'amcs-9': 'Advance',
  'amcs-17': 'LactoTrack',
};

const asRecords = (items: unknown): RawRecord[] =>
  Array.isArray(items)
    ? items.filter((item): item is RawRecord => Boolean(item && typeof item === 'object'))
    : [];

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const escapeCdata = (str = '') => String(str).replace(/]]>/g, ']]]]><![CDATA[>');

const cleanCloudinaryForMerchant = (url: string): string => {
  // GMC crawler ke liye dpr_auto aur f_auto/q_auto dynamic params hata kar direct delivery URL banayein
  return url.replace(
    /(\/image\/upload\/)([^/]*\/)?(v\d+\/)/,
    (_, uploadPrefix, transforms = '', version) => {
      const cleanedTransforms = transforms
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t && !['f_auto', 'q_auto', 'dpr_auto'].includes(t))
        .join(',');
      return cleanedTransforms
        ? `${uploadPrefix}${cleanedTransforms}/${version}`
        : `${uploadPrefix}${version}`;
    }
  );
};

const extractUrlString = (raw: unknown): string => {
  if (typeof raw === 'string') return raw.trim();
  if (raw && typeof raw === 'object') {
    const obj = raw as RawRecord;
    for (const k of ['src', 'url', 'href']) {
      if (typeof obj[k] === 'string' && obj[k].trim()) return obj[k].trim();
    }
  }
  return '';
};

const toAbsoluteUrl = (rawUrl: unknown): string => {
  const trimmed = extractUrlString(rawUrl);
  if (!trimmed) return '';
  const fullUrl =
    trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `${SITE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  return cleanCloudinaryForMerchant(fullUrl);
};

const parsePriceInr = (raw: unknown): number | null => {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw === 'string') {
    const lower = raw.toLowerCase();
    if (lower.includes('contact') || lower.includes('call')) return null;
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? num : null;
  }
  return null;
};

const findFeatureValue = (record: RawRecord, keys: string[]): string => {
  const targets = keys.map((k) => k.toLowerCase());

  if (Array.isArray(record.features)) {
    for (const feat of asRecords(record.features)) {
      const k = String(feat.key ?? '').trim().toLowerCase();
      const v = typeof feat.value === 'string' ? feat.value.trim() : '';
      if (targets.includes(k) && v) return v;
    }
  }

  if (Array.isArray(record.specsTable)) {
    for (const row of asRecords(record.specsTable)) {
      const k = String(row.label ?? '').trim().toLowerCase();
      const v = typeof row.value === 'string' ? row.value.trim() : '';
      if (targets.includes(k) && v) return v;
    }
  }

  if (record.specifications && typeof record.specifications === 'object') {
    const specs = record.specifications as RawRecord;
    for (const key of keys) {
      const v = specs[key];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
  }

  return '';
};

const normalizeBrandName = (raw: string, id: string): string => {
  if (BRAND_OVERRIDES_BY_ID[id]) return BRAND_OVERRIDES_BY_ID[id];

  let brand = raw.trim();
  if (!brand) return DEFAULT_BRAND;

  if (brand.includes('&')) {
    brand = brand.split('&')[0].trim();
  }

  brand = brand
    .replace(
      /\b(ultra\s*pro|ultra\s*mb|ultra\s*v\d+|ultra|max|pro\s*20|plus|bond|combo|dual|gold|machine|analyzer|separator|milk)\b/gi,
      ''
    )
    .replace(/\s{2,}/g, ' ')
    .trim();

  return brand || DEFAULT_BRAND;
};

const resolveBrand = (
  record: RawRecord,
  id: string,
  title: string,
  description: string
): string => {
  if (BRAND_OVERRIDES_BY_ID[id]) return BRAND_OVERRIDES_BY_ID[id];

  for (const key of ['brand', 'manufacturer']) {
    const val = record[key];
    if (typeof val === 'string' && val.trim()) {
      return normalizeBrandName(val, id);
    }
  }

  const fromSpecsOrFeatures = findFeatureValue(record, [
    'Brand',
    'brand',
    'BrandCompatibility',
  ]);
  if (fromSpecsOrFeatures) {
    return normalizeBrandName(fromSpecsOrFeatures, id);
  }

  const keywordsList = Array.isArray(record.keywords)
    ? record.keywords.map((k) => String(k).toLowerCase())
    : String(record.keywords ?? '')
        .toLowerCase()
        .split(',');

  const kwBrand = keywordsList
    .map((k) => k.trim())
    .find((k) =>
      /^(lactotrack|ekomilk|lactoscan|paras(\s+gold)?|dairy\s+khata|krei|advance|jsed)\b/.test(k)
    );

  if (kwBrand) {
    const match = kwBrand.match(
      /^(lactotrack|ekomilk|lactoscan|paras(\s+gold)?|dairy\s+khata|krei|advance|jsed)/
    );
    if (match) {
      return normalizeBrandName(
        match[0]
          .split(/\s+/)
          .map((w) =>
            w === 'jsed' || w === 'krei' ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)
          )
          .join(' '),
        id
      );
    }
  }

  const titleMatch = `${title} ${description}`.match(
    /\b(LactoTrack|Paras Gold|Paras|Ekomilk|Lactoscan|Dairy Khata|KREI|Advance|JSED)\b/i
  );
  if (titleMatch) {
    const found = titleMatch[1];
    const formatted = /^(jsed|krei)$/i.test(found) ? found.toUpperCase() : found;
    return normalizeBrandName(formatted, id);
  }

  return DEFAULT_BRAND;
};

const parseShippingWeight = (raw: string): string => {
  const match = raw.match(/(\d+(?:\.\d+)?)\s*(kg|g)\b/i);
  if (!match) return '';
  return `${match[1]} ${match[2].toLowerCase()}`;
};

const buildHighlights = (record: RawRecord): string[] => {
  const out: string[] = [];
  const seen = new Set<string>();

  const pushHighlight = (text: string) => {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned || cleaned.length > 150) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(cleaned);
  };

  if (Array.isArray(record.keyFeatures)) {
    for (const kf of record.keyFeatures) {
      if (typeof kf === 'string') pushHighlight(kf);
    }
  }

  if (Array.isArray(record.features)) {
    for (const feat of asRecords(record.features)) {
      const k = String(feat.key ?? '').trim();
      const v = String(feat.value ?? '').trim();
      if (k.toLowerCase() === 'price' || !v) continue;
      pushHighlight(k ? `${k}: ${v}` : v);
      if (out.length >= 6) break;
    }
  }

  return out.slice(0, 6);
};

export const GET: APIRoute = async () => {
  const productGroups = [
    {
      prefix: 'amcs',
      route: 'automatic-milk-collection-system',
      productType: 'Automatic Milk Collection System',
      items: automaticMilkCollectionSystem,
    },
    {
      prefix: 'dairy',
      route: 'dairy-equipment',
      productType: 'Dairy Equipment',
      items: creamSeparatorMachine,
    },
    {
      prefix: 'testing',
      route: 'milk-testing-equipment',
      productType: 'Milk Testing Equipment',
      items: MilkTestingEquipment,
    },
    {
      prefix: 'analyzer',
      route: 'milk-analyzer-machines',
      productType: 'Milk Analyzer Machines',
      items: MilkAnalyzerMachines,
    },
  ];

  const entries: FeedItem[] = [];
  const seenIds = new Set<string>();
  const skippedItems: string[] = [];

  for (const group of productGroups) {
    const records = asRecords(group.items);

    records.forEach((p, idx) => {
      const priceInr = parsePriceInr(p.price);
      const images = Array.isArray(p.images) ? asRecords(p.images) : [];
      const imageUrls = images
        .map((img) => toAbsoluteUrl(img.src ?? img))
        .filter((u): u is string => Boolean(u));

      const fallbackImg = toAbsoluteUrl(p.image ?? p.photo ?? p.moreDetails);
      const imageLink = imageUrls[0] ?? fallbackImg;
      const slug = String(p.url ?? p.id ?? '').trim();
      const title = String(p.name ?? '').trim();

      if (!priceInr || !imageLink || !slug || !title) {
        skippedItems.push(`${group.prefix}:${slug || idx + 1}`);
        return;
      }

      const baseId = `${group.prefix}-${String(p.id ?? idx + 1)}`;
      const uniqueId = seenIds.has(baseId) ? `${baseId}-${slug}` : baseId;
      seenIds.add(uniqueId);

      const description = String(p.smallDesc ?? p.metaDescription ?? p.desc ?? title).trim();
      const material = findFeatureValue(p, ['Machine Body Material', 'Material', 'Body Material']);
      const color = findFeatureValue(p, ['Color', 'Display Color']);
      const weightRaw = findFeatureValue(p, ['Weight', 'Unit Weight']);

      entries.push({
        id: uniqueId,
        title,
        description,
        link: `${SITE_URL}/${group.route}/${slug}`,
        imageLink,
        additionalImages: imageUrls.slice(1, 10),
        availability: 'in_stock',
        priceInr,
        brand: resolveBrand(p, uniqueId, title, description),
        productType: group.productType,
        material: material || undefined,
        color: color || undefined,
        shippingWeight: parseShippingWeight(weightRaw) || undefined,
        highlights: buildHighlights(p),
        identifierExists: 'no',
      });
    });
  }

  const spareRecords = asRecords(spareParts);
  spareRecords.forEach((sp, idx) => {
    const priceInr = parsePriceInr(sp.price);
    const imageLink = toAbsoluteUrl(sp.photo ?? sp.image);
    const slug = String(sp.url ?? sp.id ?? '').trim();
    const title = String(sp.name ?? '').trim();

    if (!priceInr || !imageLink || !slug || !title) {
      skippedItems.push(`spare:${slug || idx + 1}`);
      return;
    }

    const baseId = `spare-${String(sp.sku ?? sp.id ?? idx + 1)}`;
    const uniqueId = seenIds.has(baseId) ? `${baseId}-${slug}` : baseId;
    seenIds.add(uniqueId);

    const description = String(sp.metaDescription ?? sp.description ?? title).trim();
    const stockText = String(sp.stockStatus ?? '').toLowerCase();
    const availability = stockText.includes('out') ? 'out_of_stock' : 'in_stock';
    const sku = typeof sp.sku === 'string' && sp.sku.trim() ? sp.sku.trim() : undefined;

    const material = findFeatureValue(sp, ['Material', 'Machine Body Material']);
    const color = findFeatureValue(sp, ['Color']);
    const weightRaw = findFeatureValue(sp, ['Weight']);

    entries.push({
      id: uniqueId,
      title,
      description,
      link: `${SITE_URL}/milk-testing-machine-spare-parts/${slug}`,
      imageLink,
      additionalImages: [],
      availability,
      priceInr,
      brand: resolveBrand(sp, uniqueId, title, description),
      productType: String(sp.category ?? 'Milk Analyzer Spare Parts'),
      mpn: sku,
      material: material || undefined,
      color: color || undefined,
      shippingWeight: parseShippingWeight(weightRaw) || undefined,
      highlights: buildHighlights(sp),
      identifierExists: sku ? 'yes' : 'no',
    });
  });

  const itemsXml = entries
    .map(
      (item) => `
      <item>
        <g:id>${escapeXml(item.id)}</g:id>
        <g:title><![CDATA[${escapeCdata(item.title)}]]></g:title>
        <g:description><![CDATA[${escapeCdata(item.description)}]]></g:description>
        <g:link>${escapeXml(item.link)}</g:link>
        <g:image_link>${escapeXml(item.imageLink)}</g:image_link>
        ${item.additionalImages
          .map((img) => `<g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`)
          .join('\n        ')}
        <g:availability>${item.availability}</g:availability>
        <g:price>${item.priceInr.toFixed(2)} INR</g:price>
        <g:brand><![CDATA[${escapeCdata(item.brand)}]]></g:brand>
        <g:condition>new</g:condition>
        <g:identifier_exists>${item.identifierExists}</g:identifier_exists>
        <g:product_type><![CDATA[${escapeCdata(item.productType)}]]></g:product_type>
        ${item.mpn ? `<g:mpn>${escapeXml(item.mpn)}</g:mpn>` : ''}
        ${item.material ? `<g:material><![CDATA[${escapeCdata(item.material)}]]></g:material>` : ''}
        ${item.color ? `<g:color><![CDATA[${escapeCdata(item.color)}]]></g:color>` : ''}
        ${item.shippingWeight ? `<g:shipping_weight>${escapeXml(item.shippingWeight)}</g:shipping_weight>` : ''}
        ${item.highlights
          .map((h) => `<g:product_highlight><![CDATA[${escapeCdata(h)}]]></g:product_highlight>`)
          .join('\n        ')}
      </item>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Jai Shree Equipment Dairy</title>
    <link>${SITE_URL}</link>
    <description>Dairy Equipment, Milk Analyzers, and Spare Parts Feed</description>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Feed-Items': String(entries.length),
      'X-Skipped-Items': skippedItems.join(',') || 'none',
    },
  });
};
