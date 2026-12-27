---
title: "Why setCropBox Breaks 4×6 Thermal Shipping Labels (and How We Built a Zero-Upload SKU Batch Sorter in TypeScript)"
published: true
tags: webdev, typescript, pdf, ecommerce
canonical_url: https://packcrop.com/guides/thermal-printer-setup
---

If you have ever built a shipping label cropper for e-commerce sellers (eBay, Amazon FBA, Etsy, Flipkart, Meesho, Temu), you probably ran into a frustrating bug on your very first thermal test print:

The cropped PDF looks perfect inside Chrome, Preview, and Acrobat — yet the moment a warehouse worker prints it on a **Rollo, Zebra, Munbyn, or TSC 4×6" thermal printer**, it comes out **tiny, rotated sideways, or centered in the middle of an 8.5×11" ghost margin**.

Here is why that happens inside the PDF spec, how to fix it permanently using `pdf-lib` (`embedPage()` + fresh `MediaBox`), and how we layered a **100% browser-local SKU extraction, blank-page skipping, and pick-code footer stamping engine** on top — without ever uploading customer addresses to a server.

---

## 1. The `setCropBox()` Trap

Every PDF page has multiple bounding boxes: `MediaBox` (the physical sheet size), `CropBox` (the viewer display area), `TrimBox`, and `BleedBox`.

When developers crop a US Letter PDF (`612 × 792 pt`) down to a 4×6" label (`288 × 432 pt`) using:

```ts
// Fragile: many thermal spoolers ignore CropBox and scale against the full 8.5×11 MediaBox!
page.setCropBox(left, bottom, cropW, cropH);
```

desktop viewers honor `CropBox`, **but Windows/CUPS thermal drivers frequently read `MediaBox` instead**. The result is barcode scaling drift, clipped tracking edges, and unreadable packages at courier drop-off.

### The Reliable Fix: `embedPage()` Into a Brand-New `MediaBox`

Instead of mutating `CropBox`, extract the target rectangle as an embedded XObject Form and draw it onto a brand-new page whose **physical `MediaBox`** is exactly `288 × 432 pt` (4×6") or `297.64 × 419.53 pt` (A6):

```ts
import { PDFDocument, degrees } from 'pdf-lib';

const embedded = await outDoc.embedPage(srcPage, { left, bottom, right, top });
const newPage = outDoc.addPage([placement.targetWidth, placement.targetHeight]);

newPage.drawPage(embedded, {
  x: placement.x,
  y: placement.y,
  width: placement.drawWidth,
  height: placement.drawHeight,
  rotate: placement.rotateDeg ? degrees(placement.rotateDeg) : undefined,
});
```

Because `embedPage()` preserves the original PDF vector instructions, **tracking barcodes and QR codes stay 100% vector-sharp at 203 or 300 DPI** — never rasterized into blurry PNG screenshots.

---

## 2. Exact 90° CCW Rotation Math + Safe Footer Band

Most marketplace exports place a landscape shipping label across the top half of a portrait Letter or A4 sheet. Rotating it automatically onto a portrait `4×6"` roll catches a lot of devs off guard because **`pdf-lib` rotates counter-clockwise around `(x, y)`**.

When `rotateDeg === 90`, the visual bounding box of the rotated label spans:

- Horizontal: `[x - drawHeight, x]`
- Vertical: `[y, y + drawWidth]`

And if you also want to stamp a **pick-code footer** (`SKU: DRIP-IVORY-02 | QTY: 2 | ORD-2026-4813`) along the bottom without ever overlapping the carrier barcode, reserve a dedicated `footerBandPt` (we use `18 pt` ≈ `6.35 mm`) *before* solving the scale factor:

```ts
export function computePlacement(
  srcW: number,
  srcH: number,
  targetSize: TargetLabelSize,
  autoRotate: boolean,
  marginPt: number,
  fitMode: 'contain' | 'cover' = 'contain',
  footerBandPt = 0
) {
  const safeMargin = Math.max(0, marginPt);
  const safeFooter = Math.max(0, footerBandPt);
  const spec = LABEL_SIZES_PT[targetSize]; // e.g., 288 × 432 pt for 4×6"

  const availW = Math.max(1, spec.widthPt - safeMargin * 2);
  const availH = Math.max(1, spec.heightPt - safeMargin * 2 - safeFooter);

  const shouldRotate =
    autoRotate && ((srcW > srcH * 1.05 && spec.heightPt > spec.widthPt * 1.05) ||
                   (srcH > srcW * 1.05 && spec.widthPt > spec.heightPt * 1.05));

  const effW = shouldRotate ? srcH : srcW;
  const effH = shouldRotate ? srcW : srcH;
  const scale = fitMode === 'cover'
    ? Math.max(availW / effW, availH / effH)
    : Math.min(availW / effW, availH / effH);

  const drawWidth = srcW * scale;
  const drawHeight = srcH * scale;
  const areaBottom = safeMargin + safeFooter;
  const areaHeight = spec.heightPt - safeMargin - areaBottom;

  if (shouldRotate) {
    return {
      targetWidth: spec.widthPt,
      targetHeight: spec.heightPt,
      drawWidth,
      drawHeight,
      x: (spec.widthPt + drawHeight) / 2,
      y: areaBottom + (areaHeight - drawWidth) / 2,
      rotateDeg: 90 as const,
    };
  }

  return {
    targetWidth: spec.widthPt,
    targetHeight: spec.heightPt,
    drawWidth,
    drawHeight,
    x: (spec.widthPt - drawWidth) / 2,
    y: areaBottom + (areaHeight - drawHeight) / 2,
    rotateDeg: 0 as const,
  };
}
```

That guarantees **zero barcode clipping** on both portrait and auto-rotated landscape labels, while giving warehouse pickers a clean `0.6 pt` divider line and centered `HelveticaBold` pick code below every barcode.

---

## 3. Zero-Upload Batch Sorting: Extracting SKUs Before Cropping Invoices Off

A common fulfillment workflow (especially on Amazon.in Easy Ship, Flipkart, Meesho, eBay, and Etsy) outputs manifests where the **bottom tax invoice or packing slip contains the SKU and Qty**, and you want to **crop that invoice off** before printing on 4×6 thermal stock.

Running `pdfjs-dist` (`page.getTextContent()` + `page.getOperatorList()`) locally inside browser memory lets you inspect every page *before* cropping:

1. **Skip blank pages** safely: `pageText.trim().length < 4 && opCount <= 12`.
2. **Skip invoice-only pages without accidentally dropping real labels**: check skip keywords (`"invoice only"`, `"packing slip only"`, `"return instructions"`) *only* when the page lacks carrier indicators (`TRACKING`, `USPS`, `UPS`, `FEDEX`, `DHL`, `AWB`, `FLIPKART`, `MEESHO`, `SHIP TO`, etc.).
3. **Extract SKU, FNSKU/ASIN fallback, Qty, and Order ID** (with optional user regex fallback).
4. **Sanitize non-WinAnsi characters** before calling `page.drawText()` with `StandardFonts.HelveticaBold` — otherwise Unicode symbols like `×`, em-dashes, or CJK text inside a seller's SKU string will throw a `pdf-lib` encoding error mid-batch:

```ts
export function sanitizeWinAnsi(text: string): string {
  return (text || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[×]/g, 'x')
    .replace(/[—–]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
```

5. **Stable natural sort (`localeCompare(..., { numeric: true })`)** so `SKU-2` prints before `SKU-10`, plus an instant RFC-4180 CSV picking summary (`SKU,Label Count,Total Qty,Source Pages`).

One subtle `pdfjs-dist` gotcha worth noting: **always pass `bytes.slice()`** when giving a `Uint8Array` to `pdfjs.getDocument({ data })`, because the PDF.js web worker can transfer/detach the underlying `ArrayBuffer` — leaving `pdf-lib` with a zero-length buffer when the user clicks Download.

---

## Try It Live or Inspect the Open-Source Helpers

- Live zero-upload tool (47 marketplace & carrier presets, works offline once loaded): [PackCrop Thermal Label Cropper](https://packcrop.com/crop/)
- Full thermal printer calibration & DPI guide: [Thermal Printer Setup Guide](https://packcrop.com/guides/thermal-printer-setup)
- Companion MIT-licensed Node CLI helpers (`ZPL` summary parser & `Code 128B` SVG generator): [thermal-label-toolkit on GitHub](https://github.com/sikuaiwuBoy/thermal-label-toolkit)

If you have hit weird carrier PDF edge cases (corrupted XRef tables, rotated `MediaBox` values, or custom FNSKU layouts), drop a comment — I'd love to compare notes.
