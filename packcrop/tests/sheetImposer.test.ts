import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  getSheetSlots,
  getSheetTemplate,
  imposeLabelsOntoSheet,
  splitGridSheetToThermal,
} from '../src/lib/sheetImposer';
import { createSampleFba30UpPdf, createSampleSingleLabelPdf } from '../src/lib/samplePdf';

describe('sheetImposer engine', () => {
  it('computes exact Avery 5160 30-up slot bounds inside US Letter', () => {
    const tpl = getSheetTemplate('avery-5160');
    const slots = getSheetSlots(tpl);
    expect(slots).toHaveLength(30);
    for (const s of slots) {
      expect(s.left).toBeGreaterThanOrEqual(0);
      expect(s.bottom).toBeGreaterThanOrEqual(0);
      expect(s.right).toBeLessThanOrEqual(tpl.pageWidthPt);
      expect(s.top).toBeLessThanOrEqual(tpl.pageHeightPt);
    }
  });

  it('skips used slots on Sheet 1 only and overflows cleanly onto Sheet 2', async () => {
    const singleLabel = await createSampleSingleLabelPdf();
    // Skip 25 slots on Sheet 1 -> only 5 fit on Sheet 1, remaining 10 overflow to Sheet 2
    const skipped = Array.from({ length: 25 }, (_, i) => i);
    const res = await imposeLabelsOntoSheet(singleLabel, {
      templateId: 'avery-5160',
      skippedSlots: skipped,
      copiesPerPage: 15,
      drawCutGuides: true,
    });
    expect(res.labelsPlaced).toBe(15);
    expect(res.sheetCount).toBe(2);
    const outDoc = await PDFDocument.load(res.bytes);
    expect(outDoc.getPageCount()).toBe(2);
  });

  it('splits a 14-label Amazon FBA 30-up PDF into exactly 14 individual 2.25x1.25 thermal labels', async () => {
    const sheet = await createSampleFba30UpPdf(14);
    const res = await splitGridSheetToThermal(sheet, {
      templateId: 'avery-5160',
      targetSize: '2.25x1.25',
      maxLabels: 14,
      marginPt: 3,
    });
    expect(res.pageCount).toBe(14);
    expect(res.widthPt).toBeCloseTo(162, 1);
    expect(res.heightPt).toBeCloseTo(90, 1);

    const outDoc = await PDFDocument.load(res.bytes);
    expect(outDoc.getPageCount()).toBe(14);
    const size = outDoc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(162, 1);
    expect(size.height).toBeCloseTo(90, 1);
  });

  it('auto-rotates landscape Avery 5160 cells cleanly onto portrait 4x6 pages', async () => {
    const sheet = await createSampleFba30UpPdf(6);
    const res = await splitGridSheetToThermal(sheet, {
      templateId: 'avery-5160',
      targetSize: '4x6',
      maxLabels: 6,
      marginPt: 4,
      autoRotate: true,
    });
    expect(res.pageCount).toBe(6);
    expect(res.widthPt).toBeCloseTo(288, 1);
    expect(res.heightPt).toBeCloseTo(432, 1);

    const outDoc = await PDFDocument.load(res.bytes);
    expect(outDoc.getPageCount()).toBe(6);
    const size = outDoc.getPage(0).getSize();
    expect(size.width).toBeCloseTo(288, 1);
    expect(size.height).toBeCloseTo(432, 1);
  });
});
