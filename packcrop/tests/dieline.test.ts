import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  MM_TO_PT,
  dielineToDxf,
  dielineToPdf,
  dielineToSvg,
  generateDieline,
  type BoxStyleId,
} from '../src/lib/dieline';

describe('parametric packaging dieline engine', () => {
  const styles: BoxStyleId[] = [
    'tuck-end-box',
    'rsc-shipping-box',
    'mailer-box',
    'rigid-lid-box',
  ];

  for (const style of styles) {
    it(`generates valid bounded geometry, SVG, and 1:1 PDF for ${style}`, async () => {
      const input = {
        style,
        lengthMm: 140,
        widthMm: 90,
        heightMm: 60,
        thicknessMm: 1.5,
        bleedMm: 3,
      };
      const geom = generateDieline(input);

      expect(geom.sheetWidthMm).toBeGreaterThan(0);
      expect(geom.sheetHeightMm).toBeGreaterThan(0);
      expect(geom.boundingWidthMm).toBeGreaterThan(100);
      expect(geom.boundingHeightMm).toBeGreaterThan(60);

      const hasCut = geom.segments.some((s) => s.kind === 'cut');
      const hasCrease = geom.segments.some((s) => s.kind === 'crease');
      const hasBleed = geom.segments.some((s) => s.kind === 'bleed');
      expect(hasCut).toBe(true);
      expect(hasCrease).toBe(true);
      expect(hasBleed).toBe(true);

      for (const s of geom.segments) {
        expect(s.x1).toBeGreaterThanOrEqual(0);
        expect(s.y1).toBeGreaterThanOrEqual(0);
        expect(s.x2).toBeLessThanOrEqual(geom.sheetWidthMm + 0.01);
        expect(s.y2).toBeLessThanOrEqual(geom.sheetHeightMm + 0.01);
      }

      const svg = dielineToSvg(geom, input);
      expect(svg).toContain(`width="${geom.sheetWidthMm}mm"`);
      expect(svg).toContain(`height="${geom.sheetHeightMm}mm"`);
      expect(svg).toContain('stroke="#dc2626"');
      expect(svg).toContain('stroke="#2563eb"');
      expect(svg).toContain('stroke="#16a34a"');

      const pdfBytes = await dielineToPdf(geom, input);
      const doc = await PDFDocument.load(pdfBytes);
      expect(doc.getPageCount()).toBe(1);
      const { width, height } = doc.getPage(0).getSize();
      expect(width).toBeCloseTo(geom.sheetWidthMm * MM_TO_PT, 1);
      expect(height).toBeCloseTo(geom.sheetHeightMm * MM_TO_PT, 1);

      const dxf = dielineToDxf(geom, input);
      expect(dxf).toContain('AC1009');
      expect(dxf).toContain('LAYER');
      expect(dxf).toContain('\nCUT\n');
      expect(dxf).toContain('\nCREASE\n');
      expect(dxf).toContain('\nBLEED\n');
      expect(dxf).toContain('\nLINE\n');
      expect(dxf.trim().endsWith('EOF')).toBe(true);
    });
  }
});
