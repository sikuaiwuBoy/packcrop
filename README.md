# PackCrop — 100% Browser-Local Shipping Label, ZPL, Barcode & Dieline Suite

**Live Site:** [https://packcrop.com](https://packcrop.com) · **Commercial Pro Pack ($19 one-time):** [packcrop.com/pricing](https://packcrop.com/pricing/) · **Companion CLI Toolkit (MIT):** [thermal-label-toolkit](https://github.com/sikuaiwuBoy/thermal-label-toolkit)

PackCrop builds privacy-first, zero-upload browser utilities for e-commerce sellers, prep centers, warehouses, and packaging studios. Every PDF, ZPL label, barcode, and box calculation runs **100% locally in browser memory** — disconnect Wi-Fi after loading and every tool continues working.

## 7 Core Local Tools (94 Static Pages)

| Tool | Live URL | Key Capabilities |
| :--- | :--- | :--- |
| **4×6 Thermal Label Cropper** | [`/crop`](https://packcrop.com/crop/) | 37 marketplace/carrier presets, true vector `MediaBox` rewrite, auto-rotation, odd/even filter, PDF merge |
| **Partial Sticker Sheet Saver** | [`/sticker-sheet`](https://packcrop.com/sticker-sheet/) | Skip peeled slots on Sheet 1 (Avery 5160 30-up, Letter/A4 4-up, 2-up, 24-up, 21-up, 40-up) |
| **FBA 30-Up → Thermal Splitter** | [`/fba-splitter`](https://packcrop.com/fba-splitter/) | Slice multi-up FNSKU sheets into vector thermal stickers (`2.25×1.25″`, `2×1″`, `4×6″`, `A6`) |
| **Local ZPL II Viewer → PDF** | [`/zpl-viewer`](https://packcrop.com/zpl-viewer/) | Zero-upload Labelary alternative: `^XA..^XZ` batches, 203/300 DPI, `^BC`/`^B3`/`^GFA`, multi-page vector PDF |
| **Bulk Barcode & FNSKU Generator** | [`/barcode-generator`](https://packcrop.com/barcode-generator/) | ISO/IEC 15417 Code 128B, Code 39, GS1 UPC-A/EAN-13, CSV batch (up to 1,000), partial Avery 5160 sheets |
| **3D Pallet & Dim-Weight Calculator** | [`/box-packer`](https://packcrop.com/box-packer/) | Side-by-side 2026 UPS, FedEx, USPS (`1,728 in³` threshold), DHL & FBA + interactive 3D stacking |
| **3D Box Dieline Studio** | [`/box-dieline`](https://packcrop.com/box-dieline/) | Tuck-end, FEFCO 0427 mailer, FEFCO 0201 RSC & rigid lid — 1:1 mm **SVG, PDF & AutoCAD R12 DXF** |

## Honest Comparisons
- [Free Pacdora Alternative (1:1 SVG, PDF & DXF)](https://packcrop.com/alternatives/pacdora-alternative/)
- [Private Labelary Alternative (Zero-Upload ZPL → PDF)](https://packcrop.com/alternatives/labelary-alternative/)

## Commercial Pro Pack ($19 One-Time)
Need **32 ready-to-manufacture commercial box sizes** right now? Grab **96 exact 1:1 mm vector CAD files** (`SVG`, `PDF`, and `AutoCAD R12 DXF` with `CUT`, `CREASE`, and `BLEED` layers) + 5 CSV/ZPL barcode starter kits + perpetual commercial license at **[packcrop.com/pricing](https://packcrop.com/pricing/)** (14-day full refund guarantee via `support@packcrop.com`).

## Browser Extensions
- **Firefox Add-ons (AMO):** submitted (`packcrop-label-cropper`)
- **Microsoft Edge Add-ons:** submitted (`Store ID: 0RDCKCJN5HNC`)

## Local Development (`packcrop/`)
```bash
cd packcrop
npm install
npm test        # 30 unit tests (Vitest)
npx tsc --noEmit
npm run build   # 94 static HTML pages
```
