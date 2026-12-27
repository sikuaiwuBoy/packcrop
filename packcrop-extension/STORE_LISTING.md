# PackCrop Browser Extension — Free Store Submission Kit ($0 / 0 CNY)

**Store-compliant 2026 packages ready:**
- **Firefox Add-ons (AMO)** (0 元终身免费): `packcrop-firefox-v1.0.0.zip` *(includes `browser_specific_settings.gecko.data_collection_permissions: { required: ["none"] }`)*
  - Submit URL: https://addons.mozilla.org/en-US/developers/addon/submit/distribution
- **Microsoft Edge Add-ons** (0 元终身免费): `packcrop-edge-v1.0.0.zip` *(clean Chromium MV3 manifest without `browser_specific_settings`)* + Store Logo `icons/logo300.png` (`300×300` PNG)
  - Submit URL: https://partner.microsoft.com/en-us/dashboard/microsoftedge/overview
- *(Future, after revenue)*: Chrome Web Store ($5 one-time fee)

---

## Copy-Paste Listing Details

- **Name (37 chars, ≤ 50):** `PackCrop — 4×6 Shipping Label Cropper`
- **Summary / Short description (≤ 250 chars):** `1-click access to 100% local 4×6 thermal shipping label cropping, FBA 30-up splitting, partial sticker sheet saving, 3D box dielines & offline dim-weight math.`
- **Category:** `Productivity` / `Shopping`
- **License (AMO):** `MIT`
- **Homepage / Support URL:** `https://packcrop.com/`
- **Privacy Policy URL:** `https://packcrop.com/privacy/`
- **Edge Store Logo:** `icons/logo300.png` (`300×300` PNG)

### Detailed Description
PackCrop gives e-commerce sellers, warehouses, and small brands instant 1-click access to 100% browser-local shipping label and packaging tools:

- **Auto-detects your shipping site** (Amazon Seller Central, eBay, Etsy, Poshmark, Vinted, Mercari, Depop, TikTok Shop, Shopify, ShipStation, Shippo, StockX, GOAT, USPS, UPS, FedEx, Royal Mail, Evri, DPD, DHL, Mondial Relay & more) and jumps straight to the matching 4×6 / A6 preset.
- **Built-in offline Quick Dim-Weight Calculator** comparing USPS (166 divisor with 1,728 in³ threshold) vs UPS/FedEx/DHL (139 divisor) right inside the popup.
- **Zero-upload privacy:** Uses only minimal `activeTab` permission. No browsing history is collected, no data is transmitted anywhere, and all PDF processing happens locally in your browser.

### Privacy Justification (for reviewer prompt)
- **`activeTab` permission:** Used strictly when the user clicks the extension icon to detect the active marketplace/carrier hostname locally and show the matching PackCrop label cropper shortcut. No URLs are logged or sent off-device.
