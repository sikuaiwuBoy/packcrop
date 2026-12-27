import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  SAMPLE_ZPL_PRESETS,
  decodeZplGraphicHex,
  parseZpl,
  zplLabelsToPdf,
} from '../src/lib/zplRenderer';

describe('ZPL II parser, graphic decoder & vector PDF exporter', () => {
  it('parses all built-in sample presets with text, boxes, and barcodes', () => {
    for (const preset of SAMPLE_ZPL_PRESETS) {
      const labels = parseZpl(preset.zpl, {
        widthIn: preset.widthIn,
        heightIn: preset.heightIn,
        dpi: preset.dpi,
      });
      expect(labels.length).toBe(1);
      const l = labels[0];
      expect(l.elements.length).toBeGreaterThan(2);
      expect(l.elements.some((e) => e.type === 'text')).toBe(true);
      expect(l.elements.some((e) => e.type === 'barcode')).toBe(true);
    }
  });

  it('decodes ZPL ^GFA ASCII hex and run-length compression (, ! : G-Z)', () => {
    // 2 bytes per row, 3 rows = 6 bytes
    // Row 1: FF 00 (via I=3? No, use plain 'FF,' -> FF 00)
    // Row 2: repeat previous row ':' -> FF 00
    // Row 3: '!' fills row with FF -> FF FF
    const decoded = decodeZplGraphicHex('FF,:!', 2, 6);
    expect(Array.from(decoded)).toEqual([0xff, 0x00, 0xff, 0x00, 0xff, 0xff]);
  });

  it('exports multi-label ZPL batch into exact 4x6 vector PDF pages', async () => {
    const batch = `${SAMPLE_ZPL_PRESETS[0].zpl}\n${SAMPLE_ZPL_PRESETS[1].zpl}`;
    const labels = parseZpl(batch, { dpi: 203, widthIn: 4, heightIn: 6 });
    expect(labels.length).toBe(2);

    const hasReverseText = labels[0].elements.some(
      (e) => e.type === 'text' && e.reverse === true
    );
    expect(hasReverseText).toBe(true);

    const pdfBytes = await zplLabelsToPdf(labels, { dpi: 203, widthIn: 4, heightIn: 6 });
    const doc = await PDFDocument.load(pdfBytes);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getSize().width).toBeCloseTo(288, 1);
    expect(doc.getPage(0).getSize().height).toBeCloseTo(432, 1);
  });

  it('emits non-fatal warning for Z64 compressed ^GF bitmaps without crashing', () => {
    const labels = parseZpl(`^XA^PW400^LL200^FO10,10^GFA,10,10,2,:Z64:eJztwQEBAAAAgiD/r25IQAE=:ABCD^FS^XZ`);
    expect(labels.length).toBe(1);
    expect(labels[0].warnings.length).toBe(1);
    expect(labels[0].warnings[0]).toContain('Z64');
  });
});
