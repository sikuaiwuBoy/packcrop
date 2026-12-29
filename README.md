# PackCrop — 100% Browser-Local Shipping, ZPL, CAD & EU E-Invoice Suite

**Live Site:** [https://packcrop.com](https://packcrop.com) · **Pricing & Lifetime Packs (`$15` / `$19` / `$29`):** [packcrop.com/pricing](https://packcrop.com/pricing/) · **中文跨境仓管版 (Temu / SHEIN / FBA):** [packcrop.com/zh](https://packcrop.com/zh/) · **Product Hunt:** [Launch Page](https://www.producthunt.com/products/packcrop?launch=packcrop)

PackCrop builds privacy-first, zero-upload browser utilities for e-commerce sellers, 3PL warehouses, European B2B finance teams, and packaging studios. Every PDF, ZPL label, barcode, box calculation, and EU PDF/A-3 e-invoice runs **100% locally in browser memory** — disconnect Wi-Fi after loading and every tool continues working.

---

## 8 Core Local Tools + WooCommerce Plugin (109 Static Pages)

| Tool | Live URL | Key Capabilities |
| :--- | :--- | :--- |
| **4×6 Thermal Label Cropper** | [`/crop`](https://packcrop.com/crop/) | **47 marketplace/carrier presets** (Amazon FBA, eBay, Etsy, Temu, SHEIN, TikTok Shop, Shopee, Lazada, Flipkart, Meesho, UPS/FedEx/USPS/DHL), true vector `MediaBox` rewrite, Batch Pro SKU sorting, blank/packing-slip skipper & safe-zone pick footer |
| **Partial Sticker Sheet Saver** | [`/sticker-sheet`](https://packcrop.com/sticker-sheet/) | Skip peeled slots on Sheet 1 (Avery 5160 30-up, Letter/A4 4-up, 2-up, 24-up, 21-up, 40-up) |
| **FBA 30-Up → Thermal Splitter** | [`/fba-splitter`](https://packcrop.com/fba-splitter/) | Slice multi-up FNSKU sheets into vector thermal stickers (`2.25×1.25″`, `2×1″`, `4×6″`, `A6`) |
| **Local ZPL II Viewer → PDF** | [`/zpl-viewer`](https://packcrop.com/zpl-viewer/) | Zero-upload Labelary alternative: `^XA..^XZ` batches, 203/300 DPI, `^BC`/`^B3`/`^GFA`, multi-page vector PDF |
| **Bulk Barcode & FNSKU Generator** | [`/barcode-generator`](https://packcrop.com/barcode-generator/) | ISO/IEC 15417 Code 128B, Code 39, GS1 UPC-A/EAN-13, CSV batch (up to 1,000), partial Avery 5160 sheets |
| **3D Pallet & Dim-Weight Calculator** | [`/box-packer`](https://packcrop.com/box-packer/) | Side-by-side 2026 UPS, FedEx, USPS (`1,728 in³` threshold), DHL Express (`5000` divisor) & FBA + interactive 3D pallet/container stacking |
| **3D Box Dieline Studio** | [`/box-dieline`](https://packcrop.com/box-dieline/) | Tuck-end, FEFCO 0427 mailer, FEFCO 0201 RSC & rigid lid — 1:1 mm **SVG, PDF & AutoCAD R12 DXF** |
| **EU E-Invoice Validator (PDF/A-3)** | [`/einvoice`](https://packcrop.com/einvoice/) | **GDPR-safe 2027 DE/FR mandate tool**: in-browser `DecompressionStream` PDF/A-3 XML extraction + ZUGFeRD 2.6 / Factur-X 1.10 / XRechnung 3.0 EN 16931 tax math checks (`BR-CO-14`/`15`/`S-09`) & accounting CSV/JSON export |
| **FeedLite for WooCommerce** | [`/feedlite`](https://packcrop.com/feedlite/) | Constant `~4 MB` peak RAM streaming Google Shopping & Meta XML feed plugin (eliminates 504 timeouts & GMC variation price mismatches; automated WordPress.org Plugin Check passed) |

---

## Companion Open-Source Repositories
- **CLI Thermal & ZPL Toolkit (MIT):** [`sikuaiwuBoy/thermal-label-toolkit`](https://github.com/sikuaiwuBoy/thermal-label-toolkit)
- **EU E-Invoice Node.js / MCP Validator:** [`sikuaiwuBoy/eu-einvoice-zugferd-facturx-validator`](https://github.com/sikuaiwuBoy/eu-einvoice-zugferd-facturx-validator)
- **WCAG 2.2 / AI-Readiness Compliance Auditor:** [`sikuaiwuBoy/wcag-eaa-ada-compliance-auditor`](https://github.com/sikuaiwuBoy/wcag-eaa-ada-compliance-auditor)

---

## Optional Lifetime Packs (Zero Subscriptions) & Done-For-You Engineering

All core single/daily browser tools are **$0 forever** with zero signup. Optional one-time lifetime unlocks ([packcrop.com/pricing](https://packcrop.com/pricing/), 14-day full refund guarantee via `support@packcrop.com`):
- **PackCrop Batch Pro (`$15` lifetime, 3 devices):** Unlimited SKU batch sorting + safe-zone pick footers on `/crop` AND unlimited EU e-invoice batch audits + accounting CSV/JSON exports on `/einvoice`.
- **Commercial Box Dieline Pack (`$19` one-time ZIP):** 32 commercial box sizes × 3 exact 1:1 mm CAD formats (96 SVG/PDF/DXF files) + 5 CSV/ZPL kits + commercial license.
- **FeedLite Pro for WooCommerce (`$29` lifetime):** Conditional exclusion rules, dynamic title templates, PMax custom labels, variation JSON-LD price sync & Bing/Meta/TikTok presets.
- **Need hands-on custom fixes or ERP integration (escrow-protected via Fiverr)?**
  - [Fix WooCommerce XML Feed 504 Timeout & GMC Price Mismatch (`$15+`)](https://www.fiverr.com/s/AGY9eoa)
  - [Validate or Automate EU ZUGFeRD / Factur-X / XRechnung E-Invoices (`$25+`)](https://www.fiverr.com/s/wbDXyBB)
  - [Automate Zebra ZPL II, 4×6 Thermal Labels & FBA Barcodes (`$15+`)](https://www.fiverr.com/s/50Aw3Y7)
  - [Build n8n AI Workflows & Custom Python/Node.js Data Pipelines (`$15+`)](https://www.fiverr.com/s/zAzkgAK)

---

## Local Development (`packcrop/`)
```bash
cd packcrop
npm install
npm test        # 10 suites / 45 unit tests (Vitest)
npx tsc --noEmit
npm run build   # 109 static HTML pages
```
