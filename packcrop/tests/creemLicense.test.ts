import { describe, it, expect } from 'vitest';
import {
  CREEM_LICENSE_STORAGE_KEY,
  LICENSE_GATE_URL,
  activateLicenseKey,
  clearStoredLicense,
  loadStoredLicense,
  validateStoredLicense,
} from '../src/lib/creemLicense';
import {
  FREE_WEB_BATCH_CAP,
  planFreeBatchPreview,
} from '../src/lib/freeBatchPreview';
import type { ExtractedPageMeta } from '../src/lib/batchPro';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

const MOCK_PRO_RUNTIME = `
(function(){
  return {
    planUnlimitedBatchPages(pages){ return { totalSourcePages: pages.length, skippedBlankCount: 0, skippedKeywordCount: 0, matchedLabelsCount: pages.length, exportedLabelsCount: pages.length, isPreviewCapped: false, skusDetectedCount: pages.length, includedItems: pages.map(meta => ({ meta })), skippedPages: [], pickSummary: [], pickSummaryCsv: 'SKU,Label Count' }; },
    buildDielineDxf(){ return '0\\nSECTION\\n2\\nHEADER\\n0\\nEOF\\n'; },
    async buildDielinePdf(){ return new Uint8Array([37,80,68,70]); },
    exportEinvoiceSummaryCsv(r){ return 'rows:' + r.length; },
    exportEinvoiceLineItemsCsv(r){ return 'lines:' + r.length; },
    exportEinvoiceJson(r){ return JSON.stringify(r); }
  };
})()
`.trim();

describe('Zero-Trust PackCrop license-gate verifier (Anti-F12)', () => {
  it('activates a valid license via Frankfurt license-gate and compiles server-delivered Pro runtime', async () => {
    const storage = createMemoryStorage();
    let calledUrl = '';
    let sentBody = '';

    const mockFetch = async (url: string, init?: RequestInit) => {
      calledUrl = url;
      sentBody = String(init?.body ?? '');
      return new Response(
        JSON.stringify({
          ok: true,
          site: 'packcrop',
          tier: 'batch-pro',
          license: {
            key: 'ABCD-EFGH-1234',
            instanceId: 'lki_xyz',
            productId: 'prod_3WkdFfsJGDSqAvJFFVPof2',
            validatedAt: '2026-12-31T12:00:00.000Z',
          },
          proRuntime: MOCK_PRO_RUNTIME,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const res = await activateLicenseKey('abcd-efgh-1234', 'prod_3WkdFfsJGDSqAvJFFVPof2', {
      instanceName: 'dev-1',
      fetchFn: mockFetch,
      storage,
    });

    expect(calledUrl).toBe(LICENSE_GATE_URL);
    expect(JSON.parse(sentBody)).toEqual({
      site: 'packcrop',
      action: 'activate',
      key: 'ABCD-EFGH-1234',
      instanceName: 'dev-1',
    });
    expect(res.ok).toBe(true);
    expect(res.license?.instanceId).toBe('lki_xyz');
    expect(typeof res.proEngine?.buildDielineDxf).toBe('function');
    expect(res.proEngine?.buildDielineDxf({} as never, {} as never)).toContain('SECTION');
    expect(loadStoredLicense(storage)?.key).toBe('ABCD-EFGH-1234');
  });

  it('rejects forged localStorage entries and clears local cache on 403/404, and never unlocks offline', async () => {
    const storage = createMemoryStorage();
    storage.setItem(
      CREEM_LICENSE_STORAGE_KEY,
      JSON.stringify({
        key: 'F12-TAMPERED-KEY',
        instanceId: 'fake-inst',
        productId: 'prod_3WkdFfsJGDSqAvJFFVPof2',
      })
    );

    // Offline failure MUST NOT grant Pro engine
    const offlineRes = await validateStoredLicense('prod_3WkdFfsJGDSqAvJFFVPof2', {
      fetchFn: async () => {
        throw new Error('Failed to fetch');
      },
      storage,
    });
    expect(offlineRes.ok).toBe(false);
    expect(offlineRes.proEngine).toBeUndefined();

    // Server 403 rejection wipes forged localStorage key
    const forgedRes = await validateStoredLicense('prod_3WkdFfsJGDSqAvJFFVPof2', {
      fetchFn: async () =>
        new Response(JSON.stringify({ ok: false, error: 'License key invalid' }), { status: 403 }),
      storage,
    });
    expect(forgedRes.ok).toBe(false);
    expect(forgedRes.proEngine).toBeUndefined();
    expect(loadStoredLicense(storage)).toBeNull();

    clearStoredLicense(storage);
    expect(loadStoredLicense(storage)).toBeNull();
  });

  it('hard-caps public planFreeBatchPreview to 3 labels with no client boolean bypass', () => {
    const pages: ExtractedPageMeta[] = Array.from({ length: 6 }, (_, i) => ({
      fileIndex: 0,
      pageIndex: i,
      fileName: 'batch.pdf',
      pageNumber: i + 1,
      text: `USPS TRACKING SKU: ITEM-0${i + 1}`,
      opCount: 30,
      sku: `ITEM-0${i + 1}`,
      orderId: `ORD-${i + 1}`,
      qty: 1,
    }));
    const summary = planFreeBatchPreview(pages, {
      enabled: true,
      skipBlankPages: true,
      skipKeywords: [],
      sortOrder: 'asc',
      stampFooter: true,
    });
    expect(FREE_WEB_BATCH_CAP).toBe(3);
    expect(summary.matchedLabelsCount).toBe(6);
    expect(summary.exportedLabelsCount).toBe(3);
    expect(summary.includedItems).toHaveLength(3);
    expect(summary.isPreviewCapped).toBe(true);
  });
});
