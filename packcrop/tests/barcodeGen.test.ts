import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  barcodeToSvg,
  calculateGs1CheckDigit,
  encodeCode128,
  encodeCode39,
  encodeEan13,
  encodeUpcA,
  generateBarcodePdf,
  parseBatchCsv,
} from '../src/lib/barcodeGen';

describe('vector barcode & sheet engine', () => {
  it('encodes Code 128B FNSKU with exact ISO start/checksum/stop module length', () => {
    const enc = encodeCode128('X001ABC123');
    // 10 chars + Start B + Checksum = 12 symbols * 11 modules + Stop (13 modules) = 145
    expect(enc.modules.length).toBe(12 * 11 + 13);
    expect(enc.modules).toMatch(/^[01]+$/);
    // Start B = 211214 -> 11010010000
    expect(enc.modules.startsWith('11010010000')).toBe(true);
    // Stop = 2331112 -> 1100011101011
    expect(enc.modules.endsWith('1100011101011')).toBe(true);

    const svg = barcodeToSvg(enc);
    expect(svg).toContain('<svg');
    expect(svg).toContain('X001ABC123');
    expect(svg).toContain('<rect ');
  });

  it('encodes Code 39 warehouse labels wrapped with start/stop asterisks', () => {
    const enc = encodeCode39('a-01-b');
    expect(enc.normalizedValue).toBe('A-01-B');
    // 6 chars + 2 '*' = 8 symbols; each is 15 modules + 7 inter-char spaces = 127
    expect(enc.modules.length).toBe(8 * 15 + 7);
    expect(enc.modules).toMatch(/^[01]+$/);
  });

  it('computes and verifies GS1 UPC-A and EAN-13 check digits accurately', () => {
    expect(calculateGs1CheckDigit('03600029145')).toBe(2);
    const upc = encodeUpcA('03600029145');
    expect(upc.normalizedValue).toBe('036000291452');
    expect(upc.modules.length).toBe(95);
    expect(() => encodeUpcA('036000291459')).toThrow(/check digit/i);

    expect(calculateGs1CheckDigit('400638133393')).toBe(1);
    const ean = encodeEan13('400638133393');
    expect(ean.normalizedValue).toBe('4006381333931');
    expect(ean.modules.length).toBe(95);
    expect(() => encodeEan13('4006381333930')).toThrow(/check digit/i);
  });

  it('parses batch CSV skipping header row and clamping quantities', () => {
    const items = parseBatchCsv(`
SKU,Title,Note,Qty
X001ABC123,Thermal Roll 2-Pk,New,3
"X002DEF456","Label, Fanfold",Used,2
    `.trim());
    expect(items).toHaveLength(2);
    expect(items[0]).toEqual({ code: 'X001ABC123', title: 'Thermal Roll 2-Pk', note: 'New', qty: 3 });
    expect(items[1]).toEqual({ code: 'X002DEF456', title: 'Label, Fanfold', note: 'Used', qty: 2 });
  });

  it('generates exact 2.25x1.25 thermal PDF and Avery 5160 sheet PDF with skipped slots overflow', async () => {
    const thermal = await generateBarcodePdf(
      [{ code: 'X001ABC123', title: 'PackCrop Demo', note: 'New', qty: 3 }],
      { symbology: 'code128', format: 'thermal-2.25x1.25', showText: true }
    );
    expect(thermal.totalLabels).toBe(3);
    expect(thermal.pageCount).toBe(3);
    const tDoc = await PDFDocument.load(thermal.bytes);
    const tSize = tDoc.getPage(0).getSize();
    expect(tSize.width).toBeCloseTo(162, 1);
    expect(tSize.height).toBeCloseTo(90, 1);

    // 30 slots on sheet 1; skip 28 -> only 2 fit on sheet 1, 5 remaining spill to sheet 2
    const sheet = await generateBarcodePdf(
      [{ code: 'BIN-A01', title: 'Aisle A', note: 'Top Shelf', qty: 7 }],
      {
        symbology: 'code39',
        format: 'avery-5160-30up',
        showText: true,
        skippedSlots: Array.from({ length: 28 }, (_, i) => i),
      }
    );
    expect(sheet.totalLabels).toBe(7);
    expect(sheet.pageCount).toBe(2);
    const sDoc = await PDFDocument.load(sheet.bytes);
    expect(sDoc.getPageCount()).toBe(2);
    expect(sDoc.getPage(0).getSize().width).toBeCloseTo(612, 1);
    expect(sDoc.getPage(0).getSize().height).toBeCloseTo(792, 1);
  });
});
