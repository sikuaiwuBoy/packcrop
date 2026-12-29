# Product Hunt Launch — Maker First Comment (Scheduled: Tue Dec 29, 2026 @ 12:01 AM PT / 16:01 CST)

- **Launch Page**: `https://www.producthunt.com/products/packcrop?launch=packcrop`
- **Account**: `oujindo` (`oujindo@gmail.com`)

---

## Maker First Comment (Post immediately after 16:01 CST go-live)

Hey Product Hunt! 👋

I built **PackCrop** (`https://packcrop.com`) because almost every "free" shipping label cropper, ZPL converter, and EU e-invoice validator on Google requires uploading PDFs full of customer names, phone numbers, home addresses, and B2B tax IDs to an unknown server — and then hits you with watermarks, rate limits (looking at you, Labelary API limits), or a monthly subscription just to print crisp 4×6 labels.

So I rebuilt the entire fulfillment & compliance toolkit to run **100% locally in your browser** (you can literally turn off Wi-Fi after the page loads and keep working):

1. **Vector 4×6 Label Cropper & 47 Carrier/Marketplace Presets** (`/crop`) — rewrites the actual PDF `MediaBox` via `embedPage()` instead of fragile `CropBox` metadata, so 203/300 DPI thermal printers (Rollo, Munbyn, Zebra) never shrink or blur barcodes. Includes optional Batch Pro SKU sorting, blank/packing-slip skipping, and safe-zone pick footer stamping.
2. **Offline ZPL II Viewer & PDF Converter** (`/zpl-viewer`) — parses `^XA...^XZ` batches and `^GFA` bitmaps purely client-side with zero API rate limits or address uploads.
3. **3D Dim-Weight, Pallet & Container Calculator + CAD Box Dielines** (`/box-packer`, `/box-dieline`) — compares DHL (`5000`), UPS/FedEx (`139`), and USPS (`166`) dimensional weight formulas side-by-side and exports true-scale SVG/PDF/DXF structural packaging dielines.
4. **GDPR-Safe EU E-Invoice Validator (ZUGFeRD 2.6 / Factur-X 1.10 / XRechnung 3.0)** (`/einvoice`) — extracts PDF/A-3 embedded XML in-browser via native `DecompressionStream` and runs EN 16931 arithmetic checks (`BR-CO-14`, `BR-CO-15`, `BR-S-09`) with zero server upload ahead of the 2027 DE/FR B2B mandates.
5. **Bonus for WooCommerce stores**: **FeedLite** (`/feedlite`), a ~4 MB constant-memory streaming Google Shopping XML feed plugin that fixes 504 timeouts and GMC price-mismatch disapprovals.

**Pricing philosophy**: All core single/bulk utilities (cropping, ZPL preview/PDF, barcode PDFs, 3D box packer, single e-invoice checks) are **100% free with zero signup**. Optional one-time lifetime unlocks (`$15` Batch Pro, `$19` Commercial CAD Dieline Pack, `$29` FeedLite Pro) keep the project independent — no subscriptions, ever.

Would love feedback from e-commerce sellers, 3PL operators, and developers — especially if there's a carrier preset, thermal printer quirk, or ZUGFeRD/XRechnung edge case we should add next!
