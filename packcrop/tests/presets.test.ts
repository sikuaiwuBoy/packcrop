import { describe, it, expect } from 'vitest';
import { LABEL_PRESETS } from '../src/data/presets';
import { SHEET_LANDING_PAGES } from '../src/data/sheetLandingPages';
import { SPLITTER_PAGES } from '../src/data/splitterPages';
import { PACKER_PAGES } from '../src/data/packerPages';
import { DIELINE_PAGES } from '../src/data/dielinePages';
import { SHEET_TEMPLATES } from '../src/lib/sheetImposer';
import { CONTAINER_PRESETS } from '../src/lib/dimWeight';

describe('SEO presets and landing page registries', () => {
  it('contains 47 unique, valid marketplace and carrier presets', () => {
    expect(LABEL_PRESETS.length).toBe(47);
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

  it('validates all 8 sticker sheet landing pages', () => {
    expect(SHEET_LANDING_PAGES.length).toBe(8);
    const tplIds = new Set(SHEET_TEMPLATES.map((t) => t.id));
    const slugs = new Set<string>();
    for (const p of SHEET_LANDING_PAGES) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
      expect(tplIds.has(p.templateId)).toBe(true);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
    }
    for (const p of SHEET_LANDING_PAGES) {
      for (const rel of p.relatedSlugs) {
        expect(slugs.has(rel)).toBe(true);
      }
    }
  });

  it('validates all 4 FBA/grid splitter landing pages', () => {
    expect(SPLITTER_PAGES.length).toBe(4);
    const tplIds = new Set(SHEET_TEMPLATES.map((t) => t.id));
    const slugs = new Set<string>();
    for (const p of SPLITTER_PAGES) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
      expect(tplIds.has(p.templateId)).toBe(true);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('validates all 10 box packer and dim-weight landing pages', () => {
    expect(PACKER_PAGES.length).toBe(10);
    const containerIds = new Set(CONTAINER_PRESETS.map((c) => c.id));
    const slugs = new Set<string>();
    for (const p of PACKER_PAGES) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
      expect(containerIds.has(p.initialContainerId)).toBe(true);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
    }
    for (const p of PACKER_PAGES) {
      for (const rel of p.relatedSlugs) {
        expect(slugs.has(rel)).toBe(true);
      }
    }
  });

  it('validates all 4 packaging dieline pages', () => {
    expect(DIELINE_PAGES.length).toBe(4);
    const slugs = new Set<string>();
    for (const p of DIELINE_PAGES) {
      expect(slugs.has(p.slug)).toBe(false);
      slugs.add(p.slug);
      expect(p.faqs.length).toBeGreaterThanOrEqual(3);
    }
    for (const p of DIELINE_PAGES) {
      for (const rel of p.relatedSlugs) {
        expect(slugs.has(rel)).toBe(true);
      }
    }
  });
});
