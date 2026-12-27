export const CREEM_LICENSE_STORAGE_KEY = 'packcrop_batch_pro_license_v1';
export const CREEM_CLIENT_ACTIVATE_URL = 'https://api.creem.io/v1/client/licenses/activate';
export const CREEM_CLIENT_VALIDATE_URL = 'https://api.creem.io/v1/client/licenses/validate';

export interface StoredLicense {
  key: string;
  instanceId: string;
  productId: string;
  activatedAt: string;
  lastValidatedAt: string;
}

export interface LicenseCheckResult {
  ok: boolean;
  offlineKept?: boolean;
  license?: StoredLicense;
  error?: string;
}

interface CreemLicenseApiResponse {
  key?: string;
  status?: string;
  product_id?: string;
  store_id?: string;
  expires_at?: string | null;
  activation?: number;
  activation_limit?: number;
  instance?: {
    id?: string;
    name?: string;
    status?: string;
  };
  message?: string;
  error?: string;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

function getDefaultStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadStoredLicense(storage: Storage | null = getDefaultStorage()): StoredLicense | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CREEM_LICENSE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicense>;
    if (typeof parsed.key === 'string' && typeof parsed.instanceId === 'string' && parsed.key && parsed.instanceId) {
      return {
        key: parsed.key,
        instanceId: parsed.instanceId,
        productId: typeof parsed.productId === 'string' ? parsed.productId : '',
        activatedAt: typeof parsed.activatedAt === 'string' ? parsed.activatedAt : new Date().toISOString(),
        lastValidatedAt:
          typeof parsed.lastValidatedAt === 'string' ? parsed.lastValidatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredLicense(
  license: StoredLicense,
  storage: Storage | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(CREEM_LICENSE_STORAGE_KEY, JSON.stringify(license));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredLicense(storage: Storage | null = getDefaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(CREEM_LICENSE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function isResponseActive(data: CreemLicenseApiResponse): boolean {
  if (data.status && data.status.toLowerCase() !== 'active') return false;
  if (data.instance?.status && data.instance.status.toLowerCase() !== 'active') return false;
  if (!data.status && !data.instance?.status) return false;
  return true;
}

export function getDefaultInstanceName(): string {
  try {
    if (typeof navigator !== 'undefined') {
      const platform = navigator.platform || 'browser';
      return `packcrop-web-${platform.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
    }
  } catch {
    // ignore
  }
  return 'packcrop-web-device';
}

export async function activateLicenseKey(
  rawKey: string,
  expectedProductId = '',
  options?: {
    instanceName?: string;
    fetchFn?: FetchLike;
    storage?: Storage | null;
  }
): Promise<LicenseCheckResult> {
  const key = rawKey.trim().toUpperCase();
  if (!key || key.length < 6) {
    return { ok: false, error: 'Please enter a valid license key from your Creem receipt email.' };
  }

  const fetchImpl = options?.fetchFn ?? globalThis.fetch;
  if (!fetchImpl) {
    return { ok: false, error: 'Browser network API unavailable.' };
  }

  try {
    const res = await fetchImpl(CREEM_CLIENT_ACTIVATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key,
        instance_name: options?.instanceName ?? getDefaultInstanceName(),
      }),
    });

    if (!res.ok) {
      let msg = 'Could not activate this license key. Please double-check the key and try again.';
      try {
        const errBody = (await res.json()) as CreemLicenseApiResponse;
        if (errBody.message) msg = errBody.message;
      } catch {
        // ignore JSON parse error
      }
      if (res.status === 404) {
        return { ok: false, error: 'License key not found or not enabled for client activation.' };
      }
      if (res.status === 403 || res.status === 409) {
        return { ok: false, error: msg || 'Activation limit reached (max 3 devices).' };
      }
      return { ok: false, error: msg };
    }

    const data = (await res.json()) as CreemLicenseApiResponse;
    if (expectedProductId && data.product_id && data.product_id !== expectedProductId) {
      return { ok: false, error: 'This license key belongs to a different product.' };
    }
    if (!isResponseActive(data)) {
      return { ok: false, error: 'This license key is inactive, refunded, or expired.' };
    }
    const instanceId = data.instance?.id;
    if (!instanceId) {
      return { ok: false, error: 'Creem did not return an activation instance ID.' };
    }

    const now = new Date().toISOString();
    const license: StoredLicense = {
      key: data.key ?? key,
      instanceId,
      productId: data.product_id ?? expectedProductId,
      activatedAt: now,
      lastValidatedAt: now,
    };
    saveStoredLicense(license, options?.storage);
    return { ok: true, license };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error
          ? `Network error contacting license server: ${e.message}`
          : 'Network error contacting license server.',
    };
  }
}

export async function validateStoredLicense(
  expectedProductId = '',
  options?: {
    fetchFn?: FetchLike;
    storage?: Storage | null;
  }
): Promise<LicenseCheckResult> {
  const storage = options?.storage ?? getDefaultStorage();
  const stored = loadStoredLicense(storage);
  if (!stored) {
    return { ok: false };
  }

  const fetchImpl = options?.fetchFn ?? globalThis.fetch;
  if (!fetchImpl) {
    return { ok: true, offlineKept: true, license: stored };
  }

  try {
    const res = await fetchImpl(CREEM_CLIENT_VALIDATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: stored.key,
        instance_id: stored.instanceId,
      }),
    });

    if (res.status === 400 || res.status === 404) {
      clearStoredLicense(storage);
      return { ok: false, error: 'Stored license is no longer valid and has been cleared.' };
    }

    if (res.status === 429 || res.status >= 500) {
      // Keep last known good local state during temporary rate-limit or server outage
      return { ok: true, offlineKept: true, license: stored };
    }

    if (!res.ok) {
      return { ok: true, offlineKept: true, license: stored };
    }

    const data = (await res.json()) as CreemLicenseApiResponse;
    if (expectedProductId && data.product_id && data.product_id !== expectedProductId) {
      clearStoredLicense(storage);
      return { ok: false, error: 'Stored license product mismatch.' };
    }
    if (!isResponseActive(data)) {
      clearStoredLicense(storage);
      return { ok: false, error: 'Stored license is inactive or revoked.' };
    }

    const updated: StoredLicense = {
      ...stored,
      productId: data.product_id ?? stored.productId,
      lastValidatedAt: new Date().toISOString(),
    };
    saveStoredLicense(updated, storage);
    return { ok: true, license: updated };
  } catch {
    // Offline warehouse tolerance: preserve last valid local activation
    return { ok: true, offlineKept: true, license: stored };
  }
}
