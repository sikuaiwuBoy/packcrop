export type SkuSortOrder = 'none' | 'asc' | 'desc';

export type SkipReason = 'blank' | 'keyword' | null;

export interface ExtractedPageMeta {
  fileIndex: number;
  pageIndex: number; // 0-based within file
  fileName: string;
  pageNumber: number; // 1-based within file
  text: string;
  opCount: number;
  sku: string | null;
  orderId: string | null;
  qty: number | null;
}

export interface BatchProOptions {
  enabled: boolean;
  isProUnlocked: boolean;
  freePreviewLimit?: number;
  skipBlankPages: boolean;
  skipKeywords: string[];
  preserveCarrierLabelPages?: boolean;
  sortOrder: SkuSortOrder;
  stampFooter: boolean;
  stampPrefix?: string;
  customSkuRegex?: string;
}

export interface PlannedBatchItem {
  meta: ExtractedPageMeta;
  stampText?: string;
}

export interface PickSummaryRow {
  sku: string;
  labelCount: number;
  totalQty: number;
  sourcePages: string[];
}

export interface BatchProSummary {
  totalSourcePages: number;
  skippedBlankCount: number;
  skippedKeywordCount: number;
  matchedLabelsCount: number;
  exportedLabelsCount: number;
  isPreviewCapped: boolean;
  skusDetectedCount: number;
  includedItems: PlannedBatchItem[];
  skippedPages: Array<{ meta: ExtractedPageMeta; reason: Exclude<SkipReason, null> }>;
  pickSummary: PickSummaryRow[];
  pickSummaryCsv: string;
}

export interface ExtractedIdentifiers {
  sku: string | null;
  orderId: string | null;
  qty: number | null;
}

const DEFAULT_SKU_REGEX =
  /(?:SKU|Item\s*Code|Part\s*#?|Style|Product\s*Code)\s*[:#-]?\s*([A-Za-z0-9][A-Za-z0-9._/-]{1,36})/i;
const FNSKU_ASIN_FALLBACK_REGEX = /\b(X00[A-Z0-9]{7,8}|B0[A-Z0-9]{8})\b/;
const ORDER_ID_REGEX =
  /(?:Order\s*(?:ID|#|No\.?)?|Invoice\s*#?)\s*[:#-]?\s*([A-Za-z0-9-]{4,30})/i;
const QTY_REGEX =
  /(?:Qty|Quantity|Units?)\s*[:#x×-]?\s*(\d{1,4})\b|\b(\d{1,3})\s*[x×]\s+[A-Za-z]/i;
const CARRIER_INDICATOR_REGEX =
  /\b(TRACKING|USPS|UPS|FEDEX|DHL|ROYAL\s+MAIL|EVRI|DPD|AWB|SHIP\s+TO|POSTAGE|FLIPKART|MEESHO|PRIORITY\s+MAIL)\b/i;

export const DEFAULT_SKIP_KEYWORDS = [
  'packing slip only',
  'invoice only',
  'thank you for your order',
  'return instructions',
  'order summary',
  'customer copy',
];

export function extractSkuAndOrder(
  pageText: string,
  customRegex?: string
): ExtractedIdentifiers {
  const text = pageText || '';
  let sku: string | null = null;

  const trimmedCustom = customRegex?.trim();
  if (trimmedCustom) {
    try {
      const re = new RegExp(trimmedCustom, 'i');
      const m = text.match(re);
      if (m) {
        const candidate = (m[1] ?? m[0] ?? '').trim();
        if (candidate.length >= 2) {
          sku = candidate.slice(0, 38);
        }
      }
    } catch {
      // Invalid user regex: gracefully fall through to built-in rules
    }
  }

  if (!sku) {
    const skuMatch = text.match(DEFAULT_SKU_REGEX);
    if (skuMatch?.[1]) {
      sku = skuMatch[1].replace(/[.,;:]+$/, '');
    }
  }

  if (!sku) {
    const fnskuMatch = text.match(FNSKU_ASIN_FALLBACK_REGEX);
    if (fnskuMatch?.[1]) {
      sku = fnskuMatch[1];
    }
  }

  const orderMatch = text.match(ORDER_ID_REGEX);
  const orderId = orderMatch?.[1] ? orderMatch[1].replace(/[.,;:]+$/, '') : null;

  const qtyMatch = text.match(QTY_REGEX);
  let qty: number | null = null;
  const rawQty = qtyMatch?.[1] ?? qtyMatch?.[2];
  if (rawQty) {
    const parsed = Number.parseInt(rawQty, 10);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 9999) {
      qty = parsed;
    }
  }

  return { sku, orderId, qty };
}

export function classifyPageSkip(
  pageText: string,
  opCount: number,
  skipBlankPages: boolean,
  skipKeywords: string[],
  preserveCarrierLabelPages = true
): SkipReason {
  const normalized = (pageText || '').trim();
  if (skipBlankPages && normalized.length < 4 && opCount <= 12) {
    return 'blank';
  }

  if (skipKeywords.length > 0 && normalized.length > 0) {
    const lower = normalized.toLowerCase();
    const matchedKeyword = skipKeywords.some((kw) => {
      const token = kw.trim().toLowerCase();
      return token.length > 0 && lower.includes(token);
    });
    if (matchedKeyword) {
      if (preserveCarrierLabelPages && CARRIER_INDICATOR_REGEX.test(normalized)) {
        return null;
      }
      return 'keyword';
    }
  }

  return null;
}

/**
 * Strips non-printable and non-WinAnsi characters so pdf-lib's StandardFonts.HelveticaBold
 * never throws an encoding error on thermal label footer stamping.
 */
export function sanitizeWinAnsi(text: string): string {
  return (text || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[×]/g, 'x')
    .replace(/[—–]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildStampLine(meta: ExtractedPageMeta, customPrefix?: string): string {
  const parts: string[] = [];
  const prefix = sanitizeWinAnsi(customPrefix ?? '');
  if (prefix) {
    parts.push(prefix);
  }
  if (meta.sku) {
    parts.push(`SKU: ${sanitizeWinAnsi(meta.sku)}`);
  }
  if (meta.qty !== null && meta.qty > 0) {
    parts.push(`QTY: ${meta.qty}`);
  }
  if (meta.orderId) {
    parts.push(sanitizeWinAnsi(meta.orderId));
  }
  if (parts.length === 0) {
    parts.push(`PG ${meta.pageNumber}`);
  }
  const combined = parts.join(' | ');
  if (combined.length <= 62) return combined;
  return `${combined.slice(0, 59)}...`;
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function parseSkipKeywordsInput(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function planBatchPages(
  pages: ExtractedPageMeta[],
  options: BatchProOptions
): BatchProSummary {
  const skipKeywords = options.skipKeywords ?? [];
  const preserveCarrier = options.preserveCarrierLabelPages ?? true;
  const freePreviewLimit = Math.max(1, options.freePreviewLimit ?? 3);

  const kept: ExtractedPageMeta[] = [];
  const skippedPages: Array<{ meta: ExtractedPageMeta; reason: Exclude<SkipReason, null> }> = [];
  let skippedBlankCount = 0;
  let skippedKeywordCount = 0;

  for (const rawMeta of pages) {
    // Re-extract identifiers if a custom SKU regex was provided
    const ids = options.customSkuRegex?.trim()
      ? extractSkuAndOrder(rawMeta.text, options.customSkuRegex)
      : { sku: rawMeta.sku, orderId: rawMeta.orderId, qty: rawMeta.qty };

    const meta: ExtractedPageMeta = {
      ...rawMeta,
      sku: ids.sku,
      orderId: ids.orderId,
      qty: ids.qty,
    };

    const skipReason = options.enabled
      ? classifyPageSkip(
          meta.text,
          meta.opCount,
          options.skipBlankPages,
          skipKeywords,
          preserveCarrier
        )
      : null;

    if (skipReason === 'blank') {
      skippedBlankCount++;
      skippedPages.push({ meta, reason: 'blank' });
      continue;
    }
    if (skipReason === 'keyword') {
      skippedKeywordCount++;
      skippedPages.push({ meta, reason: 'keyword' });
      continue;
    }
    kept.push(meta);
  }

  // Stable sort by SKU
  const indexedKept = kept.map((meta, idx) => ({ meta, idx }));
  if (options.enabled && options.sortOrder !== 'none') {
    indexedKept.sort((a, b) => {
      const sa = a.meta.sku ? a.meta.sku.toUpperCase() : '\uffff';
      const sb = b.meta.sku ? b.meta.sku.toUpperCase() : '\uffff';
      if (sa === sb) return a.idx - b.idx;
      if (sa === '\uffff') return 1;
      if (sb === '\uffff') return -1;
      const cmp = sa.localeCompare(sb, undefined, { numeric: true, sensitivity: 'base' });
      return options.sortOrder === 'desc' ? -cmp : cmp;
    });
  }

  const orderedMetas = indexedKept.map((x) => x.meta);
  const matchedLabelsCount = orderedMetas.length;

  // Build pick summary over ALL matched labels (so preview users see full detection value)
  const summaryMap = new Map<string, { labelCount: number; totalQty: number; sourcePages: string[] }>();
  const detectedSkuSet = new Set<string>();

  for (const meta of orderedMetas) {
    const key = meta.sku ?? '(No SKU detected)';
    if (meta.sku) detectedSkuSet.add(meta.sku);
    const existing = summaryMap.get(key) ?? { labelCount: 0, totalQty: 0, sourcePages: [] };
    existing.labelCount += 1;
    existing.totalQty += meta.qty ?? 1;
    existing.sourcePages.push(`P${meta.pageNumber}`);
    summaryMap.set(key, existing);
  }

  const pickSummary: PickSummaryRow[] = Array.from(summaryMap.entries())
    .map(([sku, val]) => ({
      sku,
      labelCount: val.labelCount,
      totalQty: val.totalQty,
      sourcePages: val.sourcePages,
    }))
    .sort((a, b) => {
      if (a.sku === '(No SKU detected)') return 1;
      if (b.sku === '(No SKU detected)') return -1;
      return a.sku.localeCompare(b.sku, undefined, { numeric: true, sensitivity: 'base' });
    });

  const csvLines = ['SKU,Label Count,Total Qty,Source Pages'];
  for (const row of pickSummary) {
    csvLines.push(
      [
        escapeCsvCell(row.sku),
        escapeCsvCell(row.labelCount),
        escapeCsvCell(row.totalQty),
        escapeCsvCell(row.sourcePages.join(' ')),
      ].join(',')
    );
  }

  const isPreviewCapped =
    options.enabled && !options.isProUnlocked && matchedLabelsCount > freePreviewLimit;
  const finalMetas = isPreviewCapped ? orderedMetas.slice(0, freePreviewLimit) : orderedMetas;

  const includedItems: PlannedBatchItem[] = finalMetas.map((meta) => ({
    meta,
    stampText: options.enabled && options.stampFooter ? buildStampLine(meta, options.stampPrefix) : undefined,
  }));

  return {
    totalSourcePages: pages.length,
    skippedBlankCount,
    skippedKeywordCount,
    matchedLabelsCount,
    exportedLabelsCount: includedItems.length,
    isPreviewCapped,
    skusDetectedCount: detectedSkuSet.size,
    includedItems,
    skippedPages,
    pickSummary,
    pickSummaryCsv: csvLines.join('\n'),
  };
}
