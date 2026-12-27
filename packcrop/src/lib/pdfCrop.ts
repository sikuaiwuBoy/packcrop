import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

export interface NormalizedRect {
  /** Left edge in [0, 1] relative to page width */
  x: number;
  /** Top edge in [0, 1] relative to page height (top-left origin for UI convenience) */
  y: number;
  /** Width in (0, 1] relative to page width */
  width: number;
  /** Height in (0, 1] relative to page height */
  height: number;
}

export type TargetLabelSize =
  | '4x6'
  | '4x6-landscape'
  | '2.25x1.25'
  | '2x1'
  | 'a6'
  | 'exact';

export type PageMode = 'all' | 'odd' | 'even' | 'custom';
export type FitMode = 'contain' | 'cover';

export interface CropOptions {
  crop: NormalizedRect;
  targetSize: TargetLabelSize;
  autoRotate: boolean;
  marginPt: number;
  pageMode: PageMode;
  customPages?: number[];
  fitMode?: FitMode;
}

export interface LabelSizeSpec {
  id: TargetLabelSize;
  label: string;
  shortLabel: string;
  widthPt: number;
  heightPt: number;
  description: string;
}

export const LABEL_SIZES_PT: Record<Exclude<TargetLabelSize, 'exact'>, LabelSizeSpec> = {
  '4x6': {
    id: '4x6',
    label: '4 × 6 in (102 × 152 mm)',
    shortLabel: '4×6" Portrait',
    widthPt: 288,
    heightPt: 432,
    description: 'Standard thermal shipping label (Rollo, Munbyn, Zebra)',
  },
  '4x6-landscape': {
    id: '4x6-landscape',
    label: '6 × 4 in Landscape (152 × 102 mm)',
    shortLabel: '6×4" Landscape',
    widthPt: 432,
    heightPt: 288,
    description: 'Horizontal shipping label layout',
  },
  a6: {
    id: 'a6',
    label: 'A6 (105 × 148 mm)',
    shortLabel: 'A6',
    widthPt: 297.64,
    heightPt: 419.53,
    description: 'Common UK/EU thermal shipping label size',
  },
  '2.25x1.25': {
    id: '2.25x1.25',
    label: '2.25 × 1.25 in (57 × 32 mm)',
    shortLabel: '2.25×1.25"',
    widthPt: 162,
    heightPt: 90,
    description: 'Standard Amazon FBA FNSKU barcode label',
  },
  '2x1': {
    id: '2x1',
    label: '2 × 1 in (51 × 25 mm)',
    shortLabel: '2×1"',
    widthPt: 144,
    heightPt: 72,
    description: 'Compact SKU / FNSKU barcode sticker',
  },
};

export const LABEL_SIZE_LIST: Array<LabelSizeSpec> = [
  LABEL_SIZES_PT['4x6'],
  LABEL_SIZES_PT['4x6-landscape'],
  LABEL_SIZES_PT['a6'],
  LABEL_SIZES_PT['2.25x1.25'],
  LABEL_SIZES_PT['2x1'],
  {
    id: 'exact',
    label: 'Exact Crop Size (No Scaling)',
    shortLabel: 'Exact Crop',
    widthPt: 0,
    heightPt: 0,
    description: 'Outputs exact cropped dimensions as MediaBox',
  },
];

export function clampNormalizedRect(rect: NormalizedRect): NormalizedRect {
  const minSize = 0.02;
  const width = Math.min(1, Math.max(minSize, Number.isFinite(rect.width) ? rect.width : 1));
  const height = Math.min(1, Math.max(minSize, Number.isFinite(rect.height) ? rect.height : 1));
  const x = Math.min(1 - width, Math.max(0, Number.isFinite(rect.x) ? rect.x : 0));
  const y = Math.min(1 - height, Math.max(0, Number.isFinite(rect.y) ? rect.y : 0));
  return { x, y, width, height };
}

export function parseCustomPageList(input: string): number[] {
  const pages = new Set<number>();
  const parts = input.split(',');
  for (const raw of parts) {
    const token = raw.trim();
    if (!token) continue;
    if (token.includes('-')) {
      const [startRaw, endRaw] = token.split('-');
      const start = Number.parseInt(startRaw.trim(), 10);
      const end = Number.parseInt(endRaw.trim(), 10);
      if (Number.isFinite(start) && Number.isFinite(end) && start > 0 && end >= start) {
        const cappedEnd = Math.min(end, start + 500);
        for (let p = start; p <= cappedEnd; p++) pages.add(p);
      }
    } else {
      const single = Number.parseInt(token, 10);
      if (Number.isFinite(single) && single > 0) pages.add(single);
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

export function shouldIncludePage(
  oneBasedIndex: number,
  pageMode: PageMode,
  customPagesSet: Set<number> | null
): boolean {
  if (pageMode === 'all') return true;
  if (pageMode === 'odd') return oneBasedIndex % 2 === 1;
  if (pageMode === 'even') return oneBasedIndex % 2 === 0;
  if (pageMode === 'custom') return customPagesSet ? customPagesSet.has(oneBasedIndex) : false;
  return true;
}

export interface CropPlacement {
  targetWidth: number;
  targetHeight: number;
  drawWidth: number;
  drawHeight: number;
  x: number;
  y: number;
  rotateDeg: 0 | 90;
}

/**
 * Pure geometric placement math so rotated embedded pages stay centered inside MediaBox.
 * Remember pdf-lib rotates counter-clockwise around (x, y), which shifts the image left
 * by drawHeight when rotateDeg === 90.
 */
export function computePlacement(
  srcW: number,
  srcH: number,
  targetSize: TargetLabelSize,
  autoRotate: boolean,
  marginPt: number,
  fitMode: FitMode = 'contain',
  footerBandPt = 0
): CropPlacement {
  const safeMargin = Math.max(0, Number.isFinite(marginPt) ? marginPt : 0);
  const safeFooter = Math.max(0, Number.isFinite(footerBandPt) ? footerBandPt : 0);

  if (targetSize === 'exact') {
    const targetWidth = Math.max(1, srcW + safeMargin * 2);
    const targetHeight = Math.max(1, srcH + safeMargin * 2 + safeFooter);
    return {
      targetWidth,
      targetHeight,
      drawWidth: srcW,
      drawHeight: srcH,
      x: safeMargin,
      y: safeMargin + safeFooter,
      rotateDeg: 0,
    };
  }

  const spec = LABEL_SIZES_PT[targetSize];
  const targetWidth = spec.widthPt;
  const targetHeight = spec.heightPt;
  const availW = Math.max(1, targetWidth - safeMargin * 2);
  const availH = Math.max(1, targetHeight - safeMargin * 2 - safeFooter);

  const srcIsLandscape = srcW > srcH * 1.05;
  const srcIsPortrait = srcH > srcW * 1.05;
  const targetIsLandscape = targetWidth > targetHeight * 1.05;
  const targetIsPortrait = targetHeight > targetWidth * 1.05;

  const shouldRotate =
    autoRotate && ((srcIsLandscape && targetIsPortrait) || (srcIsPortrait && targetIsLandscape));

  const effW = shouldRotate ? srcH : srcW;
  const effH = shouldRotate ? srcW : srcH;

  const scaleX = availW / effW;
  const scaleY = availH / effH;
  const scale = fitMode === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);

  const drawWidth = srcW * scale;
  const drawHeight = srcH * scale;
  const areaBottom = safeMargin + safeFooter;
  const areaHeight = targetHeight - safeMargin - areaBottom;

  if (shouldRotate) {
    // Visual bounding box after 90° CCW rotation spans [x - drawHeight, x] × [y, y + drawWidth]
    const x = (targetWidth + drawHeight) / 2;
    const y = areaBottom + (areaHeight - drawWidth) / 2;
    return {
      targetWidth,
      targetHeight,
      drawWidth,
      drawHeight,
      x,
      y,
      rotateDeg: 90,
    };
  }

  const x = (targetWidth - drawWidth) / 2;
  const y = areaBottom + (areaHeight - drawHeight) / 2;
  return {
    targetWidth,
    targetHeight,
    drawWidth,
    drawHeight,
    x,
    y,
    rotateDeg: 0,
  };
}

export interface CropResult {
  bytes: Uint8Array;
  pageCount: number;
  widthPt: number;
  heightPt: number;
}

/**
 * Crops and merges one or more shipping PDFs purely in memory using embedPage()
 * so output pages receive a clean, printer-driver-proof MediaBox with 100% vector barcodes.
 */
export async function cropAndMergePdfs(
  pdfBuffers: Uint8Array[],
  options: CropOptions
): Promise<CropResult> {
  if (!pdfBuffers.length) {
    throw new Error('Please upload at least one PDF file.');
  }

  const crop = clampNormalizedRect(options.crop);
  const customPagesSet =
    options.pageMode === 'custom' ? new Set(options.customPages ?? []) : null;

  const outDoc = await PDFDocument.create();
  outDoc.setTitle('PackCrop Print-Ready Thermal Labels');
  outDoc.setProducer('PackCrop (100% Local Browser Processing)');

  let outputCount = 0;
  let lastWidth = 0;
  let lastHeight = 0;

  for (const raw of pdfBuffers) {
    const srcDoc = await PDFDocument.load(raw, { ignoreEncryption: true });
    const srcPages = srcDoc.getPages();

    for (let i = 0; i < srcPages.length; i++) {
      const oneBased = i + 1;
      if (!shouldIncludePage(oneBased, options.pageMode, customPagesSet)) continue;

      const srcPage = srcPages[i];
      const { width: pageW, height: pageH } = srcPage.getSize();

      const left = Math.max(0, Math.min(pageW - 1, crop.x * pageW));
      const right = Math.max(left + 1, Math.min(pageW, (crop.x + crop.width) * pageW));
      const top = Math.max(1, Math.min(pageH, pageH - crop.y * pageH));
      const bottom = Math.max(0, Math.min(top - 1, pageH - (crop.y + crop.height) * pageH));

      const cropW = right - left;
      const cropH = top - bottom;

      const embedded = await outDoc.embedPage(srcPage, { left, bottom, right, top });
      const placement = computePlacement(
        cropW,
        cropH,
        options.targetSize,
        options.autoRotate,
        options.marginPt,
        options.fitMode ?? 'contain'
      );

      const newPage = outDoc.addPage([placement.targetWidth, placement.targetHeight]);
      newPage.drawPage(embedded, {
        x: placement.x,
        y: placement.y,
        width: placement.drawWidth,
        height: placement.drawHeight,
        rotate: placement.rotateDeg ? degrees(placement.rotateDeg) : undefined,
      });

      outputCount++;
      lastWidth = placement.targetWidth;
      lastHeight = placement.targetHeight;
    }
  }

  if (outputCount === 0) {
    throw new Error('No pages matched the selected page filter.');
  }

  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: outputCount,
    widthPt: Number(lastWidth.toFixed(2)),
    heightPt: Number(lastHeight.toFixed(2)),
  };
}

export interface BatchPlanItem {
  fileIndex: number;
  pageIndex: number;
  stampText?: string;
}

/**
 * Crops, reorders, and optionally stamps a crisp vector pick-code footer band
 * onto each thermal label strictly in memory according to a precomputed batch plan.
 */
export async function cropAndMergeWithBatchPlan(
  pdfBuffers: Uint8Array[],
  options: CropOptions,
  plan: BatchPlanItem[],
  footerBandPt = 18
): Promise<CropResult> {
  if (!pdfBuffers.length) {
    throw new Error('Please upload at least one PDF file.');
  }
  if (!plan.length) {
    throw new Error('No pages remain after filtering.');
  }

  const crop = clampNormalizedRect(options.crop);
  const outDoc = await PDFDocument.create();
  outDoc.setTitle('PackCrop Batch Pro Thermal Labels');
  outDoc.setProducer('PackCrop Batch Pro (100% Local Browser Processing)');

  const hasAnyStamp = plan.some((item) => Boolean(item.stampText && item.stampText.trim()));
  const fontBold = hasAnyStamp ? await outDoc.embedFont(StandardFonts.HelveticaBold) : null;

  // Load each source PDF once
  const loadedDocs: PDFDocument[] = [];
  for (const raw of pdfBuffers) {
    loadedDocs.push(await PDFDocument.load(raw, { ignoreEncryption: true }));
  }

  let outputCount = 0;
  let lastWidth = 0;
  let lastHeight = 0;

  for (const item of plan) {
    const srcDoc = loadedDocs[item.fileIndex];
    if (!srcDoc) continue;
    const srcPages = srcDoc.getPages();
    const srcPage = srcPages[item.pageIndex];
    if (!srcPage) continue;

    const { width: pageW, height: pageH } = srcPage.getSize();
    const left = Math.max(0, Math.min(pageW - 1, crop.x * pageW));
    const right = Math.max(left + 1, Math.min(pageW, (crop.x + crop.width) * pageW));
    const top = Math.max(1, Math.min(pageH, pageH - crop.y * pageH));
    const bottom = Math.max(0, Math.min(top - 1, pageH - (crop.y + crop.height) * pageH));

    const cropW = right - left;
    const cropH = top - bottom;
    const stampText = item.stampText?.trim() ?? '';
    const activeFooter = stampText && fontBold ? Math.max(12, footerBandPt) : 0;

    const embedded = await outDoc.embedPage(srcPage, { left, bottom, right, top });
    const placement = computePlacement(
      cropW,
      cropH,
      options.targetSize,
      options.autoRotate,
      options.marginPt,
      options.fitMode ?? 'contain',
      activeFooter
    );

    const newPage = outDoc.addPage([placement.targetWidth, placement.targetHeight]);
    newPage.drawPage(embedded, {
      x: placement.x,
      y: placement.y,
      width: placement.drawWidth,
      height: placement.drawHeight,
      rotate: placement.rotateDeg ? degrees(placement.rotateDeg) : undefined,
    });

    if (stampText && fontBold && activeFooter > 0) {
      const sepY = activeFooter;
      newPage.drawLine({
        start: { x: 8, y: sepY },
        end: { x: Math.max(9, placement.targetWidth - 8), y: sepY },
        thickness: 0.6,
        color: rgb(0.15, 0.2, 0.28),
      });

      const maxTextW = Math.max(20, placement.targetWidth - 16);
      let fontSize = 8.5;
      while (fontSize > 5.5 && fontBold.widthOfTextAtSize(stampText, fontSize) > maxTextW) {
        fontSize -= 0.5;
      }
      const textWidth = fontBold.widthOfTextAtSize(stampText, fontSize);
      const textX = Math.max(8, (placement.targetWidth - textWidth) / 2);
      newPage.drawText(stampText, {
        x: textX,
        y: 5.5,
        size: fontSize,
        font: fontBold,
        color: rgb(0.06, 0.09, 0.16),
      });
    }

    outputCount++;
    lastWidth = placement.targetWidth;
    lastHeight = placement.targetHeight;
  }

  if (outputCount === 0) {
    throw new Error('No pages matched the batch plan.');
  }

  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: outputCount,
    widthPt: Number(lastWidth.toFixed(2)),
    heightPt: Number(lastHeight.toFixed(2)),
  };
}
