import { describe, it, expect } from 'vitest';
import { LABEL_PRESETS } from '../src/data/presets';

describe('SEO presets registry', () => {
  it('contains 21 unique, valid marketplace and carrier presets', () => {
    expect(LABEL_PRESETS.length).toBe(21);
    const slugs = new Set<string>();
    for (const p of LABEL_PRESETS) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);

      expect(p.defaultCrop.x).toBeGreaterThanOrEqual(0);
      expect(p.defaultCrop.y).toBeGreaterThanOrEqual(0);
      expect(p.defaultCrop.width).toBeGreaterThan(0.1);
      expect(p.defaultCrop.height).toBeGreaterThan(0.1);
      expect(p.defaultCrop.x + p.defaultCrop.width).toBeLessThanOrEqual(1);
      expect(p.defaultCrop.y + p.defaultCrop.height).toBeLessThanOrEqual(1);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
      expect(p.printerTips.length).toBeGreaterThanOrEqual(3);
    }

    for (const p of LABEL_PRESETS) {
      for (const rel of p.relatedSlugs) {
        expect(slugs.has(rel)).toBe(true);
      }
    }
  });
});
