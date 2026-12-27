---
title: "Decoding ZPL II ^GFA Bitmaps and Exporting AutoCAD R12 DXF Packaging Dielines — 100% in the Browser"
published: false
tags: typescript, webdev, opensource, barcode
canonical_url: https://packcrop.com/guides/zpl-printing-and-conversion-guide
---

Most warehouse and packaging web tools quietly depend on a remote server for two deceptively simple tasks:

1. **Previewing raw ZPL II (`.zpl`) thermal label files** (usually by POSTing buyer names and home addresses to a third-party REST API like Labelary);
2. **Exporting 1:1 millimeter AutoCAD DXF packaging dielines** (usually gated behind `$29+/month` cloud mockup platforms).

Both tasks are completely deterministic byte-and-geometry math. In **PackCrop**, we implemented both in pure TypeScript so zero customer data ever leaves the browser.

Here are the two core algorithms — exact code excerpts you can adapt into any browser or Node tool.

---

## 1. Decoding ZPL II `^GFA` Run-Length Graphics in Pure TypeScript

Carrier APIs (UPS, FedEx, USPS, ShipStation) embed carrier logos, maxi-codes, and pre-rendered label regions inside ZPL II using `^GFA` ASCII hex compression. Instead of shipping a native binary or calling an external server, you can decode the entire run-length stream in ~50 lines of TypeScript:

- Uppercase `G`–`Y` multiply by `1..19`
- Lowercase `g`–`z` multiply by `20..400`
- `,` fills the remainder of the current row with `0` (white)
- `!` fills the remainder of the current row with `F` (black)
- `:` copies the exact row directly above

```ts
let src = rawData.replace(/\s+/g, '');

for (let i = 0; i < src.length; i++) {
  const ch = src[i];
  if (ch in ZPL_REPEAT_UPPER) {
    repeat += ZPL_REPEAT_UPPER[ch];
    continue;
  }
  if (ch in ZPL_REPEAT_LOWER) {
    repeat += ZPL_REPEAT_LOWER[ch];
    continue;
  }
  if (ch === ',') {
    const fill = rowChars - (hexStream.length % rowChars);
    hexStream += '0'.repeat(fill);
    repeat = 0;
    continue;
  }
  if (ch === '!') {
    const fill = rowChars - (hexStream.length % rowChars);
    hexStream += 'F'.repeat(fill);
    repeat = 0;
    continue;
  }
  if (ch === ':') {
    if (hexStream.length >= rowChars) {
      const col = hexStream.length % rowChars;
      const start = hexStream.length - col - rowChars;
      if (start >= 0) {
        hexStream += hexStream.slice(start + col, start + rowChars);
      }
    } else {
      hexStream += '0'.repeat(rowChars - (hexStream.length % rowChars));
    }
    repeat = 0;
    continue;
  }
  if (/^[0-9a-fA-F]$/.test(ch)) {
    const count = repeat > 0 ? repeat : 1;
    hexStream += ch.toUpperCase().repeat(count);
    repeat = 0;
  }
}
```

We pair that decoder with block splitting on `/\^XA([\s\S]*?)\^XZ/gi`, `^PW` / `^LL` label sizing, `^FO` / `^FT` positioning, `^FR` reverse-video inversion, `^GB` / `^GC` shapes, and native ISO/IEC 15417 Code 128B (`^BC`) + Code 39 (`^B3`) encoders to render multi-page vector `4×6"` PDFs straight via `pdf-lib`.

---

## 2. Writing 1:1 mm AutoCAD R12 (`AC1009`) DXF Dielines Without a CAD SDK

Packaging die-cutters, laser cutters, and Adobe Illustrator all read **AutoCAD R12 ASCII DXF (`AC1009`)** cleanly — no binary bloat, no proprietary licensing, and rock-solid layer separation (`CUT`, `CREASE`, `BLEED`, `LABELS`):

```ts
const lines = [
  '0', 'SECTION', '2', 'HEADER',
  '9', '$ACADVER', '1', 'AC1009',
  '9', '$INSUNITS', '70', '4', // millimeters
  '0', 'ENDSEC',
  '0', 'SECTION', '2', 'TABLES',
  '0', 'TABLE', '2', 'LAYER', '70', '4',
  '0', 'LAYER', '2', 'CUT', '70', '0', '62', '1', '6', 'CONTINUOUS',
  '0', 'LAYER', '2', 'CREASE', '70', '0', '62', '5', '6', 'DASHED',
  '0', 'LAYER', '2', 'BLEED', '70', '0', '62', '3', '6', 'DASHED',
  '0', 'LAYER', '2', 'LABELS', '70', '0', '62', '8', '6', 'CONTINUOUS',
  '0', 'ENDTAB', '0', 'ENDSEC',
  '0', 'SECTION', '2', 'ENTITIES',
];

for (const s of geom.segments) {
  // Flip Y axis because DXF uses bottom-left origin while SVG/screen uses top-left
  const y1 = r2(geom.sheetHeightMm - s.y1);
  const y2 = r2(geom.sheetHeightMm - s.y2);
  lines.push(
    '0', 'LINE',
    '8', s.kind === 'cut' ? 'CUT' : s.kind === 'crease' ? 'CREASE' : 'BLEED',
    '10', String(s.x1), '20', String(y1), '30', '0.0',
    '11', String(s.x2), '21', String(y2), '31', '0.0'
  );
}

lines.push('0', 'ENDSEC', '0', 'EOF', '');
```

Flipping the Y axis (`geom.sheetHeightMm - s.y`) is the one coordinate detail that keeps your dielines upright when opened inside AutoCAD, LightBurn, or a packaging plotter RIP.

---

## Try Them Offline

- Local ZPL II Viewer & 4×6 Vector PDF Converter: [packcrop.com/zpl-viewer](https://packcrop.com/zpl-viewer/)
- Parametric 3D Box Dieline Studio (SVG / PDF / DXF): [packcrop.com/box-dieline](https://packcrop.com/box-dieline/)
- Zero-dependency MIT Node CLI helpers (`parse-zpl-summary.mjs` & `generate-code128-svg.mjs`): [thermal-label-toolkit on GitHub](https://github.com/sikuaiwuBoy/thermal-label-toolkit)

If you're working on ZPL edge cases (`^BQ` QR codes, custom TrueType fonts, or 600 DPI industrial stock), let me know in the comments.
