import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  buildStampLine,
  classifyPageSkip,
  extractSkuAndOrder,
  planBatchPages,
  sanitizeWinAnsi,
  type ExtractedPageMeta,
} from '../src/lib/batchPro';
import { computePlacement, cropAndMergeWithBatchPlan } from '../src/lib/pdfCrop';
import { createSampleShippingLabelPdf } from '../src/lib/samplePdf';

describe('batchPro warehouse automation engine', () => {
  it('extracts SKU, FNSKU fallback, Order ID, and Qty accurately', () => {
    expect(extractSkuAndOrder('Order #ORD-2026-4812 SKU: MUG-SLATE-16OZ | Qty: 2')).toEqual({
      sku: 'MUG-SLATE-16OZ',
      orderId: 'ORD-2026-4812',
      qty: 2,
    });

    expect(extractSkuAndOrder('Amazon item X003PACK101 Invoice: INV-9910 3x Candle')).toEqual({
      sku: 'X003PACK101',
      orderId: 'INV-9910',
      qty: 3,
    });

    expect(
      extractSkuAndOrder('CustomBin-A123 widget', 'CustomBin-([A-Z0-9]+)')
    ).toMatchObject({ sku: 'A123' });

    // Invalid user regex should fall back gracefully instead of throwing
    expect(extractSkuAndOrder('SKU: SAFE-99', '[unclosed(')).toMatchObject({
      sku: 'SAFE-99',
    });
  });

  it('skips blank and invoice-only pages while preserving carrier shipping label pages', () => {
    expect(classifyPageSkip('', 2, true, ['invoice only'])).toBe('blank');
    expect(classifyPageSkip('   ', 10, true, [])).toBe('blank');
    expect(classifyPageSkip('Invoice Only — Thank you for your order', 35, true, ['invoice only'])).toBe(
      'keyword'
    );
    // Carrier label page containing "invoice only" text should be preserved
    expect(
      classifyPageSkip(
        'USPS PRIORITY MAIL Tracking 9400 1118 Invoice Only note',
        120,
        true,
        ['invoice only'],
        true
      )
    ).toBeNull();
  });

  it('sanitizes non-WinAnsi characters and truncates stamp lines cleanly', () => {
    expect(sanitizeWinAnsi('SKU: 茶杯-01 × 2 — OK')).toBe('SKU: -01 x 2 - OK');
    const longMeta: ExtractedPageMeta = {
      fileIndex: 0,
      pageIndex: 0,
      fileName: 'a.pdf',
      pageNumber: 1,
      text: '',
      opCount: 50,
      sku: 'VERY-LONG-WAREHOUSE-SKU-NUMBER-1234567890',
      orderId: 'ORD-2026-99999999',
      qty: 12,
    };
    const stamp = buildStampLine(longMeta, 'PACK');
    expect(stamp.length).toBeLessThanOrEqual(62);
    expect(stamp.startsWith('PACK | SKU:')).toBe(true);
  });

  it('sorts stably A-Z, skips blanks, generates CSV pick summary, and enforces preview cap only when locked', () => {
    const pages: ExtractedPageMeta[] = [
      { fileIndex: 0, pageIndex: 0, fileName: 'b.pdf', pageNumber: 1, text: 'SKU: MUG-2 Qty: 1', opCount: 40, sku: 'MUG-2', orderId: 'ORD-1', qty: 1 },
      { fileIndex: 0, pageIndex: 1, fileName: 'b.pdf', pageNumber: 2, text: '', opCount: 1, sku: null, orderId: null, qty: null },
      { fileIndex: 0, pageIndex: 2, fileName: 'b.pdf', pageNumber: 3, text: 'SKU: DRIP-1 Qty: 2', opCount: 40, sku: 'DRIP-1', orderId: 'ORD-2', qty: 2 },
      { fileIndex: 0, pageIndex: 3, fileName: 'b.pdf', pageNumber: 4, text: 'SKU: APPLE-9 Qty: 1', opCount: 40, sku: 'APPLE-9', orderId: 'ORD-3', qty: 1 },
      { fileIndex: 0, pageIndex: 4, fileName: 'b.pdf', pageNumber: 5, text: 'SKU: DRIP-1 Qty: 3', opCount: 40, sku: 'DRIP-1', orderId: 'ORD-4', qty: 3 },
    ];

    const lockedSummary = planBatchPages(pages, {
      enabled: true,
      isProUnlocked: false,
      freePreviewLimit: 3,
      skipBlankPages: true,
      skipKeywords: ['invoice only'],
      sortOrder: 'asc',
      stampFooter: true,
    });

    expect(lockedSummary.skippedBlankCount).toBe(1);
    expect(lockedSummary.matchedLabelsCount).toBe(4);
    expect(lockedSummary.exportedLabelsCount).toBe(3);
    expect(lockedSummary.isPreviewCapped).toBe(true);
    expect(lockedSummary.skusDetectedCount).toBe(3);
    expect(lockedSummary.includedItems.map((i) => i.meta.sku)).toEqual([
      'APPLE-9',
      'DRIP-1',
      'DRIP-1',
    ]);
    expect(lockedSummary.pickSummaryCsv).toContain('DRIP-1,2,5,P3 P5');

    const unlockedSummary = planBatchPages(pages, {
      enabled: true,
      isProUnlocked: true,
      freePreviewLimit: 3,
      skipBlankPages: true,
      skipKeywords: ['invoice only'],
      sortOrder: 'desc',
      stampFooter: true,
    });

    expect(unlockedSummary.isPreviewCapped).toBe(false);
    expect(unlockedSummary.exportedLabelsCount).toBe(4);
    expect(unlockedSummary.includedItems.map((i) => i.meta.sku)).toEqual([
      'MUG-2',
      'DRIP-1',
      'DRIP-1',
      'APPLE-9',
    ]);
  });

  it('reserves footer band strictly inside 4x6 MediaBox and stamps vector text cleanly', async () => {
    const placement = computePlacement(540, 360, '4x6', true, 4, 'contain', 18);
    expect(placement.rotateDeg).toBe(90);
    // Bottom edge must sit >= margin(4) + footerBand(18) = 22 pt
    expect(placement.y).toBeGreaterThanOrEqual(21.99);
    expect(placement.y + placement.drawWidth).toBeLessThanOrEqual(428.01);

    const sample = await createSampleShippingLabelPdf();
    const res = await cropAndMergeWithBatchPlan(
      [sample],
      {
        crop: { x: 0.19, y: 0.03, width: 0.62, height: 0.49 },
        targetSize: '4x6',
        autoRotate: true,
        marginPt: 4,
        pageMode: 'all',
      },
      [
        { fileIndex: 0, pageIndex: 1, stampText: 'SKU: DRIP-IVORY-02 | QTY: 2 | ORD-2026-4813' },
        { fileIndex: 0, pageIndex: 0, stampText: 'SKU: MUG-SLATE-16OZ | QTY: 1 | ORD-2026-4812' },
      ]
    );

    expect(res.pageCount).toBe(2);
    const outDoc = await PDFDocument.load(res.bytes);
    expect(outDoc.getPageCount()).toBe(2);
    for (const p of outDoc.getPages()) {
      expect(p.getSize().width).toBeCloseTo(288, 1);
      expect(p.getSize().height).toBeCloseTo(432, 1);
    }
  });
});
