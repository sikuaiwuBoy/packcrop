export interface GearItem {
  id: string;
  name: string;
  category: string;
  summary: string;
  url: string;
  cta: string;
}

/**
 * Centralized Stage 1 monetization config.
 * Phase 0 discipline: keep adsensePublisherId empty and gearEnabled false
 * so zero empty ad boxes or placeholder links render before live accounts are connected.
 */
export const MONETIZATION = {
  batchPro: {
    enabled: true,
    name: 'PackCrop Batch Pro — Lifetime License',
    priceLabel: '$15',
    freePreviewLimit: 3,
    productId: 'prod_3WkdFfsJGDSqAvJFFVPof2',
    checkoutUrl: 'https://www.creem.io/product/prod_3WkdFfsJGDSqAvJFFVPof2',
  },
  proPack: {
    enabled: true,
    name: 'PackCrop Commercial Pro Pack',
    priceLabel: '$19',
    productId: 'prod_2l0ecWGrrESgB3YPCSktYq',
    checkoutUrl: 'https://www.creem.io/product/prod_2l0ecWGrrESgB3YPCSktYq',
  },
  feedlitePro: {
    enabled: true,
    name: 'FeedLite Pro for WooCommerce — Lifetime Add-on',
    priceLabel: '$29',
    productId: 'prod_3zLKozaDtSRwpPpaFEK6D1',
    checkoutUrl: 'https://www.creem.io/product/prod_3zLKozaDtSRwpPpaFEK6D1',
  },
  cnOfflineBundle: {
    enabled: true,
    name: 'PackCrop 跨境仓管离线专业版 v1.0',
    priceLabel: '¥29',
    checkoutUrl: 'https://mbd.pub/o/bread/YZaZm5xvbQ==',
  },
  supportDonation: {
    enabled: true,
    name: 'PackCrop — Voluntary Project Support',
    productId: 'prod_4bG0s9AZKcwmZxVb7di9BJ',
    checkoutUrl: 'https://www.creem.io/product/prod_4bG0s9AZKcwmZxVb7di9BJ',
    processorMinUsd: 1.0,
    wallMinUsd: 0.01,
  },
  cloudflareAnalyticsToken: '37fd3ce8176a43cb83b755cd6a594748',
  adsensePublisherId: '',
  adSlots: {
    belowTool: '',
    sidebar: '',
    inGuide: '',
  },
  gearEnabled: false,
  affiliateDisclosure:
    'Some links on this page are affiliate links. If you purchase through them, PackCrop may earn a small commission at no extra cost to you — helping keep these tools free.',
  gearItems: [
    {
      id: 'thermal-printer',
      name: '4×6 Direct Thermal Label Printer (USB / Bluetooth)',
      category: 'Hardware',
      summary: 'Ink-free 203/300 DPI shipping label printing compatible with 4×6 fanfold and roll stock.',
      url: '',
      cta: 'Check Price',
    },
    {
      id: 'fanfold-4x6',
      name: '4×6 Fanfold Thermal Labels (1,000 Stack)',
      category: 'Supplies',
      summary: 'Perforated, BPA-free commercial grade direct thermal labels that lay flat without curling.',
      url: '',
      cta: 'View Supply',
    },
    {
      id: 'avery-5160',
      name: 'Avery 5160 Compatible 30-Up Sticker Sheets',
      category: 'FBA / Address',
      summary: 'Exact 2.625 × 1 in layout matched to our Sticker Sheet Imposer and FBA 30-Up Splitter.',
      url: '',
      cta: 'View Sheets',
    },
    {
      id: 'shipping-scale',
      name: 'Digital Parcel Shipping Scale (Up to 86 lb)',
      category: 'Logistics',
      summary: 'Measure exact parcel weight alongside our carrier Dim-Weight calculator to prevent adjustments.',
      url: '',
      cta: 'Check Price',
    },
  ] as GearItem[],
};

export function hasActiveAdSense(): boolean {
  return Boolean(MONETIZATION.adsensePublisherId.trim());
}

export function hasCloudflareAnalytics(): boolean {
  return Boolean(MONETIZATION.cloudflareAnalyticsToken.trim());
}

export function openCreemCheckout(url: string, planKind = 'pro'): void {
  if (typeof window === 'undefined' || !url) return;
  if (planKind !== 'donation') {
    try {
      window.sessionStorage.setItem(
        'pc_pending_checkout',
        JSON.stringify({ plan: planKind, openedAt: Date.now() })
      );
    } catch {
      // ignore storage errors
    }
  }
  if (/^https:\/\//.test(url)) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = url;
  }
}

export function getActiveGearItems(): GearItem[] {
  if (!MONETIZATION.gearEnabled) return [];
  return MONETIZATION.gearItems.filter((item) => Boolean(item.url.trim()));
}
