export type UnitSystem = 'imperial' | 'metric';

export interface DimWeightInput {
  length: number;
  width: number;
  height: number;
  actualWeight: number;
  unitSystem: UnitSystem;
}

export interface CarrierDimResult {
  id: string;
  carrier: string;
  serviceNote: string;
  divisorLabel: string;
  actualWeight: number;
  dimWeight: number;
  billableWeight: number;
  unit: 'lb' | 'kg';
  triggersDimPricing: boolean;
  cubicInches: number;
  cubicCm: number;
  savingsTip: string;
}

const IN_TO_CM = 2.54;
const LB_TO_KG = 0.45359237;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Computes dimensional vs actual billable weight across major parcel carriers.
 * Standard 2026 divisors:
 * - UPS / FedEx / DHL Express / Amazon FBA: 139 in³/lb (5000 cm³/kg)
 * - USPS Priority / Ground Advantage: 166 in³/lb (applies only when volume > 1,728 in³ / 1 ft³)
 */
export function calculateCarrierDimWeights(input: DimWeightInput): CarrierDimResult[] {
  const L = Math.max(0.1, Number.isFinite(input.length) ? input.length : 1);
  const W = Math.max(0.1, Number.isFinite(input.width) ? input.width : 1);
  const H = Math.max(0.1, Number.isFinite(input.height) ? input.height : 1);
  const actualRaw = Math.max(0.01, Number.isFinite(input.actualWeight) ? input.actualWeight : 0.1);

  const isImperial = input.unitSystem === 'imperial';
  const lIn = isImperial ? L : L / IN_TO_CM;
  const wIn = isImperial ? W : W / IN_TO_CM;
  const hIn = isImperial ? H : H / IN_TO_CM;
  const lCm = isImperial ? L * IN_TO_CM : L;
  const wCm = isImperial ? W * IN_TO_CM : W;
  const hCm = isImperial ? H * IN_TO_CM : H;

  const cubicInches = lIn * wIn * hIn;
  const cubicCm = lCm * wCm * hCm;
  const actualLb = isImperial ? actualRaw : actualRaw / LB_TO_KG;
  const actualKg = isImperial ? actualRaw * LB_TO_KG : actualRaw;

  const unit: 'lb' | 'kg' = isImperial ? 'lb' : 'kg';
  const actualOut = isImperial ? round2(actualLb) : round2(actualKg);

  // Carrier dimensional weights
  const dim139Lb = Math.ceil(cubicInches / 139);
  const dim5000Kg = Math.ceil((cubicCm / 5000) * 2) / 2; // 0.5 kg billing increments
  const dim139Out = isImperial ? dim139Lb : round2(dim5000Kg);

  const uspsApplies = cubicInches > 1728;
  const uspsDimLb = uspsApplies ? Math.ceil(cubicInches / 166) : 0;
  const uspsDimKg = uspsApplies ? round2(uspsDimLb * LB_TO_KG) : 0;
  const uspsDimOut = isImperial ? uspsDimLb : uspsDimKg;

  const buildTip = (dimVal: number, actVal: number, isUsps = false): string => {
    if (isUsps && !uspsApplies) {
      return `Box is ${Math.round(cubicInches)} in³ (≤ 1,728 in³). Exempt from USPS dim pricing.`;
    }
    const diff = dimVal - actVal;
    if (diff <= 0) return 'Billed on actual weight — no dimensional surcharge.';
    return `You pay for +${round1(diff)} ${unit} of empty air. Trimming 1–2 ${
      isImperial ? 'in' : 'cm'
    } per side lowers your bracket.`;
  };

  const makeRow = (
    id: string,
    carrier: string,
    serviceNote: string,
    divisorLabel: string,
    dimWeight: number,
    isUsps = false
  ): CarrierDimResult => {
    const billableWeight = Math.max(actualOut, dimWeight);
    const triggersDimPricing = dimWeight > actualOut;
    return {
      id,
      carrier,
      serviceNote,
      divisorLabel,
      actualWeight: actualOut,
      dimWeight: round2(dimWeight),
      billableWeight: round2(billableWeight),
      unit,
      triggersDimPricing,
      cubicInches: round1(cubicInches),
      cubicCm: round1(cubicCm),
      savingsTip: buildTip(dimWeight, actualOut, isUsps),
    };
  };

  return [
    makeRow(
      'usps',
      'USPS',
      'Priority Mail & Ground Advantage',
      isImperial ? '166 in³/lb (> 1 ft³)' : '166 in³/lb (> 28.3 L)',
      uspsDimOut,
      true
    ),
    makeRow(
      'ups',
      'UPS',
      'Ground & Air (Daily Rates)',
      isImperial ? '139 in³/lb' : '5,000 cm³/kg',
      dim139Out
    ),
    makeRow(
      'fedex',
      'FedEx',
      'Home Delivery, Ground & Express',
      isImperial ? '139 in³/lb' : '5,000 cm³/kg',
      dim139Out
    ),
    makeRow(
      'dhl',
      'DHL Express',
      'International Air Parcel',
      isImperial ? '139 in³/lb' : '5,000 cm³/kg',
      dim139Out
    ),
    makeRow(
      'fba',
      'Amazon FBA',
      'Inbound / Fulfillment Dim Weight',
      isImperial ? '139 in³/lb' : '5,000 cm³/kg',
      dim139Out
    ),
  ];
}

export interface ContainerPreset {
  id: string;
  name: string;
  shortName: string;
  category: 'pallet' | 'container' | 'carton';
  /** Internal usable dimensions in centimeters */
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  maxWeightKg: number;
  dimensionLabel: string;
}

export const CONTAINER_PRESETS: ContainerPreset[] = [
  {
    id: 'us-pallet',
    name: 'US Standard Pallet (48×40×60 in)',
    shortName: 'US Pallet',
    category: 'pallet',
    lengthCm: 121.92,
    widthCm: 101.6,
    heightCm: 152.4,
    maxWeightKg: 1000,
    dimensionLabel: '48 × 40 × 60 in • 1,000 kg max',
  },
  {
    id: 'eur-pallet',
    name: 'EUR / EPAL Pallet (120×80×150 cm)',
    shortName: 'EUR Pallet',
    category: 'pallet',
    lengthCm: 120,
    widthCm: 80,
    heightCm: 150,
    maxWeightKg: 1000,
    dimensionLabel: '120 × 80 × 150 cm • 1,000 kg max',
  },
  {
    id: 'fba-box',
    name: 'Amazon FBA Max Carton (25×25×25 in)',
    shortName: 'FBA Carton',
    category: 'carton',
    lengthCm: 63.5,
    widthCm: 63.5,
    heightCm: 63.5,
    maxWeightKg: 22.68,
    dimensionLabel: '25 × 25 × 25 in • 50 lb (22.68 kg) max',
  },
  {
    id: '20ft-container',
    name: '20ft Standard Container (20GP)',
    shortName: '20ft GP',
    category: 'container',
    lengthCm: 589,
    widthCm: 235,
    heightCm: 239,
    maxWeightKg: 28000,
    dimensionLabel: '589 × 235 × 239 cm • 28,000 kg max',
  },
  {
    id: '40ft-container',
    name: '40ft Standard Container (40GP)',
    shortName: '40ft GP',
    category: 'container',
    lengthCm: 1203,
    widthCm: 235,
    heightCm: 239,
    maxWeightKg: 26500,
    dimensionLabel: '1,203 × 235 × 239 cm • 26,500 kg max',
  },
  {
    id: '40ft-hc',
    name: '40ft High Cube Container (40HQ)',
    shortName: '40ft HQ',
    category: 'container',
    lengthCm: 1203,
    widthCm: 235,
    heightCm: 269,
    maxWeightKg: 26500,
    dimensionLabel: '1,203 × 235 × 269 cm • 26,500 kg max',
  },
];

export interface BoxPlacement {
  x: number;
  y: number;
  z: number;
  l: number;
  w: number;
  h: number;
  layer: number;
  rotatedResidual: boolean;
}

export interface PackingInput {
  boxL: number;
  boxW: number;
  boxH: number;
  boxWeight: number;
  unitSystem: UnitSystem;
  containerId: string;
  allowAllRotations: boolean;
  customContainerCm?: { lengthCm: number; widthCm: number; heightCm: number; maxWeightKg: number };
}

export interface PackingResult {
  containerLengthCm: number;
  containerWidthCm: number;
  containerHeightCm: number;
  maxWeightKg: number;
  boxLengthCm: number;
  boxWidthCm: number;
  boxHeightCm: number;
  boxWeightKg: number;
  totalBoxes: number;
  theoreticalMaxByVolume: number;
  boxesPerLayer: number;
  layers: number;
  volumeUtilizationPct: number;
  totalWeightKg: number;
  totalWeightLb: number;
  weightLimited: boolean;
  orientationLabel: string;
  residualBonusPerLayer: number;
  placements: BoxPlacement[];
  placementsTruncated: boolean;
}

const MAX_RENDERED_PLACEMENTS = 1800;

interface Orientation {
  l: number;
  w: number;
  h: number;
  label: string;
}

function getOrientations(l: number, w: number, h: number, allowAll: boolean): Orientation[] {
  const candidates: Orientation[] = [
    { l, w, h, label: `${round1(l)}×${round1(w)}×${round1(h)} cm (Upright)` },
    { l: w, w: l, h, label: `${round1(w)}×${round1(l)}×${round1(h)} cm (Upright Rotated)` },
  ];
  if (allowAll) {
    candidates.push(
      { l, w: h, h: w, label: `${round1(l)}×${round1(h)}×${round1(w)} cm (Side)` },
      { l: h, w: l, h: w, label: `${round1(h)}×${round1(l)}×${round1(w)} cm (Side Rotated)` },
      { l: w, w: h, h: l, label: `${round1(w)}×${round1(h)}×${round1(l)} cm (On End)` },
      { l: h, w, h: l, label: `${round1(h)}×${round1(w)}×${round1(l)} cm (On End Rotated)` }
    );
  }
  return candidates;
}

/**
 * Deterministic 3D orthogonal packing solver with single-axis residual-strip rotation.
 * Always produces non-overlapping placements strictly within container bounds and respects weight caps.
 */
export function solve3DPacking(input: PackingInput): PackingResult {
  const preset =
    CONTAINER_PRESETS.find((c) => c.id === input.containerId) ?? CONTAINER_PRESETS[0];
  const container = input.customContainerCm ?? preset;

  const isImperial = input.unitSystem === 'imperial';
  const boxLCm = Math.max(0.5, (Number.isFinite(input.boxL) ? input.boxL : 1) * (isImperial ? IN_TO_CM : 1));
  const boxWCm = Math.max(0.5, (Number.isFinite(input.boxW) ? input.boxW : 1) * (isImperial ? IN_TO_CM : 1));
  const boxHCm = Math.max(0.5, (Number.isFinite(input.boxH) ? input.boxH : 1) * (isImperial ? IN_TO_CM : 1));
  const boxWeightKg = Math.max(
    0.01,
    (Number.isFinite(input.boxWeight) ? input.boxWeight : 0.1) * (isImperial ? LB_TO_KG : 1)
  );

  const cL = Math.max(1, container.lengthCm);
  const cW = Math.max(1, container.widthCm);
  const cH = Math.max(1, container.heightCm);
  const maxWeightKg = Math.max(0.1, container.maxWeightKg);

  const orientations = getOrientations(boxLCm, boxWCm, boxHCm, input.allowAllRotations);

  interface BestPlan {
    orient: Orientation;
    nx: number;
    ny: number;
    nz: number;
    stripMode: 'none' | 'length' | 'width';
    rx: number;
    ry: number;
    residualPerLayer: number;
    perLayer: number;
    theoreticalTotal: number;
  }

  let best: BestPlan = {
    orient: orientations[0],
    nx: 0,
    ny: 0,
    nz: 0,
    stripMode: 'none',
    rx: 0,
    ry: 0,
    residualPerLayer: 0,
    perLayer: 0,
    theoreticalTotal: 0,
  };

  for (const o of orientations) {
    const nx = Math.floor((cL + 1e-6) / o.l);
    const ny = Math.floor((cW + 1e-6) / o.w);
    const nz = Math.floor((cH + 1e-6) / o.h);
    if (nx <= 0 || ny <= 0 || nz <= 0) continue;

    // Check residual strip along length (remaining L × full W) with 90° rotated box (o.w along X, o.l along Y)
    const remL = cL - nx * o.l;
    const lenRx = Math.floor((remL + 1e-6) / o.w);
    const lenRy = Math.floor((cW + 1e-6) / o.l);
    const lenResidual = lenRx * lenRy;

    // Check residual strip along width (full L × remaining W) with 90° rotated box
    const remW = cW - ny * o.w;
    const widRx = Math.floor((cL + 1e-6) / o.w);
    const widRy = Math.floor((remW + 1e-6) / o.l);
    const widResidual = widRx * widRy;

    let stripMode: 'none' | 'length' | 'width' = 'none';
    let rx = 0;
    let ry = 0;
    let residualPerLayer = 0;

    if (lenResidual >= widResidual && lenResidual > 0) {
      stripMode = 'length';
      rx = lenRx;
      ry = lenRy;
      residualPerLayer = lenResidual;
    } else if (widResidual > 0) {
      stripMode = 'width';
      rx = widRx;
      ry = widRy;
      residualPerLayer = widResidual;
    }

    const perLayer = nx * ny + residualPerLayer;
    const theoreticalTotal = perLayer * nz;

    if (theoreticalTotal > best.theoreticalTotal) {
      best = {
        orient: o,
        nx,
        ny,
        nz,
        stripMode,
        rx,
        ry,
        residualPerLayer,
        perLayer,
        theoreticalTotal,
      };
    }
  }

  const maxByWeight = Math.floor((maxWeightKg + 1e-6) / boxWeightKg);
  const weightLimited = best.theoreticalTotal > maxByWeight;
  const totalBoxes = Math.min(best.theoreticalTotal, maxByWeight);
  const usedLayers = totalBoxes > 0 ? Math.ceil(totalBoxes / Math.max(1, best.perLayer)) : 0;

  const boxVol = boxLCm * boxWCm * boxHCm;
  const containerVol = cL * cW * cH;
  const volumeUtilizationPct =
    containerVol > 0 ? round1((totalBoxes * boxVol * 100) / containerVol) : 0;

  const totalWeightKg = round2(totalBoxes * boxWeightKg);
  const totalWeightLb = round2(totalWeightKg / LB_TO_KG);

  // Build explicit 3D placement coordinates (capped for smooth canvas rendering)
  const placements: BoxPlacement[] = [];
  const o = best.orient;
  let placed = 0;
  let truncated = false;

  for (let layer = 0; layer < best.nz && placed < totalBoxes; layer++) {
    const z = layer * o.h;

    for (let ix = 0; ix < best.nx && placed < totalBoxes; ix++) {
      for (let iy = 0; iy < best.ny && placed < totalBoxes; iy++) {
        if (placements.length < MAX_RENDERED_PLACEMENTS) {
          placements.push({
            x: ix * o.l,
            y: iy * o.w,
            z,
            l: o.l,
            w: o.w,
            h: o.h,
            layer,
            rotatedResidual: false,
          });
        } else {
          truncated = true;
        }
        placed++;
      }
    }

    if (best.stripMode === 'length') {
      const baseX = best.nx * o.l;
      for (let ix = 0; ix < best.rx && placed < totalBoxes; ix++) {
        for (let iy = 0; iy < best.ry && placed < totalBoxes; iy++) {
          if (placements.length < MAX_RENDERED_PLACEMENTS) {
            placements.push({
              x: baseX + ix * o.w,
              y: iy * o.l,
              z,
              l: o.w,
              w: o.l,
              h: o.h,
              layer,
              rotatedResidual: true,
            });
          } else {
            truncated = true;
          }
          placed++;
        }
      }
    } else if (best.stripMode === 'width') {
      const baseY = best.ny * o.w;
      for (let ix = 0; ix < best.rx && placed < totalBoxes; ix++) {
        for (let iy = 0; iy < best.ry && placed < totalBoxes; iy++) {
          if (placements.length < MAX_RENDERED_PLACEMENTS) {
            placements.push({
              x: ix * o.w,
              y: baseY + iy * o.l,
              z,
              l: o.w,
              w: o.l,
              h: o.h,
              layer,
              rotatedResidual: true,
            });
          } else {
            truncated = true;
          }
          placed++;
        }
      }
    }
  }

  return {
    containerLengthCm: round2(cL),
    containerWidthCm: round2(cW),
    containerHeightCm: round2(cH),
    maxWeightKg: round2(maxWeightKg),
    boxLengthCm: round2(boxLCm),
    boxWidthCm: round2(boxWCm),
    boxHeightCm: round2(boxHCm),
    boxWeightKg: round2(boxWeightKg),
    totalBoxes,
    theoreticalMaxByVolume: best.theoreticalTotal,
    boxesPerLayer: best.perLayer,
    layers: usedLayers,
    volumeUtilizationPct,
    totalWeightKg,
    totalWeightLb,
    weightLimited,
    orientationLabel: o.label,
    residualBonusPerLayer: best.residualPerLayer,
    placements,
    placementsTruncated: truncated,
  };
}
