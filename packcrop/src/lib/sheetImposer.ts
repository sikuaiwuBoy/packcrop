import { PDFDocument, degrees, rgb } from 'pdf-lib';
import { computePlacement, type TargetLabelSize } from './pdfCrop';

export interface SheetTemplate {
  id: string;
  name: string;
  paperLabel: string;
  description: string;
  pageWidthPt: number;
  pageHeightPt: number;
  cols: number;
  rows: number;
  marginLeftPt: number;
  marginTopPt: number;
  labelWidthPt: number;
  labelHeightPt: number;
  hGapPt: number;
  vGapPt: number;
  defaultThermalTarget: TargetLabelSize;
}

export const SHEET_TEMPLATES: SheetTemplate[] = [
  {
    id: 'avery-5160',
    name: 'Avery 5160 / FBA 30-Up',
    paperLabel: 'US Letter (8.5 × 11 in)',
    description: 'Standard Amazon FBA FNSKU & address sheet (2.625 × 1 in)',
    pageWidthPt: 612,
    pageHeightPt: 792,
    cols: 3,
    rows: 10,
    marginLeftPt: 13.5,
    marginTopPt: 36,
    labelWidthPt: 189,
    labelHeightPt: 72,
    hGapPt: 9,
    vGapPt: 0,
    defaultThermalTarget: '2.25x1.25',
  },
  {
    id: 'letter-4up',
    name: 'US Letter 4-Up (Quadrant)',
    paperLabel: 'US Letter (8.5 × 11 in)',
    description: '4 large shipping labels per sheet (4 × 5.25 in each)',
    pageWidthPt: 612,
    pageHeightPt: 792,
    cols: 2,
    rows: 2,
    marginLeftPt: 18,
    marginTopPt: 18,
    labelWidthPt: 279,
    labelHeightPt: 369,
    hGapPt: 18,
    vGapPt: 18,
    defaultThermalTarget: '4x6',
  },
  {
    id: 'a4-4up',
    name: 'A4 4-Up (Quadrant)',
    paperLabel: 'A4 (210 × 297 mm)',
    description: '4 shipping labels per A4 sheet (99 × 139 mm each)',
    pageWidthPt: 595.28,
    pageHeightPt: 841.89,
    cols: 2,
    rows: 2,
    marginLeftPt: 14.17,
    marginTopPt: 21.26,
    labelWidthPt: 277.8,
    labelHeightPt: 394.02,
    hGapPt: 11.34,
    vGapPt: 11.34,
    defaultThermalTarget: 'a6',
  },
  {
    id: 'a4-2up',
    name: 'A4 2-Up (Half-Sheet)',
    paperLabel: 'A4 (210 × 297 mm)',
    description: '2 shipping labels stacked per A4 sheet (eBay / Royal Mail / DHL)',
    pageWidthPt: 595.28,
    pageHeightPt: 841.89,
    cols: 1,
    rows: 2,
    marginLeftPt: 18,
    marginTopPt: 18,
    labelWidthPt: 559.28,
    labelHeightPt: 394.94,
    hGapPt: 0,
    vGapPt: 16,
    defaultThermalTarget: '4x6',
  },
  {
    id: 'letter-2up',
    name: 'US Letter 2-Up (Half-Sheet)',
    paperLabel: 'US Letter (8.5 × 11 in)',
    description: '2 shipping labels stacked per Letter sheet (Avery 8126 / 5126)',
    pageWidthPt: 612,
    pageHeightPt: 792,
    cols: 1,
    rows: 2,
    marginLeftPt: 24,
    marginTopPt: 24,
    labelWidthPt: 564,
    labelHeightPt: 360,
    hGapPt: 0,
    vGapPt: 24,
    defaultThermalTarget: '4x6',
  },
  {
    id: 'a4-24up',
    name: 'A4 24-Up (EU FBA)',
    paperLabel: 'A4 (210 × 297 mm)',
    description: 'Standard European Amazon FBA 3×8 barcode sheet (70 × 36 mm)',
    pageWidthPt: 595.28,
    pageHeightPt: 841.89,
    cols: 3,
    rows: 8,
    marginLeftPt: 0,
    marginTopPt: 12.76,
    labelWidthPt: 198.43,
    labelHeightPt: 102.05,
    hGapPt: 0,
    vGapPt: 0,
    defaultThermalTarget: '2.25x1.25',
  },
  {
    id: 'a4-21up',
    name: 'A4 21-Up (Address / FBA)',
    paperLabel: 'A4 (210 × 297 mm)',
    description: 'Avery L7160 / EU 3×7 sheet (63.5 × 38.1 mm)',
    pageWidthPt: 595.28,
    pageHeightPt: 841.89,
    cols: 3,
    rows: 7,
    marginLeftPt: 20.41,
    marginTopPt: 43.09,
    labelWidthPt: 180,
    labelHeightPt: 108,
    hGapPt: 7.23,
    vGapPt: 0,
    defaultThermalTarget: '2.25x1.25',
  },
  {
    id: 'letter-40up',
    name: 'US Letter 40-Up (FBA Compact)',
    paperLabel: 'US Letter (8.5 × 11 in)',
    description: 'Amazon FBA 4×10 compact barcode sheet (52.5 × 29.7 mm)',
    pageWidthPt: 612,
    pageHeightPt: 792,
    cols: 4,
    rows: 10,
    marginLeftPt: 12,
    marginTopPt: 36,
    labelWidthPt: 144,
    labelHeightPt: 72,
    hGapPt: 4,
    vGapPt: 0,
    defaultThermalTarget: '2x1',
  },
];

export function getSheetTemplate(id: string): SheetTemplate {
  const found = SHEET_TEMPLATES.find((t) => t.id === id);
  return found ?? SHEET_TEMPLATES[0];
}

export interface SlotRectPt {
  index: number;
  row: number;
  col: number;
  /** PDF coordinate space (bottom-left origin) */
  left: number;
  bottom: number;
  right: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Computes exact PDF-space slot bounding boxes scaled to the actual page size
 * when source dimensions differ slightly from nominal template dimensions.
 */
export function getSheetSlots(
  template: SheetTemplate,
  actualPageWidthPt = template.pageWidthPt,
  actualPageHeightPt = template.pageHeightPt
): SlotRectPt[] {
  const scaleX = actualPageWidthPt / template.pageWidthPt;
  const scaleY = actualPageHeightPt / template.pageHeightPt;

  const slots: SlotRectPt[] = [];
  for (let row = 0; row < template.rows; row++) {
    for (let col = 0; col < template.cols; col++) {
      const index = row * template.cols + col;
      const left = (template.marginLeftPt + col * (template.labelWidthPt + template.hGapPt)) * scaleX;
      const width = template.labelWidthPt * scaleX;
      const topFromTop =
        (template.marginTopPt + row * (template.labelHeightPt + template.vGapPt)) * scaleY;
      const height = template.labelHeightPt * scaleY;
      const top = actualPageHeightPt - topFromTop;
      const bottom = top - height;

      slots.push({
        index,
        row,
        col,
        left,
        bottom,
        right: left + width,
        top,
        width,
        height,
      });
    }
  }
  return slots;
}

export interface ImposeOptions {
  templateId: string;
  /** 0-indexed slots marked as already peeled/used on Sheet 1 only */
  skippedSlots: number[];
  copiesPerPage: number;
  drawCutGuides: boolean;
  insetPt?: number;
}

export interface ImposeResult {
  bytes: Uint8Array;
  sheetCount: number;
  labelsPlaced: number;
}

/**
 * Places single-label PDF pages onto a multi-up sticker sheet.
 * Skipped slots apply ONLY to Sheet 1 (the partially used sheet); subsequent
 * overflow sheets use all available slots from slot 0.
 */
export async function imposeLabelsOntoSheet(
  pdfBytes: Uint8Array,
  options: ImposeOptions
): Promise<ImposeResult> {
  const template = getSheetTemplate(options.templateId);
  const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const srcPages = srcDoc.getPages();
  if (!srcPages.length) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const copies = Math.max(1, Math.min(200, Math.floor(options.copiesPerPage || 1)));
  const inset = Math.max(0, options.insetPt ?? 2);
  const slotsPerSheet = template.cols * template.rows;
  const skippedSet = new Set(
    options.skippedSlots.filter((n) => Number.isInteger(n) && n >= 0 && n < slotsPerSheet)
  );

  if (skippedSet.size >= slotsPerSheet) {
    throw new Error('All slots on Sheet 1 are marked as used. Uncheck at least one slot.');
  }

  // Build ordered queue of source page indices
  const queue: number[] = [];
  for (let p = 0; p < srcPages.length; p++) {
    for (let c = 0; c < copies; c++) {
      queue.push(p);
    }
  }

  const outDoc = await PDFDocument.create();
  outDoc.setTitle(`PackCrop ${template.name} Sheet`);
  outDoc.setProducer('PackCrop (100% Local Browser Processing)');

  // Embed each distinct source page once to keep output PDF compact and crisp
  const embeddedPages = await Promise.all(srcPages.map((p) => outDoc.embedPage(p)));
  const slotRects = getSheetSlots(template);

  let queueCursor = 0;
  let sheetIndex = 0;

  while (queueCursor < queue.length) {
    const page = outDoc.addPage([template.pageWidthPt, template.pageHeightPt]);
    const isFirstSheet = sheetIndex === 0;

    for (let s = 0; s < slotsPerSheet; s++) {
      if (isFirstSheet && skippedSet.has(s)) continue;
      if (queueCursor >= queue.length) break;

      const slot = slotRects[s];
      const srcIdx = queue[queueCursor++];
      const embedded = embeddedPages[srcIdx];
      const { width: srcW, height: srcH } = srcPages[srcIdx].getSize();

      const availW = Math.max(1, slot.width - inset * 2);
      const availH = Math.max(1, slot.height - inset * 2);
      const scale = Math.min(availW / srcW, availH / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const x = slot.left + (slot.width - drawW) / 2;
      const y = slot.bottom + (slot.height - drawH) / 2;

      page.drawPage(embedded, {
        x,
        y,
        width: drawW,
        height: drawH,
      });

      if (options.drawCutGuides) {
        page.drawRectangle({
          x: slot.left,
          y: slot.bottom,
          width: slot.width,
          height: slot.height,
          borderColor: rgb(0.75, 0.78, 0.82),
          borderWidth: 0.5,
          borderDashArray: [3, 3],
        });
      }
    }

    sheetIndex++;
  }

  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    sheetCount: sheetIndex,
    labelsPlaced: queue.length,
  };
}

export interface SplitGridOptions {
  templateId: string;
  targetSize: TargetLabelSize;
  /** Optional cap on total extracted labels so trailing blank grid cells are omitted */
  maxLabels?: number;
  marginPt?: number;
  autoRotate?: boolean;
}

export interface SplitGridResult {
  bytes: Uint8Array;
  pageCount: number;
  widthPt: number;
  heightPt: number;
}

/**
 * Slices a multi-up Amazon FBA / address sheet PDF cell-by-cell into individual
 * vector thermal printer label pages.
 */
export async function splitGridSheetToThermal(
  pdfBytes: Uint8Array,
  options: SplitGridOptions
): Promise<SplitGridResult> {
  const template = getSheetTemplate(options.templateId);
  const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const srcPages = srcDoc.getPages();
  if (!srcPages.length) {
    throw new Error('The uploaded PDF has no pages.');
  }

  const maxLabels =
    options.maxLabels && Number.isFinite(options.maxLabels) && options.maxLabels > 0
      ? Math.floor(options.maxLabels)
      : Number.POSITIVE_INFINITY;
  const marginPt = Math.max(0, options.marginPt ?? 3);
  const autoRotate = options.autoRotate ?? true;

  const outDoc = await PDFDocument.create();
  outDoc.setTitle(`PackCrop Split ${template.name}`);
  outDoc.setProducer('PackCrop (100% Local Browser Processing)');

  let emitted = 0;
  let lastW = 0;
  let lastH = 0;

  for (const srcPage of srcPages) {
    if (emitted >= maxLabels) break;
    const { width: pageW, height: pageH } = srcPage.getSize();
    const slots = getSheetSlots(template, pageW, pageH);

    for (const slot of slots) {
      if (emitted >= maxLabels) break;
      const left = Math.max(0, Math.min(pageW - 1, slot.left));
      const right = Math.max(left + 1, Math.min(pageW, slot.right));
      const bottom = Math.max(0, Math.min(pageH - 1, slot.bottom));
      const top = Math.max(bottom + 1, Math.min(pageH, slot.top));

      const embedded = await outDoc.embedPage(srcPage, { left, bottom, right, top });
      const placement = computePlacement(
        right - left,
        top - bottom,
        options.targetSize,
        autoRotate,
        marginPt,
        'contain'
      );

      const newPage = outDoc.addPage([placement.targetWidth, placement.targetHeight]);
      newPage.drawPage(embedded, {
        x: placement.x,
        y: placement.y,
        width: placement.drawWidth,
        height: placement.drawHeight,
        rotate: placement.rotateDeg ? degrees(placement.rotateDeg) : undefined,
      });

      emitted++;
      lastW = placement.targetWidth;
      lastH = placement.targetHeight;
    }
  }

  if (emitted === 0) {
    throw new Error('No labels were extracted from the sheet.');
  }

  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: emitted,
    widthPt: Number(lastW.toFixed(2)),
    heightPt: Number(lastH.toFixed(2)),
  };
}
