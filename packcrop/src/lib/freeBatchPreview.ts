import type { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type {
  BatchProOptions,
  BatchProSummary,
  ExtractedPageMeta,
  PickSummaryRow,
  PlannedBatchItem,
  SkipReason,
} from './batchPro';
import type { DielineGeometry, DielineInput } from './dieline';
import type { EInvoiceResult } from './euEinvoice';

/**
 * Hard ceiling enforced inside packcrop.com's public web JS bundle.
 * Unlimited Batch Pro (/crop), AutoCAD DXF & Press PDF (/box-dieline), and
 * Unlimited EU E-Invoice Batch CSV/JSON (/einvoice) are NOT shipped in the public JS bundle;
 * they are delivered on demand from our Frankfurt `license-gate` Edge Function ONLY after
 * server-side Creem license verification succeeds.
 */
export const FREE_WEB_BATCH_CAP = 3;
export const FREE_WEB_EINVOICE_EXPORT_CAP = 1;

export interface PackCropProEngine {
  planUnlimitedBatchPages(
    pages: ExtractedPageMeta[],
    options: Omit<BatchProOptions, 'isProUnlocked'>
  ): BatchProSummary;
  buildDielineDxf(geom: DielineGeometry, input: DielineInput): string;
  buildDielinePdf(
    geom: DielineGeometry,
    input: DielineInput,
    pdfLib: {
      PDFDocument: typeof PDFDocument;
      StandardFonts: typeof StandardFonts;
      rgb: typeof rgb;
    }
  ): Promise<Uint8Array>;
  exportEinvoiceSummaryCsv(results: EInvoiceResult[]): string;
  exportEinvoiceLineItemsCsv(results: EInvoiceResult[]): string;
  exportEinvoiceJson(results: EInvoiceResult[]): string;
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

function escCsv(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function cleanWinAnsi(text: string): string {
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

function extractIds(pageText: string, customRegex?: string) {
  const text = pageText || '';
  let sku: string | null = null;
  const trimmed = customRegex?.trim();
  if (trimmed) {
    try {
      const m = text.match(new RegExp(trimmed, 'i'));
      if (m) {
        const c = (m[1] ?? m[0] ?? '').trim();
        if (c.length >= 2) sku = c.slice(0, 38);
      }
    } catch {
      // ignore invalid regex
    }
  }
  if (!sku) {
    const m = text.match(DEFAULT_SKU_REGEX);
    if (m?.[1]) sku = m[1].replace(/[.,;:]+$/, '');
  }
  if (!sku) {
    const m = text.match(FNSKU_ASIN_FALLBACK_REGEX);
    if (m?.[1]) sku = m[1];
  }
  const om = text.match(ORDER_ID_REGEX);
  const orderId = om?.[1] ? om[1].replace(/[.,;:]+$/, '') : null;
  const qm = text.match(QTY_REGEX);
  let qty: number | null = null;
  const rq = qm?.[1] ?? qm?.[2];
  if (rq) {
    const p = Number.parseInt(rq, 10);
    if (Number.isFinite(p) && p > 0 && p <= 9999) qty = p;
  }
  return { sku, orderId, qty };
}

function buildStamp(meta: ExtractedPageMeta, customPrefix?: string): string {
  const parts: string[] = [];
  const prefix = cleanWinAnsi(customPrefix ?? '');
  if (prefix) parts.push(prefix);
  if (meta.sku) parts.push(`SKU: ${cleanWinAnsi(meta.sku)}`);
  if (meta.qty !== null && meta.qty > 0) parts.push(`QTY: ${meta.qty}`);
  if (meta.orderId) parts.push(cleanWinAnsi(meta.orderId));
  if (parts.length === 0) parts.push(`PG ${meta.pageNumber}`);
  const combined = parts.join(' | ');
  return combined.length <= 62 ? combined : `${combined.slice(0, 59)}...`;
}

/**
 * Physically hard-capped 3-label free Batch preview planner for packcrop.com.
 * Accepts NO unlock flag — flipping React booleans in DevTools cannot bypass this cap.
 */
export function planFreeBatchPreview(
  pages: ExtractedPageMeta[],
  options: Omit<BatchProOptions, 'isProUnlocked' | 'freePreviewLimit'>
): BatchProSummary {
  const skipKeywords = options.skipKeywords ?? [];
  const preserveCarrier = options.preserveCarrierLabelPages ?? true;
  const kept: ExtractedPageMeta[] = [];
  const skippedPages: Array<{ meta: ExtractedPageMeta; reason: Exclude<SkipReason, null> }> = [];
  let skippedBlankCount = 0;
  let skippedKeywordCount = 0;

  for (const rawMeta of pages) {
    const ids = options.customSkuRegex?.trim()
      ? extractIds(rawMeta.text, options.customSkuRegex)
      : { sku: rawMeta.sku, orderId: rawMeta.orderId, qty: rawMeta.qty };
    const meta: ExtractedPageMeta = { ...rawMeta, ...ids };

    let skipReason: SkipReason = null;
    if (options.enabled) {
      const normalized = (meta.text || '').trim();
      if (options.skipBlankPages && normalized.length < 4 && meta.opCount <= 12) {
        skipReason = 'blank';
      } else if (skipKeywords.length > 0 && normalized.length > 0) {
        const lower = normalized.toLowerCase();
        if (skipKeywords.some((kw) => kw.trim().length > 0 && lower.includes(kw.trim().toLowerCase()))) {
          if (!(preserveCarrier && CARRIER_INDICATOR_REGEX.test(normalized))) {
            skipReason = 'keyword';
          }
        }
      }
    }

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
  const summaryMap = new Map<string, { labelCount: number; totalQty: number; sourcePages: string[] }>();
  const detectedSkuSet = new Set<string>();

  for (const meta of orderedMetas) {
    const key = meta.sku ?? '(No SKU detected)';
    if (meta.sku) detectedSkuSet.add(meta.sku);
    const ex = summaryMap.get(key) ?? { labelCount: 0, totalQty: 0, sourcePages: [] };
    ex.labelCount += 1;
    ex.totalQty += meta.qty ?? 1;
    ex.sourcePages.push(`P${meta.pageNumber}`);
    summaryMap.set(key, ex);
  }

  const pickSummary: PickSummaryRow[] = Array.from(summaryMap.entries())
    .map(([sku, val]) => ({ sku, ...val }))
    .sort((a, b) => {
      if (a.sku === '(No SKU detected)') return 1;
      if (b.sku === '(No SKU detected)') return -1;
      return a.sku.localeCompare(b.sku, undefined, { numeric: true, sensitivity: 'base' });
    });

  // Hard cap both exported labels AND pick-list CSV preview to FREE_WEB_BATCH_CAP in free mode
  const isPreviewCapped = options.enabled && matchedLabelsCount > FREE_WEB_BATCH_CAP;
  const finalMetas = orderedMetas.slice(0, FREE_WEB_BATCH_CAP);
  const previewCsvLines = ['SKU,Label Count,Total Qty,Source Pages'];
  for (const row of pickSummary.slice(0, FREE_WEB_BATCH_CAP)) {
    previewCsvLines.push(
      [escCsv(row.sku), escCsv(row.labelCount), escCsv(row.totalQty), escCsv(row.sourcePages.join(' '))].join(',')
    );
  }

  const includedItems: PlannedBatchItem[] = finalMetas.map((meta) => ({
    meta,
    stampText: options.enabled && options.stampFooter ? buildStamp(meta, options.stampPrefix) : undefined,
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
    pickSummaryCsv: previewCsvLines.join('\n'),
  };
}

export function buildFreeSingleEinvoiceSummaryCsv(results: EInvoiceResult[]): string {
  const capped = results.slice(0, FREE_WEB_EINVOICE_EXPORT_CAP);
  const header = [
    'source', 'extractionStatus', 'conformanceStatus', 'isValid', 'format', 'profile', 'syntax',
    'invoiceNumber', 'issueDate', 'typeCode', 'currency', 'buyerReference', 'sellerName',
    'sellerVatId', 'sellerCountry', 'buyerName', 'buyerCountry', 'taxBasisTotal', 'taxTotal',
    'grossTotal', 'duePayable', 'errorCount', 'warningCount', 'errorRules', 'error',
  ].join(',');
  const rows = capped.map((r) =>
    [
      r.source, r.extractionStatus, r.conformanceStatus, r.isValid, r.format ?? '', r.profile ?? '',
      r.syntax ?? '', r.invoiceNumber ?? '', r.issueDate ?? '', r.typeCode ?? '', r.currency ?? '',
      r.buyerReference ?? '', r.seller?.name ?? '', r.seller?.vatId || r.seller?.taxNumber || '',
      r.seller?.country ?? '', r.buyer?.name ?? '', r.buyer?.country ?? '',
      r.totals?.taxBasisTotal ?? '', r.totals?.taxTotal ?? '', r.totals?.grossTotal ?? '',
      r.totals?.duePayable ?? '', r.errorCount ?? 0, r.warningCount ?? 0,
      (r.errors ?? []).map((e) => e.ruleId).join(';'), r.error ?? '',
    ]
      .map(escCsv)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export function buildFreeSingleEinvoiceLinesCsv(results: EInvoiceResult[]): string {
  const capped = results.slice(0, FREE_WEB_EINVOICE_EXPORT_CAP);
  const header = 'source,invoiceNumber,issueDate,currency,lineId,description,quantity,unitCode,unitPrice,lineTotal,vatCategory,vatRate';
  const rows: string[] = [];
  for (const r of capped) {
    for (const it of r.lineItems ?? []) {
      rows.push(
        [
          r.source, r.invoiceNumber ?? '', r.issueDate ?? '', r.currency ?? '', it.lineId,
          it.description, it.quantity, it.unitCode, it.unitPrice, it.lineTotal, it.vatCategory, it.vatRate,
        ]
          .map(escCsv)
          .join(',')
      );
    }
  }
  return [header, ...rows].join('\n');
}

export function buildFreeSingleEinvoiceJson(results: EInvoiceResult[]): string {
  return JSON.stringify(results.slice(0, FREE_WEB_EINVOICE_EXPORT_CAP), null, 2);
}
