const SITE_MAP = [
  { match: 'sellercentral.amazon', label: 'Amazon FBA', slug: 'amazon-fba-4x6' },
  { match: 'ebay.', label: 'eBay USPS', slug: 'ebay-usps-4x6' },
  { match: 'etsy.com', label: 'Etsy', slug: 'etsy-shipping-label' },
  { match: 'poshmark.com', label: 'Poshmark', slug: 'poshmark-4x6' },
  { match: 'vinted.', label: 'Vinted', slug: 'vinted-4x6' },
  { match: 'mercari.com', label: 'Mercari', slug: 'mercari-4x6' },
  { match: 'depop.com', label: 'Depop', slug: 'depop-4x6' },
  { match: 'seller-us.tiktok.com', label: 'TikTok Shop', slug: 'tiktok-shop-4x6' },
  { match: 'seller-uk.tiktok.com', label: 'TikTok Shop', slug: 'tiktok-shop-4x6' },
  { match: 'tiktokshop.', label: 'TikTok Shop', slug: 'tiktok-shop-4x6' },
  { match: 'admin.shopify.com', label: 'Shopify', slug: 'shopify-4x6' },
  { match: 'pirateship.com', label: 'Pirate Ship', slug: 'pirate-ship-4x6' },
  { match: 'shipstation.com', label: 'ShipStation', slug: 'shipstation-4x6' },
  { match: 'goshippo.com', label: 'Shippo', slug: 'shippo-4x6' },
  { match: 'stamps.com', label: 'Stamps.com', slug: 'stamps-com-4x6' },
  { match: 'stockx.com', label: 'StockX', slug: 'stockx-4x6' },
  { match: 'goat.com', label: 'GOAT', slug: 'goat-4x6' },
  { match: 'whatnot.com', label: 'Whatnot', slug: 'whatnot-4x6' },
  { match: 'grailed.com', label: 'Grailed', slug: 'grailed-4x6' },
  { match: 'walmart.com', label: 'Walmart Seller', slug: 'walmart-seller-4x6' },
  { match: 'usps.com', label: 'USPS Click-N-Ship', slug: 'usps-click-n-ship-4x6' },
  { match: 'ups.com', label: 'UPS', slug: 'ups-label-crop' },
  { match: 'fedex.com', label: 'FedEx', slug: 'fedex-label-crop' },
  { match: 'royalmail.com', label: 'Royal Mail', slug: 'royal-mail-4x6' },
  { match: 'evri.com', label: 'Evri', slug: 'evri-hermes-4x6' },
  { match: 'dpd.', label: 'DPD', slug: 'dpd-4x6' },
  { match: 'dhl.', label: 'DHL Express', slug: 'dhl-express-4x6' },
  { match: 'inpost.co.uk', label: 'InPost UK', slug: 'inpost-uk-4x6' },
  { match: 'yodel.co.uk', label: 'Yodel', slug: 'yodel-4x6' },
  { match: 'mondialrelay.', label: 'Mondial Relay', slug: 'mondial-relay-4x6' },
  { match: 'myhermes.de', label: 'Hermes DE', slug: 'hermes-germany-4x6' },
  { match: 'gls-group.', label: 'GLS', slug: 'gls-parcel-4x6' },
  { match: 'chronopost.fr', label: 'Chronopost', slug: 'chronopost-4x6' },
  { match: 'sendle.com', label: 'Sendle', slug: 'sendle-4x6' },
  { match: 'canadapost', label: 'Canada Post', slug: 'canada-post-4x6' },
  { match: 'purolator.com', label: 'Purolator', slug: 'purolator-4x6' },
  { match: 'auspost.com.au', label: 'Australia Post', slug: 'australia-post-4x6' },
  { match: 'seller.flipkart.com', label: 'Flipkart', slug: 'flipkart-label-crop' },
  { match: 'supplier.meesho.com', label: 'Meesho', slug: 'meesho-label-crop' },
  { match: 'partners.myntrainfo.com', label: 'Myntra', slug: 'myntra-label-crop' },
  { match: 'sellercentral.amazon.in', label: 'Amazon.in', slug: 'amazon-india-4x6' },
  { match: 'seller.temu.com', label: 'Temu Seller', slug: 'temu-seller-4x6' },
  { match: 'seller.shein.com', label: 'SHEIN', slug: 'shein-marketplace-4x6' },
  { match: 'seller.shopee.', label: 'Shopee AWB', slug: 'shopee-awb-a6' },
  { match: 'sellercenter.lazada.', label: 'Lazada AWB', slug: 'lazada-awb-a6' },
  { match: 'gsp.aliexpress.com', label: 'AliExpress', slug: 'aliexpress-4x6' },
  { match: 'faire.com', label: 'Faire Wholesale', slug: 'faire-wholesale-4x6' },
];

const extApi = typeof browser !== 'undefined' ? browser : typeof chrome !== 'undefined' ? chrome : null;

function detectActiveSite() {
  if (!extApi || !extApi.tabs || !extApi.tabs.query) return;
  try {
    extApi.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const urlStr = tabs && tabs[0] && tabs[0].url;
      if (!urlStr) return;
      let host = '';
      try {
        host = new URL(urlStr).hostname.toLowerCase();
      } catch {
        return;
      }
      const hit = SITE_MAP.find((s) => host.includes(s.match));
      if (!hit) return;
      const box = document.getElementById('detected-box');
      const link = document.getElementById('detected-link');
      if (box && link) {
        link.href = `https://packcrop.com/crop/${hit.slug}/`;
        link.textContent = `Open ${hit.label} 4×6 Cropper →`;
        box.classList.remove('hidden');
      }
    });
  } catch {
    // Ignore restricted pages
  }
}

function updateDimWeight() {
  const l = Math.max(0.1, Number(document.getElementById('dim-l').value) || 0);
  const w = Math.max(0.1, Number(document.getElementById('dim-w').value) || 0);
  const h = Math.max(0.1, Number(document.getElementById('dim-h').value) || 0);
  const actual = Math.max(0.01, Number(document.getElementById('dim-wt').value) || 0);
  const vol = l * w * h;

  const uspsDim = vol > 1728 ? Math.ceil(vol / 166) : 0;
  const upsDim = Math.ceil(vol / 139);

  document.getElementById('res-usps').textContent = `${Math.max(actual, uspsDim)} lb${vol <= 1728 ? ' (no dim)' : ''}`;
  document.getElementById('res-139').textContent = `${Math.max(actual, upsDim)} lb`;
}

['dim-l', 'dim-w', 'dim-h', 'dim-wt'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', updateDimWeight);
});

updateDimWeight();
detectActiveSite();
