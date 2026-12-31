import type { PackCropProEngine } from './freeBatchPreview';

export const CREEM_LICENSE_STORAGE_KEY = 'packcrop_batch_pro_license_v1';
export const LICENSE_GATE_URL = 'https://pgsweihrwdbfnzablysj.supabase.co/functions/v1/license-gate';

export interface StoredLicense {
  key: string;
  instanceId: string;
  productId: string;
  tier?: string;
  activatedAt: string;
  lastValidatedAt: string;
}

export interface LicenseCheckResult {
  ok: boolean;
  license?: StoredLicense;
  proEngine?: PackCropProEngine;
  error?: string;
}

interface LicenseGateResponse {
  ok?: boolean;
  tier?: string;
  error?: string;
  license?: {
    key?: string;
    instanceId?: string;
    productId?: string;
    validatedAt?: string;
  };
  proRuntime?: string;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

declare global {
  interface Window {
    __PC_PRO_ACTIVE?: boolean;
  }
}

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
        tier: typeof parsed.tier === 'string' ? parsed.tier : 'batch-pro',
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

export function compilePackCropProRuntime(source: unknown): PackCropProEngine | null {
  if (typeof source !== 'string' || source.length < 100) return null;
  try {
    const fn = new Function(`"use strict"; return (${source});`);
    const mod = fn() as Partial<PackCropProEngine> | null;
    if (
      mod &&
      typeof mod.planUnlimitedBatchPages === 'function' &&
      typeof mod.buildDielineDxf === 'function' &&
      typeof mod.buildDielinePdf === 'function' &&
      typeof mod.exportEinvoiceSummaryCsv === 'function' &&
      typeof mod.exportEinvoiceLineItemsCsv === 'function' &&
      typeof mod.exportEinvoiceJson === 'function'
    ) {
      return mod as PackCropProEngine;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Zero-Trust Server-Side License Activation via Frankfurt `license-gate`.
 * Pro unlimited exporters (Batch Pro, AutoCAD DXF, Press PDF, Batch E-Invoice CSV/JSON)
 * are ONLY delivered after Creem confirms an active key. Zero PDFs ever touch our servers.
 */
export async function activateLicenseKey(
  rawKey: string,
  _expectedProductId = '',
  options?: {
    instanceName?: string;
    fetchFn?: FetchLike;
    storage?: Storage | null;
    gateUrl?: string;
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
    const res = await fetchImpl(options?.gateUrl ?? LICENSE_GATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: 'packcrop',
        action: 'activate',
        key,
        instanceName: options?.instanceName ?? getDefaultInstanceName(),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as LicenseGateResponse;
    if (!res.ok || !data.ok || !data.license?.instanceId) {
      return {
        ok: false,
        error: data.error || 'Could not activate this license key. Please double-check the key and try again.',
      };
    }

    const proEngine = compilePackCropProRuntime(data.proRuntime);
    if (!proEngine) {
      return { ok: false, error: 'Could not initialize Pro runtime module. Please retry.' };
    }

    const now = data.license.validatedAt || new Date().toISOString();
    const license: StoredLicense = {
      key: data.license.key || key,
      instanceId: data.license.instanceId,
      productId: data.license.productId || '',
      tier: data.tier || 'batch-pro',
      activatedAt: now,
      lastValidatedAt: now,
    };
    saveStoredLicense(license, options?.storage);
    return { ok: true, license, proEngine };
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

/**
 * Zero-Trust Startup Validation:
 * Never unlocks Pro from localStorage synchronously or on network error.
 * Wipes forged/revoked localStorage keys immediately on 400/403/404 from `license-gate`.
 */
export async function validateStoredLicense(
  _expectedProductId = '',
  options?: {
    fetchFn?: FetchLike;
    storage?: Storage | null;
    gateUrl?: string;
  }
): Promise<LicenseCheckResult> {
  const storage = options?.storage ?? getDefaultStorage();
  const stored = loadStoredLicense(storage);
  if (!stored) return { ok: false };

  const fetchImpl = options?.fetchFn ?? globalThis.fetch;
  if (!fetchImpl) return { ok: false, error: 'Online license verification unavailable.' };

  try {
    const res = await fetchImpl(options?.gateUrl ?? LICENSE_GATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: 'packcrop',
        action: 'validate',
        key: stored.key,
        instanceId: stored.instanceId,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as LicenseGateResponse;
    if (!res.ok || !data.ok) {
      if (res.status === 400 || res.status === 403 || res.status === 404) {
        clearStoredLicense(storage);
      }
      return { ok: false, error: data.error || 'Stored license is invalid and has been cleared.' };
    }

    const proEngine = compilePackCropProRuntime(data.proRuntime);
    if (!proEngine) {
      return { ok: false, error: 'Invalid Pro runtime payload.' };
    }

    const updated: StoredLicense = {
      ...stored,
      productId: data.license?.productId || stored.productId,
      tier: data.tier || stored.tier || 'batch-pro',
      lastValidatedAt: data.license?.validatedAt || new Date().toISOString(),
    };
    saveStoredLicense(updated, storage);
    return { ok: true, license: updated, proEngine };
  } catch {
    return { ok: false, error: 'Could not verify license key while offline.' };
  }
}
