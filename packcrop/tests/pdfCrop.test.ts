import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  computePlacement,
  cropAndMergePdfs,
  parseCustomPageList,
} from '../src/lib/pdfCrop';
import { createSampleShippingLabelPdf } from '../src/lib/samplePdf';

describe('pdfCrop engine', () => {
  it('parses custom page ranges accurately', () => {
    expect(parseCustomPageList('1, 3-5, 2, 4')).toEqual([1, 2, 3, 4, 5]);
    expect(parseCustomPageList('')).toEqual([]);
  });

  it('centers rotated 90-degree landscape crops strictly inside 4x6 portrait MediaBox', () => {
    const placement = computePlacement(540, 360, '4x6', true, 4, 'contain');
    expect(placement.rotateDeg).toBe(90);
    expect(placement.targetWidth).toBe(288);
    expect(placement.targetHeight).toBe(432);
    // After 90° CCW rotation, horizontal bounds are [x - drawHeight, x]
    const leftEdge = placement.x - placement.drawHeight;
    const rightEdge = placement.x;
    const bottomEdge = placement.y;
    const topEdge = placement.y + placement.drawWidth;
    expect(leftEdge).toBeGreaterThanOrEqual(3.99);
    expect(rightEdge).toBeLessThanOrEqual(284.01);
    expect(bottomEdge).toBeGreaterThanOrEqual(3.99);
    expect(topEdge).toBeLessThanOrEqual(428.01);
    expect(leftEdge + rightEdge).toBeCloseTo(288, 2);
    expect(bottomEdge + topEdge).toBeCloseTo(432, 2);
  });

  it('crops sample 2-page US Letter shipping PDF to exact 4x6 (288x432 pt) MediaBox', async () => {
    const sample = await createSampleShippingLabelPdf();
    const result = await cropAndMergePdfs([sample], {
      crop: { x: 0.12, y: 0.03, width: 0.76, height: 0.48 },
      targetSize: '4x6',
      autoRotate: true,
      marginPt: 4,
      pageMode: 'all',
    });

    expect(result.pageCount).toBe(2);
    const outDoc = await PDFDocument.load(result.bytes);
    expect(outDoc.getPageCount()).toBe(2);
    for (const page of outDoc.getPages()) {
      const { width, height } = page.getSize();
      expect(width).toBeCloseTo(288, 1);
      expect(height).toBeCloseTo(432, 1);
    }
  });

  it('filters odd pages and merges multiple PDFs', async () => {
    const sampleA = await createSampleShippingLabelPdf(); // 2 pages
    const sampleB = await createSampleShippingLabelPdf(); // 2 pages
    const result = await cropAndMergePdfs([sampleA, sampleB], {
      crop: { x: 0.05, y: 0.03, width: 0.9, height: 0.47 },
      targetSize: 'a6',
      autoRotate: true,
      marginPt: 4,
      pageMode: 'odd',
    });
    expect(result.pageCount).toBe(2);
    expect(result.widthPt).toBeCloseTo(297.64, 1);
    expect(result.heightPt).toBeCloseTo(419.53, 1);
  });
});
