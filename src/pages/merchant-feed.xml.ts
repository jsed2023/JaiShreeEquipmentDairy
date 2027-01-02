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
  availability: 'in_stock' | 'out_of_stock';
  priceInr: number;
  brand: string;
  productType: string;
  mpn?: string;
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

const cleanBrandValue = (raw: string): string => {
  const cleaned = raw
    .replace(/\b(ultra\s*pro|ultra\s*mb|ultra\s*v\d+|ultra|max|pro\s*20|plus|bond|combo|dual|gold|machine|analyzer|separator|milk)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || raw.trim();
};

const resolveBrand = (record: RawRecord, title: string, description: string): string => {
  // 1. Direct brand/manufacturer field (agar ho)
  for (const key of ['brand', 'manufacturer']) {
    const val = record[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
  }

  // 2. products.ts ke features array mein { key: "Brand", value: "..." }
  if (Array.isArray(record.features)) {
    for (const feat of asRecords(record.features)) {
      const key = String(feat.key ?? '').trim().toLowerCase();
      const val = typeof feat.value === 'string' ? feat.value.trim() : '';
      if (key === 'brand' && val) {
        return cleanBrandValue(val);
      }
    }
  }

  // 3. specifications object (spareparts.ts) mein Brand / BrandCompatibility
  if (record.specifications && typeof record.specifications === 'object') {
    const specs = record.specifications as RawRecord;
    for (const key of ['Brand', 'brand', 'BrandCompatibility']) {
      const val = specs[key];
      if (typeof val === 'string' && val.trim()) return cleanBrandValue(val.trim());
    }
  }

  // 4. Keywords / title se automatic prefix extraction (agar brand token pehle ya keywords mein ho)
  const keywordsList = Array.isArray(record.keywords)
    ? record.keywords.map((k) => String(k).toLowerCase())
    : String(record.keywords ?? '')
        .toLowerCase()
        .split(',');

  const kwBrand = keywordsList
    .map((k) => k.trim())
    .find((k) => /^(ekomilk|lactoscan|paras(\s+gold)?|dairy\s+khata|krei|advance|jsed)\b/.test(k));

  if (kwBrand) {
    const match = kwBrand.match(/^(ekomilk|lactoscan|paras(\s+gold)?|dairy\s+khata|krei|advance|jsed)/);
    if (match) {
      return match[0]
        .split(/\s+/)
        .map((w) => (w === 'jsed' || w === 'krei' ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
        .join(' ');
    }
  }

  const titleMatch = `${title} ${description}`.match(
    /\b(Paras Gold|Paras|Ekomilk|Lactoscan|Dairy Khata|KREI|Advance|JSED)\b/i
  );
  if (titleMatch) {
    const found = titleMatch[1];
    return /^(jsed|krei)$/i.test(found) ? found.toUpperCase() : found;
  }

  return DEFAULT_BRAND;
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

const toAbsoluteUrl = (rawUrl: unknown): string => {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `${SITE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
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

  for (const group of productGroups) {
    const records = asRecords(group.items);

    records.forEach((p, idx) => {
      const priceInr = parsePriceInr(p.price);
      const images = Array.isArray(p.images) ? asRecords(p.images) : [];
      const imageLink = toAbsoluteUrl(images[0]?.src);
      const slug = String(p.url ?? p.id ?? '').trim();
      const title = String(p.name ?? '').trim();

      if (!priceInr || !imageLink || !slug || !title) return;

      const baseId = `${group.prefix}-${String(p.id ?? idx + 1)}`;
      const uniqueId = seenIds.has(baseId) ? `${baseId}-${slug}` : baseId;
      seenIds.add(uniqueId);

      const description = String(p.smallDesc ?? p.metaDescription ?? p.desc ?? title).trim();

      entries.push({
        id: uniqueId,
        title,
        description,
        link: `${SITE_URL}/${group.route}/${slug}`,
        imageLink,
        availability: 'in_stock',
        priceInr,
        brand: resolveBrand(p, title, description),
        productType: group.productType,
      });
    });
  }

  const spareRecords = asRecords(spareParts);
  spareRecords.forEach((sp, idx) => {
    const priceInr = parsePriceInr(sp.price);
    const imageLink = toAbsoluteUrl(sp.photo);
    const slug = String(sp.url ?? sp.id ?? '').trim();
    const title = String(sp.name ?? '').trim();

    if (!priceInr || !imageLink || !slug || !title) return;

    const baseId = `spare-${String(sp.sku ?? sp.id ?? idx + 1)}`;
    const uniqueId = seenIds.has(baseId) ? `${baseId}-${slug}` : baseId;
    seenIds.add(uniqueId);

    const description = String(sp.metaDescription ?? sp.description ?? title).trim();
    const stockText = String(sp.stockStatus ?? '').toLowerCase();
    const availability = stockText.includes('out') ? 'out_of_stock' : 'in_stock';

    entries.push({
      id: uniqueId,
      title,
      description,
      link: `${SITE_URL}/milk-testing-machine-spare-parts/${slug}`,
      imageLink,
      availability,
      priceInr,
      brand: resolveBrand(sp, title, description),
      productType: String(sp.category ?? 'Milk Analyzer Spare Parts'),
      mpn: typeof sp.sku === 'string' ? sp.sku : undefined,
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
        <g:availability>${item.availability}</g:availability>
        <g:price>${item.priceInr.toFixed(2)} INR</g:price>
        <g:brand><![CDATA[${escapeCdata(item.brand)}]]></g:brand>
        <g:condition>new</g:condition>
        <g:product_type><![CDATA[${escapeCdata(item.productType)}]]></g:product_type>
        ${item.mpn ? `<g:mpn>${escapeXml(item.mpn)}</g:mpn>` : ''}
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
    },
  });
};