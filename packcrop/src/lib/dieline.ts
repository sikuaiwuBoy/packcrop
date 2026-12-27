import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export type BoxStyleId = 'tuck-end-box' | 'rsc-shipping-box' | 'mailer-box' | 'rigid-lid-box';

export interface DielineInput {
  style: BoxStyleId;
  /** Internal length in millimeters */
  lengthMm: number;
  /** Internal width (depth) in millimeters */
  widthMm: number;
  /** Internal height in millimeters */
  heightMm: number;
  /** Cardboard / paperboard wall thickness in millimeters */
  thicknessMm: number;
  /** Optional glue flap width in mm */
  glueFlapMm?: number;
  /** Optional bleed margin in mm (adds outer green bleed boundary when > 0) */
  bleedMm?: number;
}

export interface DielineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'cut' | 'crease' | 'bleed';
}

export interface DielinePanel {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DielineGeometry {
  style: BoxStyleId;
  sheetWidthMm: number;
  sheetHeightMm: number;
  boundingWidthMm: number;
  boundingHeightMm: number;
  panels: DielinePanel[];
  segments: DielineSegment[];
  notes: string[];
}

export const MM_TO_PT = 72 / 25.4;

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clampInput(input: DielineInput) {
  const L = Math.max(20, Math.min(800, Number.isFinite(input.lengthMm) ? input.lengthMm : 120));
  const W = Math.max(20, Math.min(600, Number.isFinite(input.widthMm) ? input.widthMm : 80));
  const H = Math.max(15, Math.min(600, Number.isFinite(input.heightMm) ? input.heightMm : 60));
  const t = Math.max(0.2, Math.min(10, Number.isFinite(input.thicknessMm) ? input.thicknessMm : 1.5));
  const glue = Math.max(
    10,
    Math.min(45, Number.isFinite(input.glueFlapMm ?? 0) && (input.glueFlapMm ?? 0) > 0 ? input.glueFlapMm! : Math.max(12, Math.min(30, W * 0.25)))
  );
  const bleed = Math.max(0, Math.min(12, Number.isFinite(input.bleedMm ?? 0) ? (input.bleedMm ?? 0) : 3));
  return { L, W, H, t, glue, bleed };
}

class DielineBuilder {
  segments: DielineSegment[] = [];
  panels: DielinePanel[] = [];

  line(x1: number, y1: number, x2: number, y2: number, kind: 'cut' | 'crease' | 'bleed') {
    this.segments.push({ x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), kind });
  }

  rect(x: number, y: number, w: number, h: number, kind: 'cut' | 'crease' | 'bleed') {
    this.line(x, y, x + w, y, kind);
    this.line(x + w, y, x + w, y + h, kind);
    this.line(x + w, y + h, x, y + h, kind);
    this.line(x, y + h, x, y, kind);
  }

  panel(label: string, x: number, y: number, w: number, h: number) {
    this.panels.push({ label, x: r2(x), y: r2(y), w: r2(w), h: r2(h) });
  }
}

function buildTuckEndBox(L: number, W: number, H: number, t: number, glue: number): {
  b: DielineBuilder;
  notes: string[];
} {
  const b = new DielineBuilder();
  const tuckLip = r2(Math.max(12, Math.min(24, W * 0.32)));
  const dustH = r2(Math.min(H * 0.48, W * 0.72));
  const topY = W + tuckLip;

  // Horizontal panel starts: glue | front(L) | right(W) | back(L) | left(W)
  const x0 = 0;
  const x1 = glue;
  const x2 = x1 + L;
  const x3 = x2 + W;
  const x4 = x3 + L;
  const x5 = x4 + W;

  const yTop = topY;
  const yMidTop = yTop;
  const yMidBot = yTop + H;
  const yBotEnd = yMidBot + W + tuckLip;

  // Body vertical creases
  b.line(x1, yMidTop, x1, yMidBot, 'crease');
  b.line(x2, yMidTop, x2, yMidBot, 'crease');
  b.line(x3, yMidTop, x3, yMidBot, 'crease');
  b.line(x4, yMidTop, x4, yMidBot, 'crease');

  // Glue flap (left side, chamfered 10%)
  const gChamf = Math.min(6, H * 0.12);
  b.line(x1, yMidTop, x0, yMidTop + gChamf, 'cut');
  b.line(x0, yMidTop + gChamf, x0, yMidBot - gChamf, 'cut');
  b.line(x0, yMidBot - gChamf, x1, yMidBot, 'cut');
  b.panel('GLUE', x0, yMidTop, glue, H);

  // Main walls
  b.panel('FRONT', x1, yMidTop, L, H);
  b.panel('SIDE', x2, yMidTop, W, H);
  b.panel('BACK', x3, yMidTop, L, H);
  b.panel('SIDE', x4, yMidTop, W, H);
  b.line(x5, yMidTop, x5, yMidBot, 'cut');

  // Top horizontal creases across panels
  b.line(x1, yMidTop, x2, yMidTop, 'crease');
  b.line(x2, yMidTop, x3, yMidTop, 'crease');
  b.line(x3, yMidTop, x4, yMidTop, 'crease');
  b.line(x4, yMidTop, x5, yMidTop, 'crease');

  // Top tuck lid (attached to BACK panel x3..x4 for straight tuck end)
  const lidTopY = yMidTop - W;
  const lipTopY = lidTopY - tuckLip;
  b.line(x3, yMidTop, x3, lidTopY, 'cut');
  b.line(x4, yMidTop, x4, lidTopY, 'cut');
  b.line(x3, lidTopY, x4, lidTopY, 'crease');
  const tuckInset = Math.min(8, L * 0.08);
  b.line(x3, lidTopY, x3 + tuckInset, lipTopY, 'cut');
  b.line(x3 + tuckInset, lipTopY, x4 - tuckInset, lipTopY, 'cut');
  b.line(x4 - tuckInset, lipTopY, x4, lidTopY, 'cut');
  b.panel('TOP LID', x3, lidTopY, L, W);

  // Top front cut edge (no flap on FRONT top)
  b.line(x1, yMidTop, x2, yMidTop, 'cut');

  // Top dust flaps (SIDE panels x2..x3 and x4..x5)
  const dustInset = Math.min(5, dustH * 0.25);
  for (const [sx, ex] of [
    [x2, x3],
    [x4, x5],
  ]) {
    const dy = yMidTop - dustH;
    b.line(sx, yMidTop, sx + dustInset, dy, 'cut');
    b.line(sx + dustInset, dy, ex - dustInset, dy, 'cut');
    b.line(ex - dustInset, dy, ex, yMidTop, 'cut');
  }

  // Bottom horizontal creases
  b.line(x1, yMidBot, x2, yMidBot, 'crease');
  b.line(x2, yMidBot, x3, yMidBot, 'crease');
  b.line(x3, yMidBot, x4, yMidBot, 'crease');
  b.line(x4, yMidBot, x5, yMidBot, 'crease');

  // Bottom tuck lid (attached to FRONT panel x1..x2 for straight tuck end)
  const lidBotY = yMidBot + W;
  b.line(x1, yMidBot, x1, lidBotY, 'cut');
  b.line(x2, yMidBot, x2, lidBotY, 'cut');
  b.line(x1, lidBotY, x2, lidBotY, 'crease');
  b.line(x1, lidBotY, x1 + tuckInset, yBotEnd, 'cut');
  b.line(x1 + tuckInset, yBotEnd, x2 - tuckInset, yBotEnd, 'cut');
  b.line(x2 - tuckInset, yBotEnd, x2, lidBotY, 'cut');
  b.panel('BOTTOM', x1, yMidBot, L, W);

  // Bottom back cut edge
  b.line(x3, yMidBot, x4, yMidBot, 'cut');

  // Bottom dust flaps
  for (const [sx, ex] of [
    [x2, x3],
    [x4, x5],
  ]) {
    const dy = yMidBot + dustH;
    b.line(sx, yMidBot, sx + dustInset, dy, 'cut');
    b.line(sx + dustInset, dy, ex - dustInset, dy, 'cut');
    b.line(ex - dustInset, dy, ex, yMidBot, 'cut');
  }

  return {
    b,
    notes: [
      `Straight Tuck End (STE) folding carton • Internal ${r2(L)}×${r2(W)}×${r2(H)} mm`,
      `Recommended board caliper: ${r2(t)} mm (${r2(t * 39.37)} pt) • Tuck lip: ${tuckLip} mm`,
    ],
  };
}

function buildRscShippingBox(L: number, W: number, H: number, t: number, glue: number): {
  b: DielineBuilder;
  notes: string[];
} {
  const b = new DielineBuilder();
  // FEFCO 0201: flaps = W / 2 + slight slot gap
  const flapH = r2(W / 2);
  const slotGap = r2(Math.min(4, Math.max(2, t * 0.9)));

  const x0 = 0;
  const x1 = glue;
  const x2 = x1 + L;
  const x3 = x2 + W;
  const x4 = x3 + L;
  const x5 = x4 + W;

  const yTop = 0;
  const yWallTop = flapH;
  const yWallBot = yWallTop + H;
  const yBot = yWallBot + flapH;

  // Glue flap
  const gChamf = Math.min(8, H * 0.12);
  b.line(x1, yWallTop, x0, yWallTop + gChamf, 'cut');
  b.line(x0, yWallTop + gChamf, x0, yWallBot - gChamf, 'cut');
  b.line(x0, yWallBot - gChamf, x1, yWallBot, 'cut');
  b.panel('GLUE', x0, yWallTop, glue, H);

  // Outer perimeter & vertical creases
  b.line(x1, yWallTop, x1, yWallBot, 'crease');
  b.line(x2, yWallTop, x2, yWallBot, 'crease');
  b.line(x3, yWallTop, x3, yWallBot, 'crease');
  b.line(x4, yWallTop, x4, yWallBot, 'crease');
  b.line(x5, yWallTop, x5, yWallBot, 'cut');

  // Panel labels
  b.panel('LENGTH (L)', x1, yWallTop, L, H);
  b.panel('WIDTH (W)', x2, yWallTop, W, H);
  b.panel('LENGTH (L)', x3, yWallTop, L, H);
  b.panel('WIDTH (W)', x4, yWallTop, W, H);

  // Slotted flaps top & bottom
  const cols: Array<[number, number]> = [
    [x1, x2],
    [x2, x3],
    [x3, x4],
    [x4, x5],
  ];

  cols.forEach(([sx, ex], idx) => {
    const gapL = idx === 0 ? 0 : slotGap / 2;
    const gapR = idx === cols.length - 1 ? 0 : slotGap / 2;
    const fs = sx + gapL;
    const fe = ex - gapR;

    // Top flap
    b.line(fs, yWallTop, fe, yWallTop, 'crease');
    b.line(fs, yWallTop, fs, yTop, 'cut');
    b.line(fs, yTop, fe, yTop, 'cut');
    b.line(fe, yTop, fe, yWallTop, 'cut');

    // Bottom flap
    b.line(fs, yWallBot, fe, yWallBot, 'crease');
    b.line(fs, yWallBot, fs, yBot, 'cut');
    b.line(fs, yBot, fe, yBot, 'cut');
    b.line(fe, yBot, fe, yWallBot, 'cut');
  });

  return {
    b,
    notes: [
      `FEFCO 0201 Regular Slotted Container (RSC) • Internal ${r2(L)}×${r2(W)}×${r2(H)} mm`,
      `Flap height: ${flapH} mm (W/2) • Slot gap: ${slotGap} mm • Board: ${r2(t)} mm flute`,
    ],
  };
}

function buildMailerBox(L: number, W: number, H: number, t: number): {
  b: DielineBuilder;
  notes: string[];
} {
  const b = new DielineBuilder();
  // FEFCO 0427 roll-end tuck-top e-commerce mailer
  const rollTab = r2(Math.min(H * 0.72, 28));
  const dustEar = r2(Math.min(H * 0.85, 36));
  const leftMargin = H * 2;
  const rightMargin = H * 2;

  const bx1 = leftMargin;
  const bx2 = bx1 + L;

  // Vertical stack: front lock tuck (rollTab) | lid (W) | back wall (H) | base (W) | front wall (H) | inner rollover (H)
  const y0 = 0;
  const y1 = rollTab;
  const y2 = y1 + W;
  const y3 = y2 + H;
  const y4 = y3 + W;
  const y5 = y4 + H;
  const y6 = y5 + H;

  // Front tuck flap attached to top of LID
  const tuckInset = Math.min(8, L * 0.06);
  b.line(bx1, y1, bx1 + tuckInset, y0, 'cut');
  b.line(bx1 + tuckInset, y0, bx2 - tuckInset, y0, 'cut');
  b.line(bx2 - tuckInset, y0, bx2, y1, 'cut');
  b.line(bx1, y1, bx2, y1, 'crease');

  // LID (W high) + side lid tuck ears
  b.line(bx1, y2, bx2, y2, 'crease');
  b.panel('LID', bx1, y1, L, W);
  for (const dir of [-1, 1]) {
    const edgeX = dir === -1 ? bx1 : bx2;
    const earW = Math.min(H * 0.88, W * 0.45);
    const outX = edgeX + dir * earW;
    b.line(edgeX, y1, edgeX, y2, 'crease');
    b.line(edgeX, y1, outX, y1 + 8, 'cut');
    b.line(outX, y1 + 8, outX, y2 - 8, 'cut');
    b.line(outX, y2 - 8, edgeX, y2, 'cut');
  }

  // BACK WALL (H high) + side dust flaps
  b.line(bx1, y3, bx2, y3, 'crease');
  b.panel('BACK WALL', bx1, y2, L, H);
  for (const dir of [-1, 1]) {
    const edgeX = dir === -1 ? bx1 : bx2;
    const outX = edgeX + dir * dustEar;
    b.line(edgeX, y2, edgeX, y3, 'crease');
    b.line(edgeX, y2, outX, y2 + 4, 'cut');
    b.line(outX, y2 + 4, outX, y3 - 4, 'cut');
    b.line(outX, y3 - 4, edgeX, y3, 'cut');
  }

  // BASE (W high) + double rollover side walls (H + H)
  b.line(bx1, y4, bx2, y4, 'crease');
  b.panel('BASE', bx1, y3, L, W);
  for (const dir of [-1, 1]) {
    const edgeX = dir === -1 ? bx1 : bx2;
    const midX = edgeX + dir * H;
    const endX = edgeX + dir * (H * 2);
    b.line(edgeX, y3, edgeX, y4, 'crease');
    b.line(midX, y3, midX, y4, 'crease');
    b.line(edgeX, y3, endX, y3, 'cut');
    b.line(endX, y3, endX, y4, 'cut');
    b.line(endX, y4, edgeX, y4, 'cut');
    b.panel('SIDE', Math.min(edgeX, midX), y3, H, W);
  }

  // FRONT WALL (H high) + side dust flaps
  b.line(bx1, y5, bx2, y5, 'crease');
  b.panel('FRONT', bx1, y4, L, H);
  for (const dir of [-1, 1]) {
    const edgeX = dir === -1 ? bx1 : bx2;
    const outX = edgeX + dir * dustEar;
    b.line(edgeX, y4, edgeX, y5, 'crease');
    b.line(edgeX, y4, outX, y4 + 4, 'cut');
    b.line(outX, y4 + 4, outX, y5 - 4, 'cut');
    b.line(outX, y5 - 4, edgeX, y5, 'cut');
  }

  // Inner rollover front locking lip
  b.line(bx1, y5, bx1, y6, 'cut');
  b.line(bx2, y5, bx2, y6, 'cut');
  b.line(bx1, y6, bx2, y6, 'cut');
  b.panel('LOCK LIP', bx1, y5, L, H);

  // Use unused variable guard cleanly
  void leftMargin;
  void rightMargin;

  return {
    b,
    notes: [
      `FEFCO 0427 Roll-End Tuck-Top Mailer • Internal ${r2(L)}×${r2(W)}×${r2(H)} mm`,
      `Ideal for E-Flute (${r2(t)} mm) subscription boxes & brand mailers — no tape required.`,
    ],
  };
}

function buildRigidLidBox(L: number, W: number, H: number, t: number): {
  b: DielineBuilder;
  notes: string[];
} {
  const b = new DielineBuilder();
  const clearance = r2(t * 2 + 1.5);
  const lidL = r2(L + clearance);
  const lidW = r2(W + clearance);
  const lidH = r2(Math.max(18, H * 0.52));

  const drawTray = (ox: number, oy: number, tL: number, tW: number, tH: number, label: string) => {
    const cx1 = ox + tH;
    const cx2 = cx1 + tL;
    const cy1 = oy + tH;
    const cy2 = cy1 + tW;

    // Base creases
    b.rect(cx1, cy1, tL, tW, 'crease');
    b.panel(label, cx1, cy1, tL, tW);

    // 4 walls (cut outer, glue corner ears inside corner cuts)
    b.line(cx1, oy, cx2, oy, 'cut');
    b.line(cx1, oy, cx1, cy1, 'cut');
    b.line(cx2, oy, cx2, cy1, 'cut');

    b.line(cx1, cy2 + tH, cx2, cy2 + tH, 'cut');
    b.line(cx1, cy2, cx1, cy2 + tH, 'cut');
    b.line(cx2, cy2, cx2, cy2 + tH, 'cut');

    b.line(ox, cy1, ox, cy2, 'cut');
    b.line(ox, cy1, cx1, cy1, 'cut');
    b.line(ox, cy2, cx1, cy2, 'cut');

    b.line(cx2 + tH, cy1, cx2 + tH, cy2, 'cut');
    b.line(cx2, cy1, cx2 + tH, cy1, 'cut');
    b.line(cx2, cy2, cx2 + tH, cy2, 'cut');
  };

  drawTray(0, 0, L, W, H, 'BASE TRAY');
  const baseTotalW = L + H * 2;
  const gap = 24;
  drawTray(baseTotalW + gap, Math.max(0, (H - lidH) + (W - lidW) / 2), lidL, lidW, lidH, 'TELESCOPE LID');

  return {
    b,
    notes: [
      `Two-Piece Telescope Box • Base ${r2(L)}×${r2(W)}×${r2(H)} mm | Lid ${lidL}×${lidW}×${lidH} mm`,
      `Auto-calculated lid clearance: +${clearance} mm (for ${r2(t)} mm rigid/chipboard wall).`,
    ],
  };
}

/**
 * Generates an exact millimeter-scale parametric dieline with cut, crease, and optional bleed layers.
 */
export function generateDieline(input: DielineInput): DielineGeometry {
  const { L, W, H, t, glue, bleed } = clampInput(input);

  let built: { b: DielineBuilder; notes: string[] };
  switch (input.style) {
    case 'rsc-shipping-box':
      built = buildRscShippingBox(L, W, H, t, glue);
      break;
    case 'mailer-box':
      built = buildMailerBox(L, W, H, t);
      break;
    case 'rigid-lid-box':
      built = buildRigidLidBox(L, W, H, t);
      break;
    case 'tuck-end-box':
    default:
      built = buildTuckEndBox(L, W, H, t, glue);
      break;
  }

  const { b, notes } = built;

  // Normalize geometry into positive coordinate space with generous margin + bleed allowance
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const s of b.segments) {
    minX = Math.min(minX, s.x1, s.x2);
    minY = Math.min(minY, s.y1, s.y2);
    maxX = Math.max(maxX, s.x1, s.x2);
    maxY = Math.max(maxY, s.y1, s.y2);
  }

  const pad = Math.max(12, bleed + 8);
  const shiftX = pad - minX;
  const shiftY = pad - minY;
  const boundingWidthMm = r2(maxX - minX);
  const boundingHeightMm = r2(maxY - minY);
  const sheetWidthMm = r2(boundingWidthMm + pad * 2);
  const sheetHeightMm = r2(boundingHeightMm + pad * 2);

  const segments: DielineSegment[] = b.segments.map((s) => ({
    x1: r2(s.x1 + shiftX),
    y1: r2(s.y1 + shiftY),
    x2: r2(s.x2 + shiftX),
    y2: r2(s.y2 + shiftY),
    kind: s.kind,
  }));

  if (bleed > 0) {
    const bx = r2(pad - bleed);
    const by = r2(pad - bleed);
    const bw = r2(boundingWidthMm + bleed * 2);
    const bh = r2(boundingHeightMm + bleed * 2);
    segments.push(
      { x1: bx, y1: by, x2: r2(bx + bw), y2: by, kind: 'bleed' },
      { x1: r2(bx + bw), y1: by, x2: r2(bx + bw), y2: r2(by + bh), kind: 'bleed' },
      { x1: r2(bx + bw), y1: r2(by + bh), x2: bx, y2: r2(by + bh), kind: 'bleed' },
      { x1: bx, y1: r2(by + bh), x2: bx, y2: by, kind: 'bleed' }
    );
  }

  const panels: DielinePanel[] = b.panels.map((p) => ({
    ...p,
    x: r2(p.x + shiftX),
    y: r2(p.y + shiftY),
  }));

  return {
    style: input.style,
    sheetWidthMm,
    sheetHeightMm,
    boundingWidthMm,
    boundingHeightMm,
    panels,
    segments,
    notes,
  };
}

/**
 * Exports exact 1:1 physical-millimeter SVG suitable for Adobe Illustrator, Inkscape, or die-makers.
 */
export function dielineToSvg(geom: DielineGeometry, input: DielineInput): string {
  const cutLines = geom.segments
    .filter((s) => s.kind === 'cut')
    .map((s) => `    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" />`)
    .join('\n');

  const creaseLines = geom.segments
    .filter((s) => s.kind === 'crease')
    .map((s) => `    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" />`)
    .join('\n');

  const bleedLines = geom.segments
    .filter((s) => s.kind === 'bleed')
    .map((s) => `    <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" />`)
    .join('\n');

  const labels = geom.panels
    .map((p) => {
      const cx = r2(p.x + p.w / 2);
      const cy = r2(p.y + p.h / 2);
      const fontSize = r2(Math.max(3.2, Math.min(7, Math.min(p.w, p.h) * 0.16)));
      return `    <text x="${cx}" y="${cy}" font-size="${fontSize}" text-anchor="middle" dominant-baseline="middle">${p.label}</text>`;
    })
    .join('\n');

  const title = `PackCrop Dieline (${input.style}) ${geom.boundingWidthMm}x${geom.boundingHeightMm}mm`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${geom.sheetWidthMm}mm" height="${geom.sheetHeightMm}mm" viewBox="0 0 ${geom.sheetWidthMm} ${geom.sheetHeightMm}">
  <title>${title}</title>
  <desc>${geom.notes.join(' | ')}</desc>
  <g id="bleed" stroke="#16a34a" stroke-width="0.35" stroke-dasharray="1.5 1.5" fill="none">
${bleedLines}
  </g>
  <g id="crease" stroke="#2563eb" stroke-width="0.45" stroke-dasharray="3 2" fill="none">
${creaseLines}
  </g>
  <g id="cut" stroke="#dc2626" stroke-width="0.55" fill="none" stroke-linecap="round">
${cutLines}
  </g>
  <g id="labels" fill="#64748b" font-family="Helvetica, Arial, sans-serif" font-weight="600" opacity="0.65">
${labels}
  </g>
</svg>`;
}

/**
 * Exports exact 1:1 physical-scale vector PDF using pdf-lib (1 mm = 72/25.4 pt).
 */
export async function dielineToPdf(
  geom: DielineGeometry,
  input: DielineInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`PackCrop Dieline - ${input.style}`);
  doc.setProducer('PackCrop (100% Local Vector Dieline Engine)');

  const pageW = geom.sheetWidthMm * MM_TO_PT;
  const pageH = geom.sheetHeightMm * MM_TO_PT;
  const page = doc.addPage([pageW, pageH]);
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (const s of geom.segments) {
    const start = { x: s.x1 * MM_TO_PT, y: pageH - s.y1 * MM_TO_PT };
    const end = { x: s.x2 * MM_TO_PT, y: pageH - s.y2 * MM_TO_PT };
    if (s.kind === 'cut') {
      page.drawLine({ start, end, thickness: 0.75, color: rgb(0.86, 0.15, 0.15) });
    } else if (s.kind === 'crease') {
      page.drawLine({
        start,
        end,
        thickness: 0.6,
        color: rgb(0.15, 0.39, 0.92),
        dashArray: [5, 3],
      });
    } else {
      page.drawLine({
        start,
        end,
        thickness: 0.5,
        color: rgb(0.09, 0.64, 0.29),
        dashArray: [3, 3],
      });
    }
  }

  for (const p of geom.panels) {
    const fs = Math.max(5, Math.min(10, Math.min(p.w, p.h) * MM_TO_PT * 0.14));
    const tx = (p.x + p.w / 2) * MM_TO_PT - (p.label.length * fs * 0.28);
    const ty = pageH - (p.y + p.h / 2) * MM_TO_PT - fs / 3;
    page.drawText(p.label, { x: tx, y: ty, size: fs, font, color: rgb(0.39, 0.45, 0.55) });
  }

  page.drawText(
    `PackCrop 1:1 Dieline | Flat: ${geom.boundingWidthMm} x ${geom.boundingHeightMm} mm | Red=Cut  Blue=Crease  Green=Bleed`,
    { x: 10, y: 6, size: 6.5, font, color: rgb(0.28, 0.33, 0.41) }
  );

  return doc.save({ useObjectStreams: true });
}

/**
 * Exports exact 1:1 millimeter AutoCAD R12 (AC1009) ASCII DXF with separate
 * CUT, CREASE, BLEED, and LABELS layers for laser/die-cutters and CAD software.
 */
export function dielineToDxf(geom: DielineGeometry, input: DielineInput): string {
  const lines: string[] = [
    '999',
    `PackCrop 1:1 Dieline - ${input.style} (${geom.boundingWidthMm}x${geom.boundingHeightMm} mm)`,
    '0', 'SECTION',
    '2', 'HEADER',
    '9', '$ACADVER',
    '1', 'AC1009',
    '9', '$INSUNITS',
    '70', '4',
    '9', '$EXTMIN',
    '10', '0.0',
    '20', '0.0',
    '30', '0.0',
    '9', '$EXTMAX',
    '10', String(geom.sheetWidthMm),
    '20', String(geom.sheetHeightMm),
    '30', '0.0',
    '0', 'ENDSEC',
    '0', 'SECTION',
    '2', 'TABLES',
    '0', 'TABLE',
    '2', 'LTYPE',
    '70', '2',
    '0', 'LTYPE',
    '2', 'CONTINUOUS',
    '70', '0',
    '3', 'Solid line',
    '72', '65',
    '73', '0',
    '40', '0.0',
    '0', 'LTYPE',
    '2', 'DASHED',
    '70', '0',
    '3', 'Dashed crease/bleed line',
    '72', '65',
    '73', '2',
    '40', '5.0',
    '49', '3.0',
    '49', '-2.0',
    '0', 'ENDTAB',
    '0', 'TABLE',
    '2', 'LAYER',
    '70', '4',
    '0', 'LAYER', '2', 'CUT', '70', '0', '62', '1', '6', 'CONTINUOUS',
    '0', 'LAYER', '2', 'CREASE', '70', '0', '62', '5', '6', 'DASHED',
    '0', 'LAYER', '2', 'BLEED', '70', '0', '62', '3', '6', 'DASHED',
    '0', 'LAYER', '2', 'LABELS', '70', '0', '62', '8', '6', 'CONTINUOUS',
    '0', 'ENDTAB',
    '0', 'ENDSEC',
    '0', 'SECTION',
    '2', 'ENTITIES',
  ];

  const layerFor = (kind: DielineSegment['kind']) =>
    kind === 'cut' ? 'CUT' : kind === 'crease' ? 'CREASE' : 'BLEED';

  for (const s of geom.segments) {
    const y1 = r2(geom.sheetHeightMm - s.y1);
    const y2 = r2(geom.sheetHeightMm - s.y2);
    lines.push(
      '0', 'LINE',
      '8', layerFor(s.kind),
      '10', String(s.x1),
      '20', String(y1),
      '30', '0.0',
      '11', String(s.x2),
      '21', String(y2),
      '31', '0.0'
    );
  }

  for (const p of geom.panels) {
    const cx = r2(p.x + p.w / 2);
    const cy = r2(geom.sheetHeightMm - (p.y + p.h / 2));
    const h = r2(Math.max(3, Math.min(8, Math.min(p.w, p.h) * 0.14)));
    lines.push(
      '0', 'TEXT',
      '8', 'LABELS',
      '10', String(cx),
      '20', String(cy),
      '30', '0.0',
      '40', String(h),
      '1', p.label
    );
  }

  lines.push('0', 'ENDSEC', '0', 'EOF', '');
  return lines.join('\n');
}
