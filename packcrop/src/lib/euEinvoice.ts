import { XMLParser } from 'fast-xml-parser';

export type ExtractionStatus =
  | 'EXTRACTED'
  | 'EXTRACTED_MULTIPLE_CANDIDATES'
  | 'DIRECT_XML'
  | 'NO_INVOICE_XML'
  | 'FAILED';

export type ConformanceStatus = 'PASS' | 'FAIL' | 'NOT_EVALUATED';

export interface ExtractionMeta {
  status: ExtractionStatus;
  inputType: 'pdf' | 'xml';
  streamsScanned: number;
  xmlStreamsFound: number;
  invoiceCandidatesFound: number;
  nonInvoiceXmlRoots: string[];
  encoding: string | null;
  selectedRootElement: string | null;
}

export interface ValidationIssue {
  ruleId: string;
  field: string;
  message: string;
}

export interface PartyInfo {
  name: string;
  country: string;
  vatId: string;
  taxNumber?: string;
}

export interface InvoiceTotals {
  lineTotal: number | null;
  taxBasisTotal: number | null;
  taxTotal: number | null;
  grossTotal: number | null;
  prepaidAmount: number;
  duePayable: number | null;
}

export interface TaxBreakdownRow {
  typeCode: string;
  categoryCode: string;
  rate: number | null;
  basisAmount: number | null;
  taxAmount: number | null;
}

export interface InvoiceLineItem {
  lineId: string;
  description: string;
  quantity: number | null;
  unitCode: string;
  unitPrice: number | null;
  lineTotal: number | null;
  vatCategory: string;
  vatRate: number | null;
}

export interface EInvoiceResult {
  source: string;
  isValid: boolean;
  extractionStatus: ExtractionStatus;
  conformanceStatus: ConformanceStatus;
  extraction: ExtractionMeta;
  format?: string;
  profile?: string;
  syntax?: 'CII' | 'UBL';
  guidelineId?: string;
  invoiceNumber?: string;
  issueDate?: string;
  typeCode?: string;
  currency?: string;
  buyerReference?: string;
  sellerName?: string;
  buyerName?: string;
  grossTotal?: number | null;
  seller?: PartyInfo;
  buyer?: PartyInfo;
  totals?: InvoiceTotals;
  taxBreakdown?: TaxBreakdownRow[];
  lineItems?: InvoiceLineItem[];
  csvLineItems?: string;
  errorCount?: number;
  warningCount?: number;
  errors?: ValidationIssue[];
  warnings?: ValidationIssue[];
  validatedAt: string;
  error: string | null;
}

export interface PdfExtractionResult extends ExtractionMeta {
  xml: string | null;
  warnings: ValidationIssue[];
}

export interface ValidateOptions {
  strictXRechnung?: boolean;
  includeLineItems?: boolean;
  source?: string;
  extraction?: PdfExtractionResult | ExtractionMeta | null;
}

const VALID_TYPE_CODES = new Set([
  '325', '326', '380', '381', '383', '384', '386', '389', '393', '394', '395', '457', '575', '623', '751',
]);

const VALID_CURRENCIES = new Set([
  'EUR', 'USD', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'HRK',
  'CAD', 'AUD', 'JPY', 'CNY', 'SGD', 'HKD', 'NZD', 'MXN', 'BRL', 'INR', 'TRY', 'ZAR', 'ILS',
]);

const INVOICE_ROOT_NAMES = new Set(['CrossIndustryInvoice', 'Invoice', 'CreditNote']);

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
});

const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
const utf8Encoder = new TextEncoder();

function asArray<T>(v: T | T[] | undefined | null): T[] {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : [v];
}

function textVal(v: unknown): string {
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') {
    const rec = v as Record<string, unknown>;
    if (rec['#text'] !== undefined) return String(rec['#text']).trim();
    return '';
  }
  return String(v).trim();
}

function numVal(v: unknown): number | null {
  const t = textVal(v);
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function round2(n: number): number {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function approxEq(a: number | null, b: number | null, tol = 0.02): boolean {
  if (a === null || b === null) return false;
  return Math.abs(a - b) <= tol;
}

function formatDateNormalized(raw: unknown): string {
  const s = textVal(raw);
  if (/^\d{8}$/.test(s)) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return s;
}

function isValidIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function bytesToLatin1(bytes: Uint8Array): string {
  // Chunked conversion avoids call-stack limits on large PDFs
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return parts.join('');
}

interface LeadingRootInfo {
  fullTag: string;
  localName: string;
  startOffset: number;
}

export function extractLeadingXmlRoot(text: string): LeadingRootInfo | null {
  if (!text || typeof text !== 'string') return null;
  let i = 0;
  const len = text.length;

  if (text.charCodeAt(0) === 0xfeff) {
    i = 1;
  }

  const skipWs = () => {
    while (i < len && /\s/.test(text[i])) i += 1;
  };

  skipWs();
  if (i >= len || text[i] !== '<') return null;

  while (i < len) {
    skipWs();
    if (i >= len || text[i] !== '<') return null;

    if (text.startsWith('<?', i)) {
      const endPi = text.indexOf('?>', i + 2);
      if (endPi === -1) return null;
      i = endPi + 2;
      continue;
    }

    if (text.startsWith('<!--', i)) {
      const endComment = text.indexOf('-->', i + 4);
      if (endComment === -1) return null;
      i = endComment + 3;
      continue;
    }

    if (text.startsWith('<!DOCTYPE', i) && (i + 9 >= len || /[\s\[>]/.test(text[i + 9]))) {
      let pos = i + 9;
      let inSubset = false;
      let inQuote: string | null = null;
      while (pos < len) {
        const ch = text[pos];
        if (inQuote) {
          if (ch === inQuote) inQuote = null;
        } else if (ch === '"' || ch === "'") {
          inQuote = ch;
        } else if (ch === '[') {
          inSubset = true;
        } else if (ch === ']') {
          inSubset = false;
        } else if (ch === '>' && !inSubset) {
          pos += 1;
          break;
        }
        pos += 1;
      }
      if (pos >= len && text[pos - 1] !== '>') return null;
      i = pos;
      continue;
    }

    const rest = text.slice(i);
    const match = rest.match(/^<(([a-zA-Z_][\w.-]*:)?([a-zA-Z_][\w.-]*))(?=[\s/>])/);
    if (!match) return null;
    return {
      fullTag: match[1],
      localName: match[3],
      startOffset: i,
    };
  }

  return null;
}

function trimXmlByRoot(text: string, rootInfo: LeadingRootInfo): string | null {
  if (!text || !rootInfo) return null;
  const declIdx = text.indexOf('<?xml');
  const start = declIdx >= 0 && declIdx < rootInfo.startOffset ? declIdx : rootInfo.startOffset;
  let slice = text.slice(start);
  const closeRe = new RegExp(`</${escapeRegExp(rootInfo.fullTag)}\\s*>`, 'g');
  let lastMatch: RegExpExecArray | null = null;
  let m: RegExpExecArray | null;
  while ((m = closeRe.exec(slice)) !== null) {
    lastMatch = m;
  }
  if (lastMatch) {
    slice = slice.slice(0, lastMatch.index + lastMatch[0].length);
  }
  return slice.trim();
}

function isParseableInvoiceXml(xmlString: string): boolean {
  try {
    const parsed = xmlParser.parse(xmlString) as Record<string, unknown>;
    return Boolean(parsed && (parsed.CrossIndustryInvoice || parsed.Invoice || parsed.CreditNote));
  } catch {
    return false;
  }
}

async function inflateBytes(chunk: Uint8Array, format: 'deflate' | 'deflate-raw'): Promise<string | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const ds = new DecompressionStream(format);
    const writer = ds.writable.getWriter();
    const reader = ds.readable.getReader();

    // Prevent unhandled rejections if the compressed stream is corrupted/not deflate
    const writePromise = writer
      .write(chunk as unknown as BufferSource)
      .then(() => writer.close())
      .catch(() => {
        try {
          writer.abort().catch(() => {});
        } catch {
          // ignore
        }
      });

    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          total += value.byteLength;
          // Hard guard against decompression bombs (25 MB)
          if (total > 25 * 1024 * 1024) {
            await reader.cancel().catch(() => {});
            await writePromise;
            return null;
          }
        }
      }
    } catch {
      await writePromise;
      return null;
    }

    await writePromise;
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return utf8Decoder.decode(merged);
  } catch {
    return null;
  }
}

export async function extractInvoiceXmlFromPdfBytes(bytes: Uint8Array): Promise<PdfExtractionResult> {
  const emptyResult: PdfExtractionResult = {
    xml: null,
    status: 'NO_INVOICE_XML',
    inputType: 'pdf',
    streamsScanned: 0,
    xmlStreamsFound: 0,
    invoiceCandidatesFound: 0,
    nonInvoiceXmlRoots: [],
    encoding: null,
    selectedRootElement: null,
    warnings: [],
  };
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) return emptyResult;

  const raw = bytesToLatin1(bytes);
  let streamsScanned = 0;
  let xmlStreamsFound = 0;
  const nonInvoiceXmlRoots: string[] = [];
  const candidates: Array<{
    streamIndex: number;
    encoding: string;
    rootElement: string;
    hasGuideline: boolean;
    xml: string;
  }> = [];

  // 1. Scan EVERY PDF stream ... endstream block (do not stop on first match)
  let searchIdx = 0;
  while (searchIdx < raw.length) {
    const sIdx = raw.indexOf('stream', searchIdx);
    if (sIdx === -1) break;
    const prevChar = sIdx > 0 ? raw[sIdx - 1] : '\n';
    if (prevChar !== '\n' && prevChar !== '\r' && prevChar !== '>' && prevChar !== ' ') {
      searchIdx = sIdx + 6;
      continue;
    }
    let dataStart = sIdx + 6;
    if (raw[dataStart] === '\r' && raw[dataStart + 1] === '\n') dataStart += 2;
    else if (raw[dataStart] === '\n' || raw[dataStart] === '\r') dataStart += 1;

    const eIdx = raw.indexOf('endstream', dataStart);
    if (eIdx === -1) break;

    let dataEnd = eIdx;
    while (dataEnd > dataStart && (raw[dataEnd - 1] === '\n' || raw[dataEnd - 1] === '\r')) {
      dataEnd -= 1;
    }

    const streamIndex = streamsScanned;
    streamsScanned += 1;
    const chunk = bytes.subarray(dataStart, dataEnd);

    let decoded: string | null = null;
    let encoding: string | null = null;
    let rootInfo: LeadingRootInfo | null = null;

    // Try raw UTF-8 text first
    const chunkText = utf8Decoder.decode(chunk);
    const rawRoot = extractLeadingXmlRoot(chunkText);
    if (rawRoot) {
      decoded = chunkText;
      encoding = 'raw';
      rootInfo = rawRoot;
    } else if (chunk.byteLength > 4) {
      // Try zlib FlateDecode (RFC 1950), then raw deflate (RFC 1951)
      const inflated = await inflateBytes(chunk, 'deflate');
      if (inflated !== null) {
        const inflatedRoot = extractLeadingXmlRoot(inflated);
        if (inflatedRoot) {
          decoded = inflated;
          encoding = 'FlateDecode';
          rootInfo = inflatedRoot;
        }
      } else {
        const inflatedRaw = await inflateBytes(chunk, 'deflate-raw');
        if (inflatedRaw !== null) {
          const inflatedRawRoot = extractLeadingXmlRoot(inflatedRaw);
          if (inflatedRawRoot) {
            decoded = inflatedRaw;
            encoding = 'FlateDecode-raw';
            rootInfo = inflatedRawRoot;
          }
        }
      }
    }

    if (rootInfo && decoded) {
      xmlStreamsFound += 1;
      if (INVOICE_ROOT_NAMES.has(rootInfo.localName)) {
        const trimmed = trimXmlByRoot(decoded, rootInfo);
        if (trimmed && isParseableInvoiceXml(trimmed)) {
          candidates.push({
            streamIndex,
            encoding: encoding || 'unknown',
            rootElement: rootInfo.localName,
            hasGuideline: /GuidelineSpecifiedDocumentContextParameter|CustomizationID/.test(trimmed),
            xml: trimmed,
          });
        } else {
          nonInvoiceXmlRoots.push(rootInfo.localName);
        }
      } else {
        nonInvoiceXmlRoots.push(rootInfo.localName);
      }
    }

    searchIdx = eIdx + 9;
  }

  if (candidates.length === 1) {
    const selected = candidates[0];
    return {
      xml: selected.xml,
      status: 'EXTRACTED',
      inputType: 'pdf',
      streamsScanned,
      xmlStreamsFound,
      invoiceCandidatesFound: 1,
      nonInvoiceXmlRoots,
      encoding: selected.encoding,
      selectedRootElement: selected.rootElement,
      warnings: [],
    };
  }

  if (candidates.length > 1) {
    const selected = candidates.find((c) => c.hasGuideline) || candidates[0];
    return {
      xml: selected.xml,
      status: 'EXTRACTED_MULTIPLE_CANDIDATES',
      inputType: 'pdf',
      streamsScanned,
      xmlStreamsFound,
      invoiceCandidatesFound: candidates.length,
      nonInvoiceXmlRoots,
      encoding: selected.encoding,
      selectedRootElement: selected.rootElement,
      warnings: [
        {
          ruleId: 'EXT-MULTI-INVOICE',
          field: 'extraction',
          message: `Found ${candidates.length} embedded invoice XML streams in PDF; selected stream #${selected.streamIndex} (${selected.rootElement}).`,
        },
      ],
    };
  }

  // 2. Fallback: scan standalone <?xml blocks in raw UTF-8 text outside PDF streams
  const utf8 = utf8Decoder.decode(bytes);
  let xmlSearchIdx = 0;
  while (xmlSearchIdx < utf8.length) {
    const idx = utf8.indexOf('<?xml', xmlSearchIdx);
    if (idx === -1) break;
    const slice = utf8.slice(idx);
    const rootInfo = extractLeadingXmlRoot(slice);
    if (rootInfo && INVOICE_ROOT_NAMES.has(rootInfo.localName)) {
      const trimmed = trimXmlByRoot(slice, rootInfo);
      if (trimmed && isParseableInvoiceXml(trimmed)) {
        return {
          xml: trimmed,
          status: 'EXTRACTED',
          inputType: 'pdf',
          streamsScanned,
          xmlStreamsFound,
          invoiceCandidatesFound: 1,
          nonInvoiceXmlRoots,
          encoding: 'raw-fallback',
          selectedRootElement: rootInfo.localName,
          warnings: [],
        };
      }
    }
    xmlSearchIdx = idx + 5;
  }

  return {
    xml: null,
    status: 'NO_INVOICE_XML',
    inputType: 'pdf',
    streamsScanned,
    xmlStreamsFound,
    invoiceCandidatesFound: 0,
    nonInvoiceXmlRoots,
    encoding: null,
    selectedRootElement: null,
    warnings: [],
  };
}

function classifyProfile(guidelineId: string, syntax: 'CII' | 'UBL') {
  const id = guidelineId || '';
  const lower = id.toLowerCase();
  let format = syntax === 'CII' ? 'ZUGFeRD / Factur-X' : 'UBL 2.1 E-Invoice';
  let profile = id || 'Unknown';

  if (lower.includes('xrechnung')) {
    format = 'XRechnung';
    const ver = id.match(/xrechnung[_-]?([\d.]+)/i);
    profile = ver ? `XRechnung ${ver[1]}` : 'XRechnung';
  } else if (lower.includes('peppol')) {
    format = 'Peppol BIS 3.0';
    profile = 'Peppol BIS Billing 3.0';
  } else if (lower.includes('factur-x') || lower.includes('zugferd')) {
    format = 'ZUGFeRD / Factur-X';
    if (lower.includes('extended')) profile = 'EXTENDED';
    else if (lower.includes('basicwl')) profile = 'BASIC WL';
    else if (lower.includes('basic')) profile = 'BASIC';
    else if (lower.includes('minimum')) profile = 'MINIMUM';
    else profile = 'EN 16931 (Comfort)';
  } else if (lower.includes('en16931')) {
    profile = 'EN 16931 (Comfort)';
  }
  return { format, profile, isXRechnung: lower.includes('xrechnung') };
}

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildCsvLineItems(lineItems: InvoiceLineItem[]): string {
  if (!lineItems.length) return '';
  const header = 'lineId,description,quantity,unitCode,unitPrice,lineTotal,vatCategory,vatRate';
  const rows = lineItems.map((it) =>
    [it.lineId, it.description, it.quantity, it.unitCode, it.unitPrice, it.lineTotal, it.vatCategory, it.vatRate]
      .map(csvEscape)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

interface NormalizedInvoiceData {
  syntax: 'CII' | 'UBL';
  guidelineId: string;
  invoiceNumber: string;
  issueDate: string;
  typeCode: string;
  currency: string;
  buyerReference: string;
  seller: PartyInfo;
  buyer: PartyInfo;
  totals: InvoiceTotals;
  taxBreakdown: TaxBreakdownRow[];
  lineItems: InvoiceLineItem[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function extractCii(root: any): NormalizedInvoiceData {
  const ctx = root.ExchangedDocumentContext || {};
  const guidelineId = textVal(ctx.GuidelineSpecifiedDocumentContextParameter?.ID);
  const doc = root.ExchangedDocument || {};
  const tx = root.SupplyChainTradeTransaction || {};
  const agr = tx.ApplicableHeaderTradeAgreement || {};
  const set = tx.ApplicableHeaderTradeSettlement || {};
  const sum = set.SpecifiedTradeSettlementHeaderMonetarySummation || {};

  const sellerNode = agr.SellerTradeParty || {};
  const buyerNode = agr.BuyerTradeParty || {};
  const sellerRegs = asArray<any>(sellerNode.SpecifiedTaxRegistration);
  let sellerVatId = '';
  let sellerTaxNumber = '';
  for (const reg of sellerRegs) {
    const idObj = reg?.ID;
    const scheme = idObj?.['@_schemeID'] || '';
    if (scheme === 'VA') sellerVatId = textVal(idObj);
    else if (scheme === 'FC') sellerTaxNumber = textVal(idObj);
    else if (!sellerVatId && /^[A-Z]{2}[A-Z0-9]{2,15}$/.test(textVal(idObj))) sellerVatId = textVal(idObj);
  }

  const buyerRegs = asArray<any>(buyerNode.SpecifiedTaxRegistration);
  let buyerVatId = '';
  for (const reg of buyerRegs) {
    const idObj = reg?.ID;
    if (idObj?.['@_schemeID'] === 'VA') buyerVatId = textVal(idObj);
  }

  const lineItems: InvoiceLineItem[] = asArray<any>(tx.IncludedSupplyChainTradeLineItem).map((li, idx) => {
    const tax = asArray<any>(li.SpecifiedLineTradeSettlement?.ApplicableTradeTax)[0] || {};
    const qtyObj = li.SpecifiedLineTradeDelivery?.BilledQuantity;
    return {
      lineId: textVal(li.AssociatedDocumentLineDocument?.LineID) || String(idx + 1),
      description: textVal(li.SpecifiedTradeProduct?.Name),
      quantity: numVal(qtyObj),
      unitCode: typeof qtyObj === 'object' && qtyObj !== null ? String(qtyObj['@_unitCode'] || '') : '',
      unitPrice: numVal(li.SpecifiedLineTradeAgreement?.NetPriceProductTradePrice?.ChargeAmount),
      lineTotal: numVal(li.SpecifiedLineTradeSettlement?.SpecifiedTradeSettlementLineMonetarySummation?.LineTotalAmount),
      vatCategory: textVal(tax.CategoryCode),
      vatRate: numVal(tax.RateApplicablePercent),
    };
  });

  const taxBreakdown: TaxBreakdownRow[] = asArray<any>(set.ApplicableTradeTax).map((t) => ({
    typeCode: textVal(t.TypeCode) || 'VAT',
    categoryCode: textVal(t.CategoryCode),
    rate: numVal(t.RateApplicablePercent),
    basisAmount: numVal(t.BasisAmount),
    taxAmount: numVal(t.CalculatedAmount),
  }));

  return {
    syntax: 'CII',
    guidelineId,
    invoiceNumber: textVal(doc.ID),
    issueDate: formatDateNormalized(doc.IssueDateTime?.DateTimeString),
    typeCode: textVal(doc.TypeCode),
    currency: textVal(set.InvoiceCurrencyCode),
    buyerReference: textVal(agr.BuyerReference),
    seller: {
      name: textVal(sellerNode.Name),
      country: textVal(sellerNode.PostalTradeAddress?.CountryID),
      vatId: sellerVatId,
      taxNumber: sellerTaxNumber,
    },
    buyer: {
      name: textVal(buyerNode.Name),
      country: textVal(buyerNode.PostalTradeAddress?.CountryID),
      vatId: buyerVatId,
    },
    totals: {
      lineTotal: numVal(sum.LineTotalAmount),
      taxBasisTotal: numVal(sum.TaxBasisTotalAmount),
      taxTotal: numVal(asArray<any>(sum.TaxTotalAmount)[0]),
      grossTotal: numVal(sum.GrandTotalAmount),
      prepaidAmount: numVal(sum.TotalPrepaidAmount) ?? 0,
      duePayable: numVal(sum.DuePayableAmount),
    },
    taxBreakdown,
    lineItems,
  };
}

function extractUbl(root: any, rootName: 'Invoice' | 'CreditNote'): NormalizedInvoiceData {
  const guidelineId = textVal(root.CustomizationID);
  const sellerParty = root.AccountingSupplierParty?.Party || {};
  const buyerParty = root.AccountingCustomerParty?.Party || {};
  const sellerTaxSchemes = asArray<any>(sellerParty.PartyTaxScheme);
  let sellerVatId = '';
  let sellerTaxNumber = '';
  for (const ts of sellerTaxSchemes) {
    const schemeId = textVal(ts.TaxScheme?.ID).toUpperCase();
    const cid = textVal(ts.CompanyID);
    if (schemeId === 'VAT') sellerVatId = cid;
    else if (cid) sellerTaxNumber = cid;
  }
  const buyerVatId = textVal(asArray<any>(buyerParty.PartyTaxScheme)[0]?.CompanyID);

  const monetary = root.LegalMonetaryTotal || {};
  const rawTaxTotal = asArray<any>(root.TaxTotal)[0] || {};
  const rawLines = asArray<any>(root[rootName === 'CreditNote' ? 'CreditNoteLine' : 'InvoiceLine']);

  const lineItems: InvoiceLineItem[] = rawLines.map((li, idx) => {
    const qtyObj = li[rootName === 'CreditNote' ? 'CreditedQuantity' : 'InvoicedQuantity'];
    const taxCat = asArray<any>(li.Item?.ClassifiedTaxCategory)[0] || {};
    return {
      lineId: textVal(li.ID) || String(idx + 1),
      description: textVal(li.Item?.Name) || textVal(li.Item?.Description),
      quantity: numVal(qtyObj),
      unitCode: typeof qtyObj === 'object' && qtyObj !== null ? String(qtyObj['@_unitCode'] || '') : '',
      unitPrice: numVal(li.Price?.PriceAmount),
      lineTotal: numVal(li.LineExtensionAmount),
      vatCategory: textVal(taxCat.ID),
      vatRate: numVal(taxCat.Percent),
    };
  });

  const taxBreakdown: TaxBreakdownRow[] = asArray<any>(rawTaxTotal.TaxSubtotal).map((st) => ({
    typeCode: textVal(st.TaxCategory?.TaxScheme?.ID) || 'VAT',
    categoryCode: textVal(st.TaxCategory?.ID),
    rate: numVal(st.TaxCategory?.Percent),
    basisAmount: numVal(st.TaxableAmount),
    taxAmount: numVal(st.TaxAmount),
  }));

  return {
    syntax: 'UBL',
    guidelineId,
    invoiceNumber: textVal(root.ID),
    issueDate: formatDateNormalized(root.IssueDate),
    typeCode: textVal(root.InvoiceTypeCode || root.CreditNoteTypeCode),
    currency: textVal(root.DocumentCurrencyCode),
    buyerReference: textVal(root.BuyerReference),
    seller: {
      name: textVal(sellerParty.PartyLegalEntity?.RegistrationName) || textVal(sellerParty.PartyName?.Name),
      country: textVal(sellerParty.PostalAddress?.Country?.IdentificationCode),
      vatId: sellerVatId,
      taxNumber: sellerTaxNumber,
    },
    buyer: {
      name: textVal(buyerParty.PartyLegalEntity?.RegistrationName) || textVal(buyerParty.PartyName?.Name),
      country: textVal(buyerParty.PostalAddress?.Country?.IdentificationCode),
      vatId: buyerVatId,
    },
    totals: {
      lineTotal: numVal(monetary.LineExtensionAmount),
      taxBasisTotal: numVal(monetary.TaxExclusiveAmount),
      taxTotal: numVal(rawTaxTotal.TaxAmount),
      grossTotal: numVal(monetary.TaxInclusiveAmount),
      prepaidAmount: numVal(monetary.PrepaidAmount) ?? 0,
      duePayable: numVal(monetary.PayableAmount),
    },
    taxBreakdown,
    lineItems,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function buildExtractionMeta(
  extraction: PdfExtractionResult | ExtractionMeta | null | undefined,
  defaultStatus: ExtractionStatus = 'DIRECT_XML',
  defaultInputType: 'pdf' | 'xml' = 'xml'
): ExtractionMeta {
  if (!extraction) {
    return {
      status: defaultStatus,
      inputType: defaultInputType,
      streamsScanned: 0,
      xmlStreamsFound: 0,
      invoiceCandidatesFound: 0,
      nonInvoiceXmlRoots: [],
      encoding: null,
      selectedRootElement: null,
    };
  }
  return {
    status: extraction.status || defaultStatus,
    inputType: extraction.inputType || defaultInputType,
    streamsScanned: extraction.streamsScanned ?? 0,
    xmlStreamsFound: extraction.xmlStreamsFound ?? 0,
    invoiceCandidatesFound: extraction.invoiceCandidatesFound ?? 0,
    nonInvoiceXmlRoots: Array.isArray(extraction.nonInvoiceXmlRoots) ? extraction.nonInvoiceXmlRoots : [],
    encoding: extraction.encoding ?? null,
    selectedRootElement: extraction.selectedRootElement ?? null,
  };
}

export function validateInvoiceXml(xmlString: string, options: ValidateOptions = {}): EInvoiceResult {
  const { strictXRechnung = false, includeLineItems = true, source = 'inline.xml', extraction = null } = options;
  const failedMeta = buildExtractionMeta(extraction, 'FAILED', 'xml');

  if (!xmlString || typeof xmlString !== 'string' || !xmlString.trim()) {
    return {
      source,
      isValid: false,
      extractionStatus: failedMeta.status,
      conformanceStatus: 'NOT_EVALUATED',
      extraction: failedMeta,
      error: 'Empty XML input',
      validatedAt: new Date().toISOString(),
    };
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = xmlParser.parse(xmlString) as Record<string, unknown>;
  } catch (err) {
    return {
      source,
      isValid: false,
      extractionStatus: failedMeta.status,
      conformanceStatus: 'NOT_EVALUATED',
      extraction: failedMeta,
      error: `Malformed XML: ${err instanceof Error ? err.message : String(err)}`,
      validatedAt: new Date().toISOString(),
    };
  }

  let data: NormalizedInvoiceData;
  if (parsed.CrossIndustryInvoice) {
    data = extractCii(parsed.CrossIndustryInvoice);
  } else if (parsed.Invoice) {
    data = extractUbl(parsed.Invoice, 'Invoice');
  } else if (parsed.CreditNote) {
    data = extractUbl(parsed.CreditNote, 'CreditNote');
  } else {
    return {
      source,
      isValid: false,
      extractionStatus: failedMeta.status,
      conformanceStatus: 'NOT_EVALUATED',
      extraction: failedMeta,
      error: 'Unsupported XML root element (expected CrossIndustryInvoice, Invoice, or CreditNote)',
      validatedAt: new Date().toISOString(),
    };
  }

  const extractionMeta = buildExtractionMeta(extraction, 'DIRECT_XML', 'xml');
  const { format, profile, isXRechnung } = classifyProfile(data.guidelineId, data.syntax);
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (extraction && 'warnings' in extraction && Array.isArray(extraction.warnings)) {
    warnings.push(...extraction.warnings);
  }

  const addErr = (ruleId: string, field: string, message: string) => errors.push({ ruleId, field, message });
  const addWarn = (ruleId: string, field: string, message: string) => warnings.push({ ruleId, field, message });

  // EN 16931 mandatory business terms
  if (!data.invoiceNumber) addErr('BR-02', 'invoiceNumber', 'Missing invoice number (BT-1).');
  if (!data.issueDate) addErr('BR-03', 'issueDate', 'Missing invoice issue date (BT-2).');
  else if (!isValidIsoDate(data.issueDate)) addErr('BR-03-FMT', 'issueDate', `Invalid invoice issue date format: "${data.issueDate}".`);
  if (!data.typeCode) addErr('BR-04', 'typeCode', 'Missing invoice type code (BT-3).');
  else if (!VALID_TYPE_CODES.has(data.typeCode)) {
    addWarn('BR-04-CODE', 'typeCode', `Uncommon invoice type code "${data.typeCode}" (expected UNTDID 1001, e.g. 380 or 381).`);
  }
  if (!data.currency) addErr('BR-05', 'currency', 'Missing invoice currency code (BT-5).');
  else if (!VALID_CURRENCIES.has(data.currency.toUpperCase())) {
    addErr('BR-05-ISO', 'currency', `Invalid ISO-4217 currency code: "${data.currency}".`);
  }
  if (!data.guidelineId) addWarn('BR-01', 'guidelineId', 'Missing specification identifier (BT-24 GuidelineID / CustomizationID).');

  // Seller & Buyer checks
  if (!data.seller.name) addErr('BR-06', 'seller.name', 'Missing Seller name (BT-27).');
  if (!data.seller.country || !/^[A-Z]{2}$/i.test(data.seller.country)) {
    addErr('BR-09', 'seller.country', 'Missing or invalid 2-letter Seller country code (BT-40).');
  }
  if (!data.seller.vatId && !data.seller.taxNumber) {
    addErr('BR-CO-09', 'seller.vatId', 'Missing Seller VAT ID (BT-31) or tax registration number (BT-32).');
  }
  if (!data.buyer.name) addErr('BR-07', 'buyer.name', 'Missing Buyer name (BT-44).');
  if (!data.buyer.country || !/^[A-Z]{2}$/i.test(data.buyer.country)) {
    addErr('BR-11', 'buyer.country', 'Missing or invalid 2-letter Buyer country code (BT-55).');
  }

  // German XRechnung BT-10 Buyer Reference / Leitweg-ID rule
  if (!data.buyerReference) {
    if (strictXRechnung || isXRechnung) {
      addErr('BR-DE-15', 'buyerReference', 'Missing Buyer Reference / Leitweg-ID (BT-10), mandatory for German XRechnung.');
    } else {
      addWarn('BR-DE-15', 'buyerReference', 'Buyer Reference (BT-10) is empty (required for German XRechnung B2G / strict B2B).');
    }
  }

  // Monetary totals checks
  const t = data.totals;
  if (t.taxBasisTotal === null) addErr('BR-13', 'totals.taxBasisTotal', 'Missing invoice total without VAT (BT-109).');
  if (t.grossTotal === null) addErr('BR-14', 'totals.grossTotal', 'Missing invoice total with VAT (BT-112).');
  if (t.duePayable === null) addErr('BR-15', 'totals.duePayable', 'Missing amount due for payment (BT-115).');
  if (t.taxBasisTotal !== null && t.taxTotal !== null && t.grossTotal !== null) {
    const expectedGross = round2(t.taxBasisTotal + t.taxTotal);
    if (!approxEq(expectedGross, t.grossTotal)) {
      addErr('BR-CO-15', 'totals.grossTotal', `Arithmetic mismatch: taxBasisTotal (${t.taxBasisTotal}) + taxTotal (${t.taxTotal}) = ${expectedGross}, expected grossTotal ${t.grossTotal}.`);
    }
  }
  if (t.grossTotal !== null && t.duePayable !== null) {
    const expectedDue = round2(t.grossTotal - (t.prepaidAmount || 0));
    if (!approxEq(expectedDue, t.duePayable)) {
      addErr('BR-CO-16', 'totals.duePayable', `Arithmetic mismatch: grossTotal (${t.grossTotal}) - prepaidAmount (${t.prepaidAmount}) = ${expectedDue}, expected duePayable ${t.duePayable}.`);
    }
  }

  // Tax breakdown cross-checks (EN 16931 BR-CO-14 & BR-S-09)
  if (data.taxBreakdown.length > 0) {
    const hasAnyTaxAmount = data.taxBreakdown.some((tb) => tb.taxAmount !== null);
    if (t.taxTotal !== null && hasAnyTaxAmount) {
      const breakdownTaxSum = round2(data.taxBreakdown.reduce((acc, tb) => acc + (tb.taxAmount || 0), 0));
      if (!approxEq(breakdownTaxSum, t.taxTotal)) {
        addErr('BR-CO-14', 'totals.taxTotal', `Arithmetic mismatch: sum of taxBreakdown taxAmount (${breakdownTaxSum}) does not match header taxTotal (${t.taxTotal}).`);
      }
    }
    data.taxBreakdown.forEach((tb, idx) => {
      if (tb.basisAmount !== null && tb.rate !== null && tb.taxAmount !== null) {
        const expectedTax = round2((tb.basisAmount * tb.rate) / 100);
        if (!approxEq(expectedTax, tb.taxAmount)) {
          addErr('BR-S-09', `taxBreakdown[${idx}]`, `Tax calculation mismatch: basisAmount (${tb.basisAmount}) * rate (${tb.rate}%) = ${expectedTax}, expected taxAmount ${tb.taxAmount}.`);
        }
      }
    });
  }

  // Line items cross-check
  if (data.lineItems.length > 0) {
    const lineSum = round2(data.lineItems.reduce((acc, it) => acc + (it.lineTotal || 0), 0));
    if (t.lineTotal !== null && !approxEq(lineSum, t.lineTotal)) {
      addErr('BR-CO-10', 'totals.lineTotal', `Sum of line item totals (${lineSum}) does not match header lineTotal (${t.lineTotal}).`);
    }
    for (const it of data.lineItems) {
      if (it.quantity !== null && it.unitPrice !== null && it.lineTotal !== null) {
        const expectedLine = round2(it.quantity * it.unitPrice);
        if (!approxEq(expectedLine, it.lineTotal)) {
          addWarn('BR-LINE-SUM', `lineItems[${it.lineId}]`, `qty (${it.quantity}) * unitPrice (${it.unitPrice}) = ${expectedLine} differs from lineTotal (${it.lineTotal}).`);
        }
      }
    }
  } else if (profile !== 'MINIMUM' && profile !== 'BASIC WL') {
    addWarn('BR-16', 'lineItems', 'No invoice line items present (expected for EN 16931 / EXTENDED / XRechnung).');
  }

  const conformanceStatus: ConformanceStatus = errors.length === 0 ? 'PASS' : 'FAIL';
  const result: EInvoiceResult = {
    source,
    isValid: conformanceStatus === 'PASS',
    extractionStatus: extractionMeta.status,
    conformanceStatus,
    extraction: extractionMeta,
    format,
    profile,
    syntax: data.syntax,
    guidelineId: data.guidelineId,
    invoiceNumber: data.invoiceNumber,
    issueDate: data.issueDate,
    typeCode: data.typeCode,
    currency: data.currency,
    buyerReference: data.buyerReference,
    sellerName: data.seller.name,
    buyerName: data.buyer.name,
    grossTotal: t.grossTotal,
    seller: data.seller,
    buyer: data.buyer,
    totals: t,
    taxBreakdown: data.taxBreakdown,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
    validatedAt: new Date().toISOString(),
    error: null,
  };

  if (includeLineItems) {
    result.lineItems = data.lineItems;
    result.csvLineItems = buildCsvLineItems(data.lineItems);
  }

  return result;
}

export async function processInvoiceBytes(
  bytes: Uint8Array,
  fileName: string,
  options: Omit<ValidateOptions, 'source' | 'extraction'> = {}
): Promise<EInvoiceResult> {
  const source = fileName.trim() || 'invoice';
  const magic = bytes.byteLength >= 5 ? bytesToLatin1(bytes.subarray(0, 5)) : '';
  const looksPdf = magic === '%PDF-' || source.toLowerCase().endsWith('.pdf');

  if (looksPdf) {
    const ext = await extractInvoiceXmlFromPdfBytes(bytes);
    if (!ext.xml) {
      const extra =
        ext.nonInvoiceXmlRoots.length > 0
          ? ` (found ${ext.nonInvoiceXmlRoots.length} non-invoice XML stream${ext.nonInvoiceXmlRoots.length > 1 ? 's' : ''}: ${ext.nonInvoiceXmlRoots.join(', ')})`
          : '';
      return {
        source,
        isValid: false,
        extractionStatus: 'NO_INVOICE_XML',
        conformanceStatus: 'NOT_EVALUATED',
        extraction: buildExtractionMeta(ext, 'NO_INVOICE_XML', 'pdf'),
        error: `No embedded ZUGFeRD / Factur-X / CrossIndustryInvoice XML found in PDF/A-3 file${extra}.`,
        validatedAt: new Date().toISOString(),
      };
    }
    return validateInvoiceXml(ext.xml, { ...options, source, extraction: ext });
  }

  const xmlText = utf8Decoder.decode(bytes);
  return validateInvoiceXml(xmlText, { ...options, source });
}

export function buildBatchSummaryCsv(results: EInvoiceResult[]): string {
  const header = [
    'source',
    'extractionStatus',
    'conformanceStatus',
    'isValid',
    'format',
    'profile',
    'syntax',
    'invoiceNumber',
    'issueDate',
    'typeCode',
    'currency',
    'buyerReference',
    'sellerName',
    'sellerVatId',
    'sellerCountry',
    'buyerName',
    'buyerCountry',
    'taxBasisTotal',
    'taxTotal',
    'grossTotal',
    'duePayable',
    'errorCount',
    'warningCount',
    'errorRules',
    'error',
  ].join(',');

  const rows = results.map((r) =>
    [
      r.source,
      r.extractionStatus,
      r.conformanceStatus,
      r.isValid,
      r.format ?? '',
      r.profile ?? '',
      r.syntax ?? '',
      r.invoiceNumber ?? '',
      r.issueDate ?? '',
      r.typeCode ?? '',
      r.currency ?? '',
      r.buyerReference ?? '',
      r.seller?.name ?? '',
      r.seller?.vatId || r.seller?.taxNumber || '',
      r.seller?.country ?? '',
      r.buyer?.name ?? '',
      r.buyer?.country ?? '',
      r.totals?.taxBasisTotal ?? '',
      r.totals?.taxTotal ?? '',
      r.totals?.grossTotal ?? '',
      r.totals?.duePayable ?? '',
      r.errorCount ?? 0,
      r.warningCount ?? 0,
      (r.errors ?? []).map((e) => e.ruleId).join(';'),
      r.error ?? '',
    ]
      .map(csvEscape)
      .join(',')
  );

  return [header, ...rows].join('\n');
}

export function buildBatchLineItemsCsv(results: EInvoiceResult[]): string {
  const header = 'source,invoiceNumber,issueDate,currency,lineId,description,quantity,unitCode,unitPrice,lineTotal,vatCategory,vatRate';
  const rows: string[] = [];
  for (const r of results) {
    if (!r.lineItems || r.lineItems.length === 0) continue;
    for (const it of r.lineItems) {
      rows.push(
        [
          r.source,
          r.invoiceNumber ?? '',
          r.issueDate ?? '',
          r.currency ?? '',
          it.lineId,
          it.description,
          it.quantity,
          it.unitCode,
          it.unitPrice,
          it.lineTotal,
          it.vatCategory,
          it.vatRate,
        ]
          .map(csvEscape)
          .join(',')
      );
    }
  }
  return [header, ...rows].join('\n');
}

export function encodeUtf8(str: string): Uint8Array {
  return utf8Encoder.encode(str);
}

export const SAMPLE_ZUGFERD_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:en16931</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>00421-2027</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime><udt:DateTimeString format="102">20270104</udt:DateTimeString></ram:IssueDateTime>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument><ram:LineID>1</ram:LineID></ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct><ram:Name>Packaging Compliance Audit</ram:Name></ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement><ram:NetPriceProductTradePrice><ram:ChargeAmount>250.00</ram:ChargeAmount></ram:NetPriceProductTradePrice></ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery><ram:BilledQuantity unitCode="EA">2</ram:BilledQuantity></ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax><ram:TypeCode>VAT</ram:TypeCode><ram:CategoryCode>S</ram:CategoryCode><ram:RateApplicablePercent>19.00</ram:RateApplicablePercent></ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>500.00</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:BuyerReference>PO-9876</ram:BuyerReference>
      <ram:SellerTradeParty>
        <ram:Name>Muster GmbH</ram:Name>
        <ram:PostalTradeAddress><ram:CountryID>DE</ram:CountryID></ram:PostalTradeAddress>
        <ram:SpecifiedTaxRegistration><ram:ID schemeID="VA">DE123456789</ram:ID></ram:SpecifiedTaxRegistration>
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>Client SAS</ram:Name>
        <ram:PostalTradeAddress><ram:CountryID>FR</ram:CountryID></ram:PostalTradeAddress>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
      <ram:ApplicableTradeTax>
        <ram:CalculatedAmount>95.00</ram:CalculatedAmount>
        <ram:TypeCode>VAT</ram:TypeCode>
        <ram:BasisAmount>500.00</ram:BasisAmount>
        <ram:CategoryCode>S</ram:CategoryCode>
        <ram:RateApplicablePercent>19.00</ram:RateApplicablePercent>
      </ram:ApplicableTradeTax>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>500.00</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>500.00</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="EUR">95.00</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>595.00</ram:GrandTotalAmount>
        <ram:TotalPrepaidAmount>100.00</ram:TotalPrepaidAmount>
        <ram:DuePayableAmount>495.00</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;

export const SAMPLE_XRECHNUNG_XML = `<?xml version="1.0" encoding="UTF-8"?>
<ubl:Invoice xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ID>XR-2027-09</cbc:ID>
  <cbc:IssueDate>2027-01-04</cbc:IssueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>
  <cbc:BuyerReference>04011000-12345-67</cbc:BuyerReference>
  <cac:AccountingSupplierParty><cac:Party>
    <cac:PostalAddress><cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cbc:CompanyID>DE999888777</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme>
    <cac:PartyLegalEntity><cbc:RegistrationName>Nordic Tech GmbH</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty><cac:Party>
    <cac:PostalAddress><cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country></cac:PostalAddress>
    <cac:PartyLegalEntity><cbc:RegistrationName>Behoerde Berlin</cbc:RegistrationName></cac:PartyLegalEntity>
  </cac:Party></cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">38.00</cbc:TaxAmount>
    <cac:TaxSubtotal><cbc:TaxableAmount currencyID="EUR">200.00</cbc:TaxableAmount><cbc:TaxAmount currencyID="EUR">38.00</cbc:TaxAmount>
      <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">200.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">200.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">238.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">238.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="HUR">2</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">200.00</cbc:LineExtensionAmount>
    <cac:Item><cbc:Name>Support Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>
</ubl:Invoice>`;
