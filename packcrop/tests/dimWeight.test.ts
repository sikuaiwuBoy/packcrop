import { describe, it, expect } from 'vitest';
import { calculateCarrierDimWeights, solve3DPacking } from '../src/lib/dimWeight';

describe('dimWeight & 3D packing engine', () => {
  it('computes imperial dim weights correctly and respects USPS 1,728 in3 threshold', () => {
    // 16 x 12 x 10 = 1,920 in3 (> 1,728 -> USPS dim applies: ceil(1920/166) = 12 lb)
    // UPS/FedEx/DHL/FBA: ceil(1920/139) = 14 lb
    const rows = calculateCarrierDimWeights({
      length: 16,
      width: 12,
      height: 10,
      actualWeight: 5,
      unitSystem: 'imperial',
    });
    const usps = rows.find((r) => r.id === 'usps')!;
    const ups = rows.find((r) => r.id === 'ups')!;
    expect(usps.dimWeight).toBe(12);
    expect(usps.billableWeight).toBe(12);
    expect(usps.triggersDimPricing).toBe(true);
    expect(ups.dimWeight).toBe(14);
    expect(ups.billableWeight).toBe(14);

    // Small box 10 x 10 x 10 = 1,000 in3 (<= 1,728 -> USPS dim exempt!)
    const smallRows = calculateCarrierDimWeights({
      length: 10,
      width: 10,
      height: 10,
      actualWeight: 3,
      unitSystem: 'imperial',
    });
    const smallUsps = smallRows.find((r) => r.id === 'usps')!;
    expect(smallUsps.dimWeight).toBe(0);
    expect(smallUsps.billableWeight).toBe(3);
    expect(smallUsps.triggersDimPricing).toBe(false);
  });

  it('computes metric dim weight using 5,000 cm3/kg rounded up to 0.5 kg', () => {
    // 50 x 40 x 30 = 60,000 cm3 -> 60000 / 5000 = 12 kg
    const rows = calculateCarrierDimWeights({
      length: 50,
      width: 40,
      height: 30,
      actualWeight: 8,
      unitSystem: 'metric',
    });
    const dhl = rows.find((r) => r.id === 'dhl')!;
    expect(dhl.dimWeight).toBe(12);
    expect(dhl.billableWeight).toBe(12);
  });

  it('keeps all 3D placements strictly within container bounds with zero overlaps', () => {
    const res = solve3DPacking({
      boxL: 16,
      boxW: 12,
      boxH: 10,
      boxWeight: 6,
      unitSystem: 'imperial',
      containerId: 'us-pallet',
      allowAllRotations: true,
    });
    expect(res.totalBoxes).toBeGreaterThan(0);
    expect(res.volumeUtilizationPct).toBeGreaterThan(0);
    expect(res.volumeUtilizationPct).toBeLessThanOrEqual(100);

    for (const a of res.placements) {
      expect(a.x).toBeGreaterThanOrEqual(-1e-4);
      expect(a.y).toBeGreaterThanOrEqual(-1e-4);
      expect(a.z).toBeGreaterThanOrEqual(-1e-4);
      expect(a.x + a.l).toBeLessThanOrEqual(res.containerLengthCm + 1e-3);
      expect(a.y + a.w).toBeLessThanOrEqual(res.containerWidthCm + 1e-3);
      expect(a.z + a.h).toBeLessThanOrEqual(res.containerHeightCm + 1e-3);
    }

    // Check pairwise non-overlap
    for (let i = 0; i < res.placements.length; i++) {
      const a = res.placements[i];
      for (let j = i + 1; j < res.placements.length; j++) {
        const b = res.placements[j];
        const overlapX = a.x < b.x + b.l - 1e-3 && a.x + a.l > b.x + 1e-3;
        const overlapY = a.y < b.y + b.w - 1e-3 && a.y + a.w > b.y + 1e-3;
        const overlapZ = a.z < b.z + b.h - 1e-3 && a.z + a.h > b.z + 1e-3;
        expect(overlapX && overlapY && overlapZ).toBe(false);
      }
    }
  });

  it('caps Amazon FBA master carton count when 50 lb weight limit is reached', () => {
    const res = solve3DPacking({
      boxL: 6,
      boxW: 6,
      boxH: 6,
      boxWeight: 10, // 10 lb each -> max 5 boxes inside 50 lb FBA carton
      unitSystem: 'imperial',
      containerId: 'fba-box',
      allowAllRotations: false,
    });
    expect(res.weightLimited).toBe(true);
    expect(res.totalBoxes).toBe(5);
  });
});
