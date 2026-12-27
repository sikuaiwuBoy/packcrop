import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { encodeCode128, encodeCode39 } from './barcodeGen';

export type ZplDpi = 203 | 300;

export interface ZplTextElement {
  type: 'text';
  x: number;
  y: number;
  text: string;
  height: number;
  width: number;
  orientation: 'N' | 'R' | 'I' | 'B';
  reverse: boolean;
  maxWidth?: number;
  align?: 'L' | 'C' | 'R';
}

export interface ZplBoxElement {
  type: 'box';
  x: number;
  y: number;
  width: number;
  height: number;
  thickness: number;
  color: 'B' | 'W';
}

export interface ZplCircleElement {
  type: 'circle';
  x: number;
  y: number;
  diameter: number;
  thickness: number;
  color: 'B' | 'W';
}

export interface ZplBarcodeElement {
  type: 'barcode';
  symbology: 'code128' | 'code39';
  x: number;
  y: number;
  data: string;
  height: number;
  moduleWidth: number;
  printText: boolean;
  orientation: 'N' | 'R' | 'I' | 'B';
}

export interface ZplGraphicElement {
  type: 'graphic';
  x: number;
  y: number;
  bytesPerRow: number;
  rows: number;
  data: Uint8Array;
}

export type ZplElement =
  | ZplTextElement
  | ZplBoxElement
  | ZplCircleElement
  | ZplBarcodeElement
  | ZplGraphicElement;

export interface ParsedZplLabel {
  widthDots: number;
  heightDots: number;
  elements: ZplElement[];
  warnings: string[];
}

export interface ZplSamplePreset {
  id: string;
  name: string;
  carrier: string;
  widthIn: number;
  heightIn: number;
  dpi: ZplDpi;
  zpl: string;
}

export const SAMPLE_ZPL_PRESETS: ZplSamplePreset[] = [
  {
    id: 'ups-4x6',
    name: 'UPS 4×6 Ground (Sample)',
    carrier: 'UPS',
    widthIn: 4,
    heightIn: 6,
    dpi: 203,
    zpl: `^XA
^PW812
^LL1218
^LH0,0
^FO24,24^A0N,24,24^FDPACKCROP DEMO WAREHOUSE^FS
^FO24,52^A0N,20,20^FD1200 LOGISTICS WAY, STE 400^FS
^FO24,76^A0N,20,20^FDAUSTIN, TX 78701^FS
^FO620,24^A0N,42,42^FD2 LB^FS
^FO620,70^A0N,22,22^FD1 OF 1^FS
^FO16,112^GB780,6,6^FS
^FO24,132^A0N,26,26^FDSHIP TO:^FS
^FO64,164^A0N,34,32^FDJORDAN ALEX RIVERA^FS
^FO64,204^A0N,26,24^FD480 MARKET ST FL 5^FS
^FO64,236^A0N,36,34^FDSAN FRANCISCO CA 94105^FS
^FO64,278^A0N,24,24^FDUNITED STATES^FS
^FO16,320^GB780,10,10^FS
^FO24,352^A0N,68,62^FDUPS GROUND^FS
^FO600,342^GB180,82,82^FS
^FO624,362^FR^A0N,44,44^FDCA 941^FS
^FO16,442^GB780,6,6^FS
^FO24,468^A0N,24,24^FDTRACKING #: 1Z999AA10123456784^FS
^BY3,2,180
^FO76,515^BCN,180,Y,N,N^FD1Z999AA10123456784^FS
^FO16,740^GB780,6,6^FS
^FO24,764^A0N,22,22^FDBILLING: P/P   REF: ORDER-2026-4819^FS
^FO24,800^A0N,20,20^FDWEIGHT: 2.0 LBS   DIMS: 12 x 9 x 6 IN^FS
^BY2,2,110
^FO150,860^B3N,N,110,Y,N^FD4819-CA941^FS
^FO24,1040^GC68,6^FS
^FO42,1060^A0N,28,28^FDOK^FS
^FO120,1055^A0N,20,20^FDRendered 100% locally via PackCrop ZPL Viewer^FS
^FO120,1085^A0N,18,18^FDZero customer address data uploaded to any server.^FS
^XZ`,
  },
  {
    id: 'fba-box-4x6',
    name: 'Amazon FBA 4×6 Box (Sample)',
    carrier: 'Amazon FBA',
    widthIn: 4,
    heightIn: 6,
    dpi: 203,
    zpl: `^XA
^PW812
^LL1218
^FO24,24^A0N,48,46^FDFBA^FS
^FO510,28^A0N,24,24^FDCREATED: 2026-12-27^FS
^FO16,84^GB780,8,8^FS
^FO24,108^A0N,24,24^FDSHIP FROM:^FS
^FO24,138^A0N,22,22^FDPACKCROP SAMPLE SELLER^FS
^FO24,166^A0N,22,22^FD742 EVERGREEN BLVD^FS
^FO24,194^A0N,22,22^FDSEATTLE, WA 98109 US^FS
^FO420,108^A0N,24,24^FDSHIP TO:^FS
^FO420,138^A0N,24,24^FDAMAZON.COM SERVICES LLC^FS
^FO420,168^A0N,22,22^FDONT8 - MORENO VALLEY^FS
^FO420,196^A0N,22,22^FD24300 NANDINA AVE^FS
^FO420,224^A0N,22,22^FDMORENO VALLEY, CA 92551^FS
^FO16,272^GB780,6,6^FS
^FO24,300^A0N,38,36^FDFBA18X7K29M1U000001^FS
^FO24,352^A0N,24,24^FDBOX 1 OF 4  -  SINGLE SKU (24 UNITS)^FS
^BY3,2,210
^FO64,410^BCN,210,N,N,N^FDFBA18X7K29M1U000001^FS
^FO16,660^GB780,8,8^FS
^FO24,690^A0N,26,26^FDSKU: PC-THERMAL-4X6-1000^FS
^FO24,730^A0N,24,24^FDTITLE: 4x6 Direct Thermal Fanfold Labels^FS
^FO24,768^A0N,24,24^FDGROSS WEIGHT: 38.4 LB  (20 x 16 x 12 IN)^FS
^FO24,830^GB764,90,4^FS
^FO50,858^A0N,34,32^FDPLEASE LEAVE THIS LABEL UNCOVERED^FS
^FO24,965^A0N,22,22^FDINTERNAL TEST SAMPLE - DO NOT SHIP^FS
^XZ`,
  },
  {
    id: 'fnsku-2x1',
    name: '2.25×1.25 FNSKU Sticker',
    carrier: 'FNSKU',
    widthIn: 2.25,
    heightIn: 1.25,
    dpi: 203,
    zpl: `^XA
^PW457
^LL254
^FO20,16^A0N,24,24^FDPACKCROP THERMAL ROLL (2-PK)^FS
^BY2,2,115
^FO42,50^BCN,115,Y,N,N^FDX001PC94DEMO^FS
^FO20,210^A0N,22,22^FDNew - Sample FNSKU Sticker^FS
^XZ`,
  },
];

const ZPL_REPEAT_UPPER: Record<string, number> = {};
for (let i = 0; i < 20; i++) {
  ZPL_REPEAT_UPPER[String.fromCharCode(71 + i)] = i + 1; // G=1 .. Z=20
}
const ZPL_REPEAT_LOWER: Record<string, number> = {};
for (let i = 0; i < 20; i++) {
  ZPL_REPEAT_LOWER[String.fromCharCode(103 + i)] = (i + 1) * 20; // g=20 .. z=400
}

/**
 * Decodes ZPL II ^GFA ASCII hex bitmap including run-length compression (G-Z, g-z, ,, !, :).
 */
export function decodeZplGraphicHex(
  rawData: string,
  bytesPerRow: number,
  totalBytes: number
): Uint8Array {
  const out = new Uint8Array(Math.max(0, totalBytes));
  const rowChars = Math.max(1, bytesPerRow) * 2;
  let hexStream = '';
  let repeat = 0;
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
      const col = hexStream.length % rowChars;
      const fill = rowChars - col;
      hexStream += '0'.repeat(fill);
      repeat = 0;
      continue;
    }
    if (ch === '!') {
      const col = hexStream.length % rowChars;
      const fill = rowChars - col;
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

  const byteCount = Math.min(totalBytes, Math.floor(hexStream.length / 2));
  for (let b = 0; b < byteCount; b++) {
    out[b] = parseInt(hexStream.slice(b * 2, b * 2 + 2), 16) || 0;
  }
  return out;
}

function decodeHexEscapes(text: string): string {
  return text.replace(/_([0-9A-Fa-f]{2})/g, (_, hh) =>
    String.fromCharCode(parseInt(hh, 16))
  );
}

function splitZplCommands(block: string): string[] {
  const cmds: string[] = [];
  let i = 0;
  while (i < block.length) {
    const ch = block[i];
    if (ch === '^' || ch === '~') {
      const start = i;
      i++;
      while (i < block.length && block[i] !== '^' && block[i] !== '~') {
        i++;
      }
      cmds.push(block.slice(start, i));
    } else {
      i++;
    }
  }
  return cmds;
}

/**
 * Parses one or more ZPL II labels (^XA ... ^XZ) into structured renderable elements.
 */
export function parseZpl(
  rawZpl: string,
  defaults?: { widthIn?: number; heightIn?: number; dpi?: ZplDpi }
): ParsedZplLabel[] {
  const dpi: ZplDpi = defaults?.dpi ?? 203;
  const defaultW = Math.round((defaults?.widthIn ?? 4) * dpi);
  const defaultH = Math.round((defaults?.heightIn ?? 6) * dpi);

  const normalized = rawZpl.trim();
  if (!normalized) return [];

  const blocks: string[] = [];
  const blockRegex = /\^XA([\s\S]*?)\^XZ/gi;
  let m: RegExpExecArray | null;
  while ((m = blockRegex.exec(normalized)) !== null) {
    blocks.push(m[1]);
  }
  if (blocks.length === 0 && (normalized.includes('^FO') || normalized.includes('^FT') || normalized.includes('^FD'))) {
    blocks.push(normalized);
  }

  return blocks.map((block) => parseSingleBlock(block, defaultW, defaultH));
}

function parseSingleBlock(block: string, defaultW: number, defaultH: number): ParsedZplLabel {
  let widthDots = defaultW;
  let heightDots = defaultH;
  let homeX = 0;
  let homeY = 0;
  let defaultFontH = 26;
  let defaultFontW = 24;
  let byModuleW = 2;
  let byHeight = 100;

  const elements: ZplElement[] = [];
  const warnings: string[] = [];

  // Active field state between ^FO/^FT and ^FS
  let fx = 0;
  let fy = 0;
  let inField = false;
  let fontH = defaultFontH;
  let fontW = defaultFontW;
  let orient: 'N' | 'R' | 'I' | 'B' = 'N';
  let reverse = false;
  let useHex = false;
  let fbMaxW: number | undefined;
  let fbAlign: 'L' | 'C' | 'R' = 'L';
  let pendingBarcode: {
    symbology: 'code128' | 'code39';
    height: number;
    printText: boolean;
    orientation: 'N' | 'R' | 'I' | 'B';
  } | null = null;
  let fieldData: string | null = null;

  const resetField = () => {
    inField = false;
    fontH = defaultFontH;
    fontW = defaultFontW;
    orient = 'N';
    reverse = false;
    useHex = false;
    fbMaxW = undefined;
    fbAlign = 'L';
    pendingBarcode = null;
    fieldData = null;
  };

  const cmds = splitZplCommands(block);

  for (const rawCmd of cmds) {
    if (!rawCmd.startsWith('^')) continue;
    const body = rawCmd.slice(1);
    if (!body) continue;

    // 2-char commands first
    const cmd2 = body.slice(0, 2).toUpperCase();
    const arg2 = body.slice(2);

    if (cmd2 === 'PW') {
      const val = parseInt(arg2.trim(), 10);
      if (val > 0) widthDots = val;
      continue;
    }
    if (cmd2 === 'LL') {
      const val = parseInt(arg2.trim(), 10);
      if (val > 0) heightDots = val;
      continue;
    }
    if (cmd2 === 'LH') {
      const [hx, hy] = arg2.split(',').map((s) => parseInt(s.trim(), 10));
      if (Number.isFinite(hx)) homeX = hx;
      if (Number.isFinite(hy)) homeY = hy;
      continue;
    }
    if (cmd2 === 'CF') {
      const parts = arg2.split(',');
      const ch = parseInt(parts[1] ?? '', 10);
      const cw = parseInt(parts[2] ?? '', 10);
      if (ch > 0) defaultFontH = ch;
      if (cw > 0) defaultFontW = cw;
      else if (ch > 0) defaultFontW = Math.round(ch * 0.9);
      continue;
    }
    if (cmd2 === 'BY') {
      const parts = arg2.split(',');
      const mw = parseFloat(parts[0] ?? '');
      const bh = parseInt(parts[2] ?? '', 10);
      if (mw > 0) byModuleW = mw;
      if (bh > 0) byHeight = bh;
      continue;
    }
    if (cmd2 === 'FO' || cmd2 === 'FT') {
      const parts = arg2.split(',');
      fx = homeX + (parseInt(parts[0] ?? '0', 10) || 0);
      fy = homeY + (parseInt(parts[1] ?? '0', 10) || 0);
      inField = true;
      fontH = defaultFontH;
      fontW = defaultFontW;
      orient = 'N';
      reverse = false;
      useHex = false;
      fbMaxW = undefined;
      fbAlign = 'L';
      pendingBarcode = null;
      fieldData = null;
      continue;
    }
    if (cmd2 === 'FR') {
      reverse = true;
      continue;
    }
    if (cmd2 === 'FH') {
      useHex = true;
      continue;
    }
    if (cmd2 === 'FB') {
      const parts = arg2.split(',');
      const mw = parseInt(parts[0] ?? '', 10);
      if (mw > 0) fbMaxW = mw;
      const al = (parts[3] ?? 'L').trim().toUpperCase();
      if (al === 'C' || al === 'R' || al === 'L') fbAlign = al;
      continue;
    }
    if (cmd2 === 'GB') {
      const parts = arg2.split(',');
      const w = Math.max(1, parseInt(parts[0] ?? '1', 10) || 1);
      const h = Math.max(1, parseInt(parts[1] ?? '1', 10) || 1);
      const t = Math.max(1, parseInt(parts[2] ?? '1', 10) || 1);
      const c = (parts[3] ?? 'B').trim().toUpperCase() === 'W' ? 'W' : 'B';
      elements.push({
        type: 'box',
        x: fx,
        y: fy,
        width: w,
        height: h,
        thickness: t,
        color: c,
      });
      continue;
    }
    if (cmd2 === 'GC') {
      const parts = arg2.split(',');
      const d = Math.max(3, parseInt(parts[0] ?? '20', 10) || 20);
      const t = Math.max(1, parseInt(parts[1] ?? '2', 10) || 2);
      const c = (parts[2] ?? 'B').trim().toUpperCase() === 'W' ? 'W' : 'B';
      elements.push({
        type: 'circle',
        x: fx,
        y: fy,
        diameter: d,
        thickness: t,
        color: c,
      });
      continue;
    }
    if (cmd2 === 'BC') {
      const parts = arg2.split(',');
      const o = (parts[0] ?? 'N').trim().toUpperCase();
      const bh = parseInt(parts[1] ?? '', 10);
      const lineFlag = (parts[2] ?? 'Y').trim().toUpperCase();
      pendingBarcode = {
        symbology: 'code128',
        height: bh > 0 ? bh : byHeight,
        printText: lineFlag !== 'N',
        orientation: o === 'R' || o === 'I' || o === 'B' ? o : 'N',
      };
      continue;
    }
    if (cmd2 === 'B3') {
      const parts = arg2.split(',');
      const o = (parts[0] ?? 'N').trim().toUpperCase();
      const bh = parseInt(parts[2] ?? '', 10);
      const lineFlag = (parts[3] ?? 'Y').trim().toUpperCase();
      pendingBarcode = {
        symbology: 'code39',
        height: bh > 0 ? bh : byHeight,
        printText: lineFlag !== 'N',
        orientation: o === 'R' || o === 'I' || o === 'B' ? o : 'N',
      };
      continue;
    }
    if (cmd2 === 'GF') {
      const parts = arg2.split(',');
      const fmt = (parts[0] ?? 'A').trim().toUpperCase();
      const totalBytes = parseInt(parts[2] ?? '0', 10) || 0;
      const bytesPerRow = parseInt(parts[3] ?? '0', 10) || 0;
      const payload = parts.slice(4).join(',').trim();
      if (payload.startsWith(':Z64:') || payload.startsWith(':B64:')) {
        warnings.push('Skipped a Z64/B64 compressed ^GF bitmap graphic (use ASCII hex ^GFA for inline graphic preview).');
      } else if (fmt === 'A' && totalBytes > 0 && bytesPerRow > 0) {
        const data = decodeZplGraphicHex(payload, bytesPerRow, totalBytes);
        const rows = Math.ceil(totalBytes / bytesPerRow);
        elements.push({
          type: 'graphic',
          x: fx,
          y: fy,
          bytesPerRow,
          rows,
          data,
        });
      }
      continue;
    }
    if (cmd2 === 'FD') {
      fieldData = arg2;
      continue;
    }
    if (cmd2 === 'FS') {
      if (inField && fieldData !== null) {
        const cleaned = (useHex ? decodeHexEscapes(fieldData) : fieldData)
          .replace(/^>[:;8]/, '')
          .replace(/[\r\n]+/g, ' ')
          .trim();
        if (cleaned) {
          if (pendingBarcode) {
            elements.push({
              type: 'barcode',
              symbology: pendingBarcode.symbology,
              x: fx,
              y: fy,
              data: cleaned,
              height: pendingBarcode.height,
              moduleWidth: byModuleW,
              printText: pendingBarcode.printText,
              orientation: pendingBarcode.orientation,
            });
          } else {
            elements.push({
              type: 'text',
              x: fx,
              y: fy,
              text: cleaned,
              height: fontH,
              width: fontW,
              orientation: orient,
              reverse,
              maxWidth: fbMaxW,
              align: fbAlign,
            });
          }
        }
      }
      resetField();
      continue;
    }

    // 1-char font command: ^A0N,30,30 or ^AN,30,30
    if (body[0].toUpperCase() === 'A') {
      const rest = body.slice(1);
      const fontMatch = rest.match(/^[0-9A-Z]?([NRIB])?(?:,(\d*))?(?:,(\d*))?/i);
      if (fontMatch) {
        const o = (fontMatch[1] ?? 'N').toUpperCase();
        if (o === 'N' || o === 'R' || o === 'I' || o === 'B') orient = o;
        const fh = parseInt(fontMatch[2] ?? '', 10);
        const fw = parseInt(fontMatch[3] ?? '', 10);
        if (fh > 0) fontH = fh;
        if (fw > 0) fontW = fw;
        else if (fh > 0) fontW = Math.round(fh * 0.9);
      }
      continue;
    }
  }

  return { widthDots, heightDots, elements, warnings };
}

function safeEncodeForZpl(symbology: 'code128' | 'code39', data: string): string | null {
  try {
    return symbology === 'code39' ? encodeCode39(data).modules : encodeCode128(data).modules;
  } catch {
    return null;
  }
}

/**
 * Renders a parsed ZPL label onto an HTML5 Canvas element for instant offline preview & PNG export.
 */
export function renderZplLabelToCanvas(
  label: ParsedZplLabel,
  canvas: HTMLCanvasElement,
  scale = 1
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = Math.max(1, Math.round(label.widthDots * scale));
  canvas.height = Math.max(1, Math.round(label.heightDots * scale));
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Pure white thermal label stock
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, label.widthDots, label.heightDots);

  for (const el of label.elements) {
    if (el.type === 'box') {
      const color = el.color === 'W' ? '#ffffff' : '#000000';
      if (el.thickness >= Math.min(el.width, el.height) / 2) {
        ctx.fillStyle = color;
        ctx.fillRect(el.x, el.y, el.width, el.height);
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = el.thickness;
        const inset = el.thickness / 2;
        ctx.strokeRect(
          el.x + inset,
          el.y + inset,
          Math.max(0, el.width - el.thickness),
          Math.max(0, el.height - el.thickness)
        );
      }
    } else if (el.type === 'circle') {
      ctx.strokeStyle = el.color === 'W' ? '#ffffff' : '#000000';
      ctx.lineWidth = el.thickness;
      const r = Math.max(1, el.diameter / 2 - el.thickness / 2);
      ctx.beginPath();
      ctx.arc(el.x + el.diameter / 2, el.y + el.diameter / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (el.type === 'graphic') {
      ctx.fillStyle = '#000000';
      for (let row = 0; row < el.rows; row++) {
        const base = row * el.bytesPerRow;
        for (let b = 0; b < el.bytesPerRow; b++) {
          const byte = el.data[base + b];
          if (!byte) continue;
          for (let bit = 0; bit < 8; bit++) {
            if (byte & (1 << (7 - bit))) {
              ctx.fillRect(el.x + b * 8 + bit, el.y + row, 1, 1);
            }
          }
        }
      }
    } else if (el.type === 'barcode') {
      const mods = safeEncodeForZpl(el.symbology, el.data);
      if (!mods) continue;
      ctx.fillStyle = '#000000';
      let runStart = -1;
      for (let i = 0; i <= mods.length; i++) {
        const isBar = i < mods.length && mods[i] === '1';
        if (isBar && runStart === -1) runStart = i;
        else if (!isBar && runStart !== -1) {
          ctx.fillRect(
            el.x + runStart * el.moduleWidth,
            el.y,
            (i - runStart) * el.moduleWidth,
            el.height
          );
          runStart = -1;
        }
      }
      if (el.printText) {
        const fontSize = Math.max(16, Math.round(el.moduleWidth * 9.5));
        ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(
          el.data,
          el.x + (mods.length * el.moduleWidth) / 2,
          el.y + el.height + 6
        );
      }
    } else if (el.type === 'text') {
      ctx.fillStyle = el.reverse ? '#ffffff' : '#000000';
      ctx.font = `700 ${Math.max(10, el.height)}px Helvetica, Arial, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.textAlign = el.align === 'C' ? 'center' : el.align === 'R' ? 'right' : 'left';
      const drawX =
        el.align === 'C' && el.maxWidth
          ? el.x + el.maxWidth / 2
          : el.align === 'R' && el.maxWidth
            ? el.x + el.maxWidth
            : el.x;
      ctx.fillText(el.text, drawX, el.y);
    }
  }
}

/**
 * Exports one or more parsed ZPL labels as an exact-scale multi-page vector PDF via pdf-lib.
 */
export async function zplLabelsToPdf(
  labels: ParsedZplLabel[],
  options: { dpi: ZplDpi; widthIn?: number; heightIn?: number }
): Promise<Uint8Array> {
  if (labels.length === 0) {
    throw new Error('No ZPL labels found to export.');
  }

  const doc = await PDFDocument.create();
  doc.setTitle('PackCrop ZPL to Vector PDF');
  doc.setProducer('PackCrop (100% Local ZPL Engine)');
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await doc.embedFont(StandardFonts.CourierBold);

  for (const label of labels) {
    const srcW = Math.max(1, label.widthDots);
    const srcH = Math.max(1, label.heightDots);
    const pageW = options.widthIn ? options.widthIn * 72 : (srcW / options.dpi) * 72;
    const pageH = options.heightIn ? options.heightIn * 72 : (srcH / options.dpi) * 72;

    const sx = pageW / srcW;
    const sy = pageH / srcH;
    const s = Math.min(sx, sy);
    const ox = (pageW - srcW * s) / 2;
    const oy = (pageH - srcH * s) / 2;

    const page = doc.addPage([pageW, pageH]);
    const px = (x: number) => ox + x * s;
    const py = (yTop: number) => oy + (srcH - yTop) * s;

    for (const el of label.elements) {
      if (el.type === 'box') {
        const col = el.color === 'W' ? rgb(1, 1, 1) : rgb(0, 0, 0);
        const w = el.width * s;
        const h = el.height * s;
        const t = el.thickness * s;
        if (el.thickness >= Math.min(el.width, el.height) / 2) {
          page.drawRectangle({
            x: px(el.x),
            y: py(el.y + el.height),
            width: w,
            height: h,
            color: col,
          });
        } else {
          page.drawRectangle({
            x: px(el.x) + t / 2,
            y: py(el.y + el.height) + t / 2,
            width: Math.max(0, w - t),
            height: Math.max(0, h - t),
            borderColor: col,
            borderWidth: t,
          });
        }
      } else if (el.type === 'circle') {
        const col = el.color === 'W' ? rgb(1, 1, 1) : rgb(0, 0, 0);
        const r = Math.max(0.5, (el.diameter / 2 - el.thickness / 2) * s);
        page.drawCircle({
          x: px(el.x + el.diameter / 2),
          y: py(el.y + el.diameter / 2),
          size: r,
          borderColor: col,
          borderWidth: Math.max(0.4, el.thickness * s),
        });
      } else if (el.type === 'graphic') {
        // Draw contiguous horizontal black pixel runs for crisp compact PDF vectors
        for (let row = 0; row < el.rows; row++) {
          const base = row * el.bytesPerRow;
          let runStart = -1;
          const totalCols = el.bytesPerRow * 8;
          for (let col = 0; col <= totalCols; col++) {
            let black = false;
            if (col < totalCols) {
              const byte = el.data[base + Math.floor(col / 8)];
              black = Boolean(byte & (1 << (7 - (col % 8))));
            }
            if (black && runStart === -1) runStart = col;
            else if (!black && runStart !== -1) {
              page.drawRectangle({
                x: px(el.x + runStart),
                y: py(el.y + row + 1),
                width: (col - runStart) * s,
                height: Math.max(0.3, s),
                color: rgb(0, 0, 0),
              });
              runStart = -1;
            }
          }
        }
      } else if (el.type === 'barcode') {
        const mods = safeEncodeForZpl(el.symbology, el.data);
        if (!mods) continue;
        let runStart = -1;
        for (let i = 0; i <= mods.length; i++) {
          const isBar = i < mods.length && mods[i] === '1';
          if (isBar && runStart === -1) runStart = i;
          else if (!isBar && runStart !== -1) {
            page.drawRectangle({
              x: px(el.x + runStart * el.moduleWidth),
              y: py(el.y + el.height),
              width: (i - runStart) * el.moduleWidth * s,
              height: el.height * s,
              color: rgb(0, 0, 0),
            });
            runStart = -1;
          }
        }
        if (el.printText) {
          const fs = Math.max(5.5, el.moduleWidth * 9 * s);
          const tw = fontMono.widthOfTextAtSize(el.data, fs);
          const cx = px(el.x + (mods.length * el.moduleWidth) / 2);
          page.drawText(el.data, {
            x: cx - tw / 2,
            y: py(el.y + el.height + 6) - fs,
            size: fs,
            font: fontMono,
            color: rgb(0, 0, 0),
          });
        }
      } else if (el.type === 'text') {
        const fs = Math.max(4, el.height * s * 0.88);
        const tw = fontBold.widthOfTextAtSize(el.text, fs);
        let drawX = px(el.x);
        if (el.align === 'C' && el.maxWidth) {
          drawX = px(el.x + el.maxWidth / 2) - tw / 2;
        } else if (el.align === 'R' && el.maxWidth) {
          drawX = px(el.x + el.maxWidth) - tw;
        }
        page.drawText(el.text, {
          x: drawX,
          y: py(el.y) - fs,
          size: fs,
          font: fontBold,
          color: el.reverse ? rgb(1, 1, 1) : rgb(0, 0, 0),
        });
      }
    }
  }

  return doc.save({ useObjectStreams: true });
}
