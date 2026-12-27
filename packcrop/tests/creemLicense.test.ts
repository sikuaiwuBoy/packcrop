import { describe, it, expect } from 'vitest';
import {
  CREEM_CLIENT_ACTIVATE_URL,
  CREEM_CLIENT_VALIDATE_URL,
  activateLicenseKey,
  clearStoredLicense,
  loadStoredLicense,
  validateStoredLicense,
} from '../src/lib/creemLicense';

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

describe('creemLicense client-side verifier', () => {
  it('activates a valid license key and persists instance_id locally', async () => {
    const storage = createMemoryStorage();
    let calledUrl = '';
    let sentBody = '';

    const mockFetch = async (url: string, init?: RequestInit) => {
      calledUrl = url;
      sentBody = String(init?.body ?? '');
      return new Response(
        JSON.stringify({
          key: 'ABCD-EFGH-1234',
          status: 'active',
          product_id: 'prod_batch_123',
          instance: { id: 'lki_xyz', status: 'active', name: 'dev-1' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const res = await activateLicenseKey('abcd-efgh-1234', 'prod_batch_123', {
      instanceName: 'dev-1',
      fetchFn: mockFetch,
      storage,
    });

    expect(calledUrl).toBe(CREEM_CLIENT_ACTIVATE_URL);
    expect(JSON.parse(sentBody)).toEqual({ key: 'ABCD-EFGH-1234', instance_name: 'dev-1' });
    expect(res.ok).toBe(true);
    expect(res.license?.instanceId).toBe('lki_xyz');
    expect(loadStoredLicense(storage)?.key).toBe('ABCD-EFGH-1234');
  });

  it('rejects keys belonging to a different product ID', async () => {
    const storage = createMemoryStorage();
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          key: 'OTHER-KEY-9999',
          status: 'active',
          product_id: 'prod_other',
          instance: { id: 'lki_other', status: 'active' },
        }),
        { status: 200 }
      );

    const res = await activateLicenseKey('OTHER-KEY-9999', 'prod_batch_123', {
      fetchFn: mockFetch,
      storage,
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain('different product');
    expect(loadStoredLicense(storage)).toBeNull();
  });

  it('keeps stored license when offline/5xx, clears on 404 or inactive status', async () => {
    const storage = createMemoryStorage();
    // Seed valid stored license
    await activateLicenseKey('LIVE-KEY-0001', 'prod_batch_123', {
      fetchFn: async () =>
        new Response(
          JSON.stringify({
            key: 'LIVE-KEY-0001',
            status: 'active',
            product_id: 'prod_batch_123',
            instance: { id: 'lki_001', status: 'active' },
          }),
          { status: 200 }
        ),
      storage,
    });

    // Offline network error preserves local unlock
    const offlineRes = await validateStoredLicense('prod_batch_123', {
      fetchFn: async () => {
        throw new Error('Failed to fetch');
      },
      storage,
    });
    expect(offlineRes.ok).toBe(true);
    expect(offlineRes.offlineKept).toBe(true);
    expect(loadStoredLicense(storage)).not.toBeNull();

    // 503 preserves local unlock
    const outageRes = await validateStoredLicense('prod_batch_123', {
      fetchFn: async (url) => {
        expect(url).toBe(CREEM_CLIENT_VALIDATE_URL);
        return new Response('down', { status: 503 });
      },
      storage,
    });
    expect(outageRes.ok).toBe(true);
    expect(outageRes.offlineKept).toBe(true);

    // 404 clears stored license
    const revokedRes = await validateStoredLicense('prod_batch_123', {
      fetchFn: async () => new Response('not found', { status: 404 }),
      storage,
    });
    expect(revokedRes.ok).toBe(false);
    expect(loadStoredLicense(storage)).toBeNull();

    // Clear helper sanity
    clearStoredLicense(storage);
    expect(loadStoredLicense(storage)).toBeNull();
  });
});
