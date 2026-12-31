import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  DEFAULT_SKIP_KEYWORDS,
  planBatchPages,
  type ExtractedPageMeta,
} from '../src/lib/batchPro';
import {
  createBatchDemoShippingLabelPdf,
  createSampleShippingLabelPdf,
} from '../src/lib/samplePdf';

type ExtractPdfPagesOfflineFn = (
  pdfFiles: Array<{ name: string; bytes: Uint8Array }>,
  customSkuRegex?: string
) => Promise<ExtractedPageMeta[]>;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packcropRoot = path.resolve(__dirname, '..');
const distDir = path.join(packcropRoot, 'dist');
const hasDist = fs.existsSync(path.join(distDir, 'index.html'));

function collectHtmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

describe('sample PDF & Batch Pro funnel acceptance', () => {
  let extractPdfPagesOffline: ExtractPdfPagesOfflineFn;
  let closeVite: (() => Promise<void>) | undefined;

  beforeAll(async () => {
    const { createServer } = await import('vite');
    const vite = await createServer({
      root: packcropRoot,
      configFile: false,
      logLevel: 'error',
      server: {
        middlewareMode: true,
        watch: null,
        fs: { allow: [packcropRoot, path.resolve(packcropRoot, '..', 'packcrop-zh-bundle')] },
      },
      optimizeDeps: { noDiscovery: true },
      resolve: {
        alias: {
          'pdf-lib': path.join(packcropRoot, 'node_modules', 'pdf-lib'),
        },
      },
    });
    closeVite = () => vite.close();
    const mod = await vite.ssrLoadModule(
      path.resolve(packcropRoot, '..', 'packcrop-zh-bundle', 'src', 'offlinePdfExtract.ts')
    );
    extractPdfPagesOffline = mod.extractPdfPagesOffline as ExtractPdfPagesOfflineFn;
  });

  afterAll(async () => {
    if (closeVite) await closeVite();
  });

  it('keeps createSampleShippingLabelPdf() backward compatible with 2 pages and exact SKUs', async () => {
    const bytes = await createSampleShippingLabelPdf();
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(2);

    const metas = await extractPdfPagesOffline([{ name: 'sample-2page.pdf', bytes }]);
    expect(metas).toHaveLength(2);
    expect(metas.map((m) => m.sku)).toEqual(['MUG-SLATE-16OZ', 'DRIP-IVORY-02']);
  });

  it('generates 6-page Batch Demo PDF, skips 2 non-label pages, sorts 4 SKUs, and caps free preview at 3', async () => {
    const bytes = await createBatchDemoShippingLabelPdf();
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(6);

    const metas = await extractPdfPagesOffline([{ name: 'batch-demo-6page.pdf', bytes }]);
    expect(metas).toHaveLength(6);

    const expectedSortedSkus = [
      'APRON-LINEN-NV',
      'BOTTLE-AMBER-16',
      'CANDLE-CEDAR-8OZ',
      'ZEBRA-TAPE-4X6',
    ];

    const freePlan = planBatchPages(metas, {
      enabled: true,
      isProUnlocked: false,
      freePreviewLimit: 3,
      skipBlankPages: true,
      skipKeywords: DEFAULT_SKIP_KEYWORDS,
      preserveCarrierLabelPages: true,
      sortOrder: 'asc',
      stampFooter: true,
    });

    const skippedCount = freePlan.skippedBlankCount + freePlan.skippedKeywordCount;
    expect(freePlan.skippedBlankCount).toBe(1);
    expect(freePlan.skippedKeywordCount).toBe(1);
    expect(skippedCount).toBe(2);
    expect(freePlan.skippedPages).toHaveLength(2);

    expect(freePlan.matchedLabelsCount).toBe(4);
    expect(freePlan.skusDetectedCount).toBe(4);
    expect(freePlan.pickSummary.map((row) => row.sku)).toEqual(expectedSortedSkus);

    expect(freePlan.isPreviewCapped).toBe(true);
    expect(freePlan.exportedLabelsCount).toBe(3);
    expect(freePlan.includedItems.map((item) => item.meta.sku)).toEqual(
      expectedSortedSkus.slice(0, 3)
    );

    const proPlan = planBatchPages(metas, {
      enabled: true,
      isProUnlocked: true,
      freePreviewLimit: 3,
      skipBlankPages: true,
      skipKeywords: DEFAULT_SKIP_KEYWORDS,
      preserveCarrierLabelPages: true,
      sortOrder: 'asc',
      stampFooter: true,
    });

    expect(proPlan.isPreviewCapped).toBe(false);
    expect(proPlan.matchedLabelsCount).toBe(4);
    expect(proPlan.exportedLabelsCount).toBe(4);
    expect(proPlan.includedItems.map((item) => item.meta.sku)).toEqual(expectedSortedSkus);
  });
});

describe.skipIf(!hasDist)('packcrop/dist built HTML invariants', () => {
  const htmlFiles = hasDist ? collectHtmlFiles(distDir) : [];

  it('has zero raw Creem hrefs and zero Creem URLs in JSON-LD across all dist HTML files', () => {
    expect(htmlFiles.length).toBeGreaterThanOrEqual(109);

    let rawCreemHrefs = 0;
    let rawCreemJsonLd = 0;

    const hrefRegex = /<a\b[^>]*\bhref\s*=\s*["'][^"']*creem\.io[^"']*["']/gi;
    const jsonLdRegex = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const hrefMatches = html.match(hrefRegex);
      if (hrefMatches) rawCreemHrefs += hrefMatches.length;

      for (const match of html.matchAll(jsonLdRegex)) {
        if (/creem\.io/i.test(match[1])) {
          rawCreemJsonLd += 1;
        }
      }
    }

    expect(rawCreemHrefs).toBe(0);
    expect(rawCreemJsonLd).toBe(0);
  });

  it('exposes /zh bridge on English homepage and complete Chinese funnel on /zh', () => {
    const enHome = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    expect(enHome).toMatch(/<html\b[^>]*\blang="en"/);
    expect(enHome).toContain('href="/zh"');

    const zhHome = fs.readFileSync(path.join(distDir, 'zh', 'index.html'), 'utf8');
    expect(zhHome).toMatch(/<html\b[^>]*\blang="zh-CN"/);
    expect(zhHome).toContain('mbd.pub/o/bread/YZaZm5xvbQ==');
    expect(zhHome).toContain('<img');
    expect(zhHome).toContain('¥99–¥299');
  });

  it('has zero dead Fiverr links across all dist HTML files', () => {
    let deadFiverrLinks = 0;
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const matches = html.match(/fiverr\.com/gi);
      if (matches) deadFiverrLinks += matches.length;
    }
    expect(deadFiverrLinks).toBe(0);
  });

  it.each([
    'crop/index.html',
    'box-dieline/index.html',
    'box-packer/index.html',
    'barcode-generator/index.html',
    'feedlite/index.html',
    'einvoice/index.html',
    'zpl-viewer/index.html',
  ])('includes direct fixed-fee engineering CTA in %s', (relPath) => {
    const html = fs.readFileSync(path.join(distDir, ...relPath.split('/')), 'utf8');
    expect(html).toContain('/contact?service=');
    expect(html).not.toContain('fiverr.com');
  });

  it('ships instant FeedLite Core GPLv2 zip download on /feedlite', () => {
    const zipPath = path.join(distDir, 'downloads', 'feedlite-for-woocommerce-v1.0.0.zip');
    expect(fs.existsSync(zipPath)).toBe(true);
    const feedliteHtml = fs.readFileSync(path.join(distDir, 'feedlite', 'index.html'), 'utf8');
    expect(feedliteHtml).toContain('/downloads/feedlite-for-woocommerce-v1.0.0.zip');
    expect(feedliteHtml).toContain('$99');
  });

  it('includes Batch Pro $15 callout on /einvoice and unified exit modal, feedback board & supporters wall', () => {
    const einvoiceHtml = fs.readFileSync(path.join(distDir, 'einvoice', 'index.html'), 'utf8');
    expect(einvoiceHtml).toContain('Batch Pro');
    expect(einvoiceHtml).toContain('$15');
    expect(einvoiceHtml).toContain('data-checkout-url');
    expect(einvoiceHtml).toContain('pc-exit-modal');

    const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    expect(homeHtml).toContain('id="feedback"');
    expect(homeHtml).toContain('/supporters');
    expect(fs.existsSync(path.join(distDir, 'supporters', 'index.html'))).toBe(true);
  });
});
