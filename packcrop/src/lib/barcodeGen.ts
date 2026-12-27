import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export type BarcodeSymbology = 'code128' | 'code39' | 'upca' | 'ean13';

export type BarcodeLabelFormat =
  | 'thermal-2.25x1.25'
  | 'thermal-2x1'
  | 'thermal-3x1'
  | 'thermal-4x2'
  | 'thermal-4x6'
  | 'avery-5160-30up'
  | 'a4-24up';

export interface BarcodeItem {
  code: string;
  title?: string;
  note?: string;
  qty: number;
}

export interface EncodedBarcode {
  symbology: BarcodeSymbology;
  normalizedValue: string;
  /** Binary string where '1' = black bar and '0' = white space */
  modules: string;
}

export interface BarcodeFormatSpec {
  id: BarcodeLabelFormat;
  label: string;
  kind: 'thermal' | 'sheet';
  pageWidthPt: number;
  pageHeightPt: number;
  cols: number;
  rows: number;
  cellWidthPt: number;
  cellHeightPt: number;
  marginLeftPt: number;
  marginTopPt: number;
  colGapPt: number;
  rowGapPt: number;
}

export const BARCODE_FORMATS: BarcodeFormatSpec[] = [
  {
    id: 'thermal-2.25x1.25',
    label: '2.25×1.25" Thermal (FBA FNSKU)',
    kind: 'thermal',
    pageWidthPt: 2.25 * 72,
    pageHeightPt: 1.25 * 72,
    cols: 1,
    rows: 1,
    cellWidthPt: 2.25 * 72,
    cellHeightPt: 1.25 * 72,
    marginLeftPt: 0,
    marginTopPt: 0,
    colGapPt: 0,
    rowGapPt: 0,
  },
  {
    id: 'thermal-2x1',
    label: '2×1" Thermal (Compact SKU)',
    kind: 'thermal',
    pageWidthPt: 2 * 72,
    pageHeightPt: 1 * 72,
    cols: 1,
    rows: 1,
    cellWidthPt: 2 * 72,
    cellHeightPt: 1 * 72,
    marginLeftPt: 0,
    marginTopPt: 0,
    colGapPt: 0,
    rowGapPt: 0,
  },
  {
    id: 'thermal-3x1',
    label: '3×1" Thermal (Shelf / Retail)',
    kind: 'thermal',
    pageWidthPt: 3 * 72,
    pageHeightPt: 1 * 72,
    cols: 1,
    rows: 1,
    cellWidthPt: 3 * 72,
    cellHeightPt: 1 * 72,
    marginLeftPt: 0,
    marginTopPt: 0,
    colGapPt: 0,
    rowGapPt: 0,
  },
  {
    id: 'thermal-4x2',
    label: '4×2" Thermal (Bin / Pallet Tag)',
    kind: 'thermal',
    pageWidthPt: 4 * 72,
    pageHeightPt: 2 * 72,
    cols: 1,
    rows: 1,
    cellWidthPt: 4 * 72,
    cellHeightPt: 2 * 72,
    marginLeftPt: 0,
    marginTopPt: 0,
    colGapPt: 0,
    rowGapPt: 0,
  },
  {
    id: 'thermal-4x6',
    label: '4×6" Thermal (Large Carton)',
    kind: 'thermal',
    pageWidthPt: 4 * 72,
    pageHeightPt: 6 * 72,
    cols: 1,
    rows: 1,
    cellWidthPt: 4 * 72,
    cellHeightPt: 6 * 72,
    marginLeftPt: 0,
    marginTopPt: 0,
    colGapPt: 0,
    rowGapPt: 0,
  },
  {
    id: 'avery-5160-30up',
    label: 'Avery 5160 (30-Up US Letter)',
    kind: 'sheet',
    pageWidthPt: 612,
    pageHeightPt: 792,
    cols: 3,
    rows: 10,
    cellWidthPt: 2.625 * 72,
    cellHeightPt: 1 * 72,
    marginLeftPt: 0.1875 * 72,
    marginTopPt: 0.5 * 72,
    colGapPt: 0.125 * 72,
    rowGapPt: 0,
  },
  {
    id: 'a4-24up',
    label: 'A4 24-Up Sheet (70×37 mm)',
    kind: 'sheet',
    pageWidthPt: 595.28,
    pageHeightPt: 841.89,
    cols: 3,
    rows: 8,
    cellWidthPt: (70 / 25.4) * 72,
    cellHeightPt: (37 / 25.4) * 72,
    marginLeftPt: 0,
    marginTopPt: (0.5 / 25.4) * 72,
    colGapPt: 0,
    rowGapPt: 0,
  },
];

export function getBarcodeFormatSpec(format: BarcodeLabelFormat): BarcodeFormatSpec {
  return BARCODE_FORMATS.find((f) => f.id === format) ?? BARCODE_FORMATS[0];
}

// Complete ISO/IEC 15417 Code 128 pattern table (indices 0..106)
// Each entry represents alternating bar/space module widths.
const CODE128_PATTERNS: readonly string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', // 0-7
  '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', // 8-15
  '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', // 16-23
  '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', // 24-31
  '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', // 32-39
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', // 40-47
  '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', // 48-55
  '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', // 56-63
  '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', // 64-71
  '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', // 72-79
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', // 80-87
  '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', // 88-95
  '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', // 96-103
  '211214', '211232', '2331112', // 104=Start B, 105=Start C, 106=Stop
];

function widthsToModules(pattern: string): string {
  let out = '';
  for (let i = 0; i < pattern.length; i++) {
    const w = pattern.charCodeAt(i) - 48;
    out += (i % 2 === 0 ? '1' : '0').repeat(w);
  }
  return out;
}

/**
 * Encodes printable ASCII (32..126) using ISO/IEC 15417 Code 128B.
 */
export function encodeCode128(raw: string): EncodedBarcode {
  const text = raw.trim();
  if (!text) {
    throw new Error('Code 128 value cannot be empty.');
  }
  const codes: number[] = [104]; // Start B
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    if (ch < 32 || ch > 126) {
      throw new Error(`Code 128B supports printable ASCII only (invalid character "${text[i]}").`);
    }
    codes.push(ch - 32);
  }
  let checksum = 104;
  for (let i = 1; i < codes.length; i++) {
    checksum += codes[i] * i;
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  const modules = codes.map((c) => widthsToModules(CODE128_PATTERNS[c])).join('');
  return {
    symbology: 'code128',
    normalizedValue: text,
    modules,
  };
}

// Standard Code 39 table: 9 alternating bar/space elements (n = 1 module, w = 3 modules)
const CODE39_PATTERNS: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw',
  C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn',
  G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww',
  O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn',
  S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw',
  W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn',
};

/**
 * Encodes uppercase alphanumeric warehouse strings using Code 39.
 */
export function encodeCode39(raw: string): EncodedBarcode {
  const value = raw.trim().toUpperCase();
  if (!value) {
    throw new Error('Code 39 value cannot be empty.');
  }
  const wrapped = `*${value}*`;
  const parts: string[] = [];
  for (let i = 0; i < wrapped.length; i++) {
    const ch = wrapped[i];
    if (ch === '*' && i > 0 && i < wrapped.length - 1) {
      throw new Error('Code 39 value cannot contain literal "*" characters.');
    }
    const pat = CODE39_PATTERNS[ch];
    if (!pat) {
      throw new Error(`Unsupported Code 39 character: "${ch}".`);
    }
    let chunk = '';
    for (let j = 0; j < pat.length; j++) {
      const w = pat[j] === 'w' ? 3 : 1;
      chunk += (j % 2 === 0 ? '1' : '0').repeat(w);
    }
    parts.push(chunk);
  }
  return {
    symbology: 'code39',
    normalizedValue: value,
    modules: parts.join('0'),
  };
}

// GS1 EAN/UPC digit encoding sets
const EAN_L = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
];
const EAN_G = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
];
const EAN_R = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
];
const EAN13_PARITY = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
];

/**
 * Standard GS1 Mod-10 check digit calculation for UPC-A (11 digits) and EAN-13 (12 digits).
 */
export function calculateGs1CheckDigit(digits: string): number {
  if (!/^\d+$/.test(digits)) {
    throw new Error('GS1 digits must contain numbers only.');
  }
  let sum = 0;
  for (let i = digits.length - 1, pos = 0; i >= 0; i--, pos++) {
    const d = digits.charCodeAt(i) - 48;
    sum += pos % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10;
}

export function encodeUpcA(raw: string): EncodedBarcode {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 11 && digits.length !== 12) {
    throw new Error('UPC-A requires 11 digits (auto check digit) or 12 digits.');
  }
  const body = digits.slice(0, 11);
  const expected = calculateGs1CheckDigit(body);
  if (digits.length === 12 && Number(digits[11]) !== expected) {
    throw new Error(`Invalid UPC-A check digit: expected ${expected}, got ${digits[11]}.`);
  }
  const full = `${body}${expected}`;
  let modules = '101';
  for (let i = 0; i < 6; i++) modules += EAN_L[Number(full[i])];
  modules += '01010';
  for (let i = 6; i < 12; i++) modules += EAN_R[Number(full[i])];
  modules += '101';
  return {
    symbology: 'upca',
    normalizedValue: full,
    modules,
  };
}

export function encodeEan13(raw: string): EncodedBarcode {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 12 && digits.length !== 13) {
    throw new Error('EAN-13 requires 12 digits (auto check digit) or 13 digits.');
  }
  const body = digits.slice(0, 12);
  const expected = calculateGs1CheckDigit(body);
  if (digits.length === 13 && Number(digits[12]) !== expected) {
    throw new Error(`Invalid EAN-13 check digit: expected ${expected}, got ${digits[12]}.`);
  }
  const full = `${body}${expected}`;
  const parity = EAN13_PARITY[Number(full[0])];
  let modules = '101';
  for (let i = 1; i <= 6; i++) {
    const d = Number(full[i]);
    modules += parity[i - 1] === 'L' ? EAN_L[d] : EAN_G[d];
  }
  modules += '01010';
  for (let i = 7; i <= 12; i++) {
    modules += EAN_R[Number(full[i])];
  }
  modules += '101';
  return {
    symbology: 'ean13',
    normalizedValue: full,
    modules,
  };
}

export function encodeBarcode(symbology: BarcodeSymbology, raw: string): EncodedBarcode {
  switch (symbology) {
    case 'code39':
      return encodeCode39(raw);
    case 'upca':
      return encodeUpcA(raw);
    case 'ean13':
      return encodeEan13(raw);
    case 'code128':
    default:
      return encodeCode128(raw);
  }
}

export const MAX_BATCH_LABELS = 1000;

/**
 * Parses CSV or TSV lines formatted as: code[, title[, note[, qty]]]
 */
export function parseBatchCsv(raw: string): BarcodeItem[] {
  const lines = raw.split(/\r?\n/);
  const items: BarcodeItem[] = [];
  let total = 0;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx].trim();
    if (!line) continue;

    const delimiter = line.includes('\t') ? '\t' : ',';
    const cols = splitCsvLine(line, delimiter).map((c) => c.trim());
    const code = cols[0] ?? '';
    if (!code) continue;

    // Skip obvious header row on first non-empty line
    if (idx === 0 && /^(code|sku|fnsku|barcode|upc|ean)$/i.test(code)) {
      continue;
    }

    const title = cols[1] || '';
    const note = cols[2] || '';
    const rawQty = cols[3] !== undefined && cols[3] !== '' ? Number(cols[3]) : 1;
    const qty = Math.max(1, Math.min(500, Number.isFinite(rawQty) ? Math.floor(rawQty) : 1));
    const allowed = Math.max(0, MAX_BATCH_LABELS - total);
    if (allowed <= 0) break;
    const clampedQty = Math.min(qty, allowed);
    items.push({ code, title, note, qty: clampedQty });
    total += clampedQty;
  }

  return items;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders an encoded barcode as crisp vector SVG with proper quiet zones.
 */
export function barcodeToSvg(
  encoded: EncodedBarcode,
  opts?: { barHeight?: number; moduleWidth?: number; showText?: boolean; quietZone?: number }
): string {
  const barHeight = opts?.barHeight ?? 68;
  const moduleWidth = opts?.moduleWidth ?? 2;
  const showText = opts?.showText ?? true;
  const quiet = opts?.quietZone ?? 10;

  const totalModules = encoded.modules.length + quiet * 2;
  const width = totalModules * moduleWidth;
  const textHeight = showText ? 20 : 0;
  const height = barHeight + textHeight + 8;

  const rects: string[] = [];
  let runStart = -1;
  for (let i = 0; i <= encoded.modules.length; i++) {
    const isBar = i < encoded.modules.length && encoded.modules[i] === '1';
    if (isBar && runStart === -1) {
      runStart = i;
    } else if (!isBar && runStart !== -1) {
      const x = (quiet + runStart) * moduleWidth;
      const w = (i - runStart) * moduleWidth;
      rects.push(`<rect x="${x}" y="4" width="${w}" height="${barHeight}" fill="#0f172a"/>`);
      runStart = -1;
    }
  }

  const textEl = showText
    ? `<text x="${width / 2}" y="${barHeight + 20}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="13" font-weight="600" fill="#0f172a">${escapeXml(encoded.normalizedValue)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Barcode ${escapeXml(encoded.normalizedValue)}">
  <rect width="${width}" height="${height}" fill="#ffffff"/>
  ${rects.join('\n  ')}
  ${textEl}
</svg>`;
}

export interface GenerateBarcodePdfOptions {
  symbology: BarcodeSymbology;
  format: BarcodeLabelFormat;
  showText: boolean;
  /** 0-indexed slots already peeled/used on Sheet 1 (applies to sheet formats only) */
  skippedSlots?: number[];
}

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1))}…`;
}

/**
 * Generates a 100% vector multi-page PDF of thermal or sheet-imposed barcode labels.
 */
export async function generateBarcodePdf(
  items: BarcodeItem[],
  options: GenerateBarcodePdfOptions
): Promise<{ bytes: Uint8Array; totalLabels: number; pageCount: number }> {
  const spec = getBarcodeFormatSpec(options.format);
  const expanded: Array<{ encoded: EncodedBarcode; title: string; note: string }> = [];

  for (const item of items) {
    if (!item.code.trim()) continue;
    const encoded = encodeBarcode(options.symbology, item.code);
    const qty = Math.max(1, Math.min(500, Math.floor(item.qty || 1)));
    for (let i = 0; i < qty; i++) {
      if (expanded.length >= MAX_BATCH_LABELS) break;
      expanded.push({
        encoded,
        title: (item.title ?? '').trim(),
        note: (item.note ?? '').trim(),
      });
    }
    if (expanded.length >= MAX_BATCH_LABELS) break;
  }

  if (expanded.length === 0) {
    throw new Error('Add at least one valid barcode before generating a PDF.');
  }

  const doc = await PDFDocument.create();
  doc.setTitle('PackCrop Vector Barcode Labels');
  doc.setProducer('PackCrop (100% Local Vector Barcode Engine)');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const drawLabelInRect = (
    page: ReturnType<PDFDocument['addPage']>,
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    entry: { encoded: EncodedBarcode; title: string; note: string }
  ) => {
    const padX = Math.max(6, rw * 0.06);
    const padY = Math.max(4, rh * 0.06);
    const innerW = rw - padX * 2;
    let topCursor = ry + rh - padY;

    // Title
    if (entry.title) {
      const titleSize = Math.max(6, Math.min(13, rh * 0.12));
      const maxChars = Math.max(10, Math.floor(innerW / (titleSize * 0.54)));
      const labelTitle = truncateText(entry.title, maxChars);
      const tw = fontBold.widthOfTextAtSize(labelTitle, titleSize);
      page.drawText(labelTitle, {
        x: rx + (rw - tw) / 2,
        y: topCursor - titleSize,
        size: titleSize,
        font: fontBold,
        color: rgb(0.06, 0.09, 0.16),
      });
      topCursor -= titleSize + 3;
    }

    // Reserve bottom space for note + human-readable barcode digits
    let bottomCursor = ry + padY;
    if (entry.note) {
      const noteSize = Math.max(5.5, Math.min(10, rh * 0.095));
      const maxChars = Math.max(12, Math.floor(innerW / (noteSize * 0.52)));
      const noteStr = truncateText(entry.note, maxChars);
      const nw = font.widthOfTextAtSize(noteStr, noteSize);
      page.drawText(noteStr, {
        x: rx + (rw - nw) / 2,
        y: bottomCursor,
        size: noteSize,
        font,
        color: rgb(0.28, 0.33, 0.41),
      });
      bottomCursor += noteSize + 2.5;
    }

    if (options.showText) {
      const codeSize = Math.max(6.5, Math.min(12, rh * 0.12));
      const cw = font.widthOfTextAtSize(entry.encoded.normalizedValue, codeSize);
      page.drawText(entry.encoded.normalizedValue, {
        x: rx + (rw - cw) / 2,
        y: bottomCursor,
        size: codeSize,
        font,
        color: rgb(0.06, 0.09, 0.16),
      });
      bottomCursor += codeSize + 2.5;
    }

    const barTop = topCursor - 1;
    const barHeight = Math.max(14, barTop - bottomCursor);
    const barY = bottomCursor;

    const mods = entry.encoded.modules;
    const quietModules = 10;
    const moduleW = Math.min(
      spec.kind === 'thermal' && rh >= 250 ? 2.6 : 1.6,
      innerW / (mods.length + quietModules * 2)
    );
    const totalBarcodeW = mods.length * moduleW;
    const startX = rx + (rw - totalBarcodeW) / 2;

    let runStart = -1;
    for (let i = 0; i <= mods.length; i++) {
      const isBar = i < mods.length && mods[i] === '1';
      if (isBar && runStart === -1) {
        runStart = i;
      } else if (!isBar && runStart !== -1) {
        page.drawRectangle({
          x: startX + runStart * moduleW,
          y: barY,
          width: (i - runStart) * moduleW,
          height: barHeight,
          color: rgb(0, 0, 0),
        });
        runStart = -1;
      }
    }
  };

  if (spec.kind === 'thermal') {
    for (const entry of expanded) {
      const page = doc.addPage([spec.pageWidthPt, spec.pageHeightPt]);
      drawLabelInRect(page, 0, 0, spec.pageWidthPt, spec.pageHeightPt, entry);
    }
  } else {
    const slotsPerSheet = spec.cols * spec.rows;
    const skippedSet = new Set(
      (options.skippedSlots ?? []).filter((s) => Number.isInteger(s) && s >= 0 && s < slotsPerSheet)
    );
    let idx = 0;
    let sheetIdx = 0;

    while (idx < expanded.length) {
      const page = doc.addPage([spec.pageWidthPt, spec.pageHeightPt]);
      for (let slot = 0; slot < slotsPerSheet && idx < expanded.length; slot++) {
        if (sheetIdx === 0 && skippedSet.has(slot)) continue;
        const row = Math.floor(slot / spec.cols);
        const col = slot % spec.cols;
        const x = spec.marginLeftPt + col * (spec.cellWidthPt + spec.colGapPt);
        const yFromTop = spec.marginTopPt + row * (spec.cellHeightPt + spec.rowGapPt);
        const y = spec.pageHeightPt - yFromTop - spec.cellHeightPt;
        drawLabelInRect(page, x, y, spec.cellWidthPt, spec.cellHeightPt, expanded[idx]);
        idx++;
      }
      sheetIdx++;
    }
  }

  const bytes = await doc.save({ useObjectStreams: true });
  return {
    bytes,
    totalLabels: expanded.length,
    pageCount: doc.getPageCount(),
  };
}
