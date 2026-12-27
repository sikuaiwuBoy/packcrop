import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Box, CheckCircle2, Layers, Scale } from 'lucide-react';
import {
  CONTAINER_PRESETS,
  calculateCarrierDimWeights,
  solve3DPacking,
  type UnitSystem,
} from '../lib/dimWeight';

const LAYER_COLORS = [
  ['#f97316', '#ea580c', '#c2410c'], // orange
  ['#3b82f6', '#2563eb', '#1d4ed8'], // blue
  ['#10b981', '#059669', '#047857'], // emerald
  ['#8b5cf6', '#7c3aed', '#6d28d9'], // violet
  ['#f59e0b', '#d97706', '#b45309'], // amber
  ['#06b6d4', '#0891b2', '#0e7490'], // cyan
];

interface Props {
  initialUnitSystem?: UnitSystem;
  initialContainerId?: string;
  initialBox?: { l: number; w: number; h: number; weight: number };
  highlightedCarrierId?: string;
}

export default function BoxPackerApp({
  initialUnitSystem = 'imperial',
  initialContainerId = 'us-pallet',
  initialBox,
  highlightedCarrierId,
}: Props) {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>(initialUnitSystem);
  const [boxL, setBoxL] = useState(initialBox?.l ?? (initialUnitSystem === 'metric' ? 40 : 16));
  const [boxW, setBoxW] = useState(initialBox?.w ?? (initialUnitSystem === 'metric' ? 30 : 12));
  const [boxH, setBoxH] = useState(initialBox?.h ?? (initialUnitSystem === 'metric' ? 25 : 10));
  const [boxWeight, setBoxWeight] = useState(
    initialBox?.weight ?? (initialUnitSystem === 'metric' ? 6 : 6.5)
  );
  const [containerId, setContainerId] = useState(initialContainerId);
  const [allowAllRotations, setAllowAllRotations] = useState(false);
  const [yawDeg, setYawDeg] = useState(38);
  const [pitchDeg, setPitchDeg] = useState(26);
  const [visibleLayers, setVisibleLayers] = useState<number>(999);
  const draggingRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const switchUnit = (next: UnitSystem) => {
    if (next === unitSystem) return;
    if (next === 'metric') {
      setBoxL((v) => Math.round(v * 2.54 * 10) / 10);
      setBoxW((v) => Math.round(v * 2.54 * 10) / 10);
      setBoxH((v) => Math.round(v * 2.54 * 10) / 10);
      setBoxWeight((v) => Math.round(v * 0.453592 * 100) / 100);
    } else {
      setBoxL((v) => Math.round((v / 2.54) * 10) / 10);
      setBoxW((v) => Math.round((v / 2.54) * 10) / 10);
      setBoxH((v) => Math.round((v / 2.54) * 10) / 10);
      setBoxWeight((v) => Math.round((v / 0.453592) * 100) / 100);
    }
    setUnitSystem(next);
  };

  const dimRows = useMemo(
    () =>
      calculateCarrierDimWeights({
        length: boxL,
        width: boxW,
        height: boxH,
        actualWeight: boxWeight,
        unitSystem,
      }),
    [boxL, boxW, boxH, boxWeight, unitSystem]
  );

  const packing = useMemo(
    () =>
      solve3DPacking({
        boxL,
        boxW,
        boxH,
        boxWeight,
        unitSystem,
        containerId,
        allowAllRotations,
      }),
    [boxL, boxW, boxH, boxWeight, unitSystem, containerId, allowAllRotations]
  );

  const activeLayerCap = Math.min(visibleLayers, Math.max(1, packing.layers));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(300, rect.width || 600);
    const cssH = Math.max(260, rect.height || 380);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, cssW, cssH);

    // Subtle light backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, cssH);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(1, '#eef2f6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const cL = packing.containerLengthCm;
    const cW = packing.containerWidthCm;
    const cH = packing.containerHeightCm;

    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const centerX = cL / 2;
    const centerY = cW / 2;
    const centerZ = cH / 2;

    const rawProject = (px: number, py: number, pz: number) => {
      const dx = px - centerX;
      const dy = py - centerY;
      const dz = pz - centerZ;
      const rx = dx * cosY - dy * sinY;
      const ry = dx * sinY + dy * cosY;
      const sx = rx;
      const sy = ry * sinP - dz * cosP;
      const depth = ry * cosP + dz * sinP;
      return { sx, sy, depth };
    };

    // Fit container corners inside viewport
    const corners = [
      rawProject(0, 0, 0),
      rawProject(cL, 0, 0),
      rawProject(0, cW, 0),
      rawProject(cL, cW, 0),
      rawProject(0, 0, cH),
      rawProject(cL, 0, cH),
      rawProject(0, cW, cH),
      rawProject(cL, cW, cH),
    ];
    const minSX = Math.min(...corners.map((c) => c.sx));
    const maxSX = Math.max(...corners.map((c) => c.sx));
    const minSY = Math.min(...corners.map((c) => c.sy));
    const maxSY = Math.max(...corners.map((c) => c.sy));
    const spanX = Math.max(1, maxSX - minSX);
    const spanY = Math.max(1, maxSY - minSY);
    const scale = Math.min((cssW - 64) / spanX, (cssH - 64) / spanY);
    const offsetX = cssW / 2 - ((minSX + maxSX) / 2) * scale;
    const offsetY = cssH / 2 - ((minSY + maxSY) / 2) * scale;

    const proj = (px: number, py: number, pz: number) => {
      const p = rawProject(px, py, pz);
      return { x: offsetX + p.sx * scale, y: offsetY + p.sy * scale, depth: p.depth };
    };

    const drawLine = (
      a: { x: number; y: number },
      b: { x: number; y: number },
      color: string,
      dashed = false
    ) => {
      ctx.beginPath();
      ctx.setLineDash(dashed ? [5, 4] : []);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    // Draw container base floor
    const f0 = proj(0, 0, 0);
    const f1 = proj(cL, 0, 0);
    const f2 = proj(cL, cW, 0);
    const f3 = proj(0, cW, 0);
    ctx.beginPath();
    ctx.moveTo(f0.x, f0.y);
    ctx.lineTo(f1.x, f1.y);
    ctx.lineTo(f2.x, f2.y);
    ctx.lineTo(f3.x, f3.y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Sort visible boxes back-to-front (painter's algorithm)
    const boxes = packing.placements
      .filter((b) => b.layer < activeLayerCap)
      .map((b) => ({
        box: b,
        depth: proj(b.x + b.l / 2, b.y + b.w / 2, b.z + b.h / 2).depth,
      }))
      .sort((a, b) => a.depth - b.depth);

    const drawFace = (
      pts: Array<{ x: number; y: number }>,
      fill: string,
      stroke: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    };

    for (const { box } of boxes) {
      const palette = box.rotatedResidual
        ? ['#0ea5e9', '#0284c7', '#0369a1']
        : LAYER_COLORS[box.layer % LAYER_COLORS.length];

      const p000 = proj(box.x, box.y, box.z);
      const p100 = proj(box.x + box.l, box.y, box.z);
      const p110 = proj(box.x + box.l, box.y + box.w, box.z);
      const p010 = proj(box.x, box.y + box.w, box.z);
      const p001 = proj(box.x, box.y, box.z + box.h);
      const p101 = proj(box.x + box.l, box.y, box.z + box.h);
      const p111 = proj(box.x + box.l, box.y + box.w, box.z + box.h);
      const p011 = proj(box.x, box.y + box.w, box.z + box.h);

      const faces = [
        { pts: [p000, p100, p101, p001], color: palette[1] },
        { pts: [p100, p110, p111, p101], color: palette[2] },
        { pts: [p110, p010, p011, p111], color: palette[1] },
        { pts: [p010, p000, p001, p011], color: palette[2] },
        { pts: [p001, p101, p111, p011], color: palette[0] }, // top
      ].map((f) => ({
        ...f,
        avgDepth: f.pts.reduce((sum, pt) => sum + pt.depth, 0) / 4,
      }));

      // Keep the 3 front-most faces + top face crisp
      faces.sort((a, b) => a.avgDepth - b.avgDepth);
      for (const face of faces.slice(1)) {
        drawFace(face.pts, face.color, 'rgba(15, 23, 42, 0.25)');
      }
    }

    // Draw container wireframe ceiling & verticals
    const t0 = proj(0, 0, cH);
    const t1 = proj(cL, 0, cH);
    const t2 = proj(cL, cW, cH);
    const t3 = proj(0, cW, cH);
    drawLine(f0, t0, 'rgba(71, 85, 105, 0.45)', true);
    drawLine(f1, t1, 'rgba(71, 85, 105, 0.45)', true);
    drawLine(f2, t2, 'rgba(71, 85, 105, 0.45)', true);
    drawLine(f3, t3, 'rgba(71, 85, 105, 0.45)', true);
    drawLine(t0, t1, 'rgba(71, 85, 105, 0.55)', true);
    drawLine(t1, t2, 'rgba(71, 85, 105, 0.55)', true);
    drawLine(t2, t3, 'rgba(71, 85, 105, 0.55)', true);
    drawLine(t3, t0, 'rgba(71, 85, 105, 0.55)', true);
  }, [packing, yawDeg, pitchDeg, activeLayerCap]);

  const dimUnit = unitSystem === 'imperial' ? 'in' : 'cm';
  const weightUnit = unitSystem === 'imperial' ? 'lb' : 'kg';

  return (
    <div className="space-y-8">
      {/* Input Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Box className="h-5 w-5 text-orange-600" />
            <h2 className="text-base font-semibold text-slate-900">Your Carton Dimensions & Weight</h2>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => switchUnit('imperial')}
              className={`rounded-md px-3 py-1 transition ${
                unitSystem === 'imperial' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Imperial (in / lb)
            </button>
            <button
              type="button"
              onClick={() => switchUnit('metric')}
              className={`rounded-md px-3 py-1 transition ${
                unitSystem === 'metric' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Metric (cm / kg)
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-medium text-slate-600">Length ({dimUnit})</label>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={boxL}
              onChange={(e) => setBoxL(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Width ({dimUnit})</label>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={boxW}
              onChange={(e) => setBoxW(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Height ({dimUnit})</label>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={boxH}
              onChange={(e) => setBoxH(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Weight ({weightUnit})</label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={boxWeight}
              onChange={(e) => setBoxWeight(Math.max(0.1, Number(e.target.value) || 0.1))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Target Load Space</label>
            <select
              value={containerId}
              onChange={(e) => {
                setContainerId(e.target.value);
                setVisibleLayers(999);
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none"
            >
              {CONTAINER_PRESETS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3D Packing Visualizer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                3D Pallet / Container Load Preview
              </h3>
              <p className="text-xs text-slate-500">
                Drag canvas to rotate angle • Sky-blue boxes denote space-saving rotated residual strips
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={allowAllRotations}
                onChange={(e) => setAllowAllRotations(e.target.checked)}
                className="h-3.5 w-3.5 accent-orange-600"
              />
              Allow tilting on side
            </label>
          </div>

          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              draggingRef.current = { x: e.clientX, y: e.clientY, yaw: yawDeg, pitch: pitchDeg };
              (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              const dx = e.clientX - draggingRef.current.x;
              const dy = e.clientY - draggingRef.current.y;
              setYawDeg((draggingRef.current.yaw + dx * 0.5) % 360);
              setPitchDeg(Math.max(10, Math.min(60, draggingRef.current.pitch + dy * 0.35)));
            }}
            onPointerUp={() => {
              draggingRef.current = null;
            }}
            className="h-[360px] w-full cursor-grab rounded-xl border border-slate-200 active:cursor-grabbing"
          />

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex flex-1 items-center gap-3">
              <Layers className="h-4 w-4 text-slate-500" />
              <label className="text-xs font-medium text-slate-600 whitespace-nowrap">
                Layers shown:
              </label>
              <input
                type="range"
                min={1}
                max={Math.max(1, packing.layers)}
                value={activeLayerCap}
                onChange={(e) => setVisibleLayers(Number(e.target.value))}
                className="flex-1 accent-orange-600"
              />
              <span className="text-xs font-bold tabular-nums text-slate-900">
                {activeLayerCap} / {Math.max(1, packing.layers)}
              </span>
            </div>
            {packing.placementsTruncated && (
              <span className="text-[11px] text-amber-700">
                Showing first 1,800 boxes for smooth 60fps preview (exact count shown on right)
              </span>
            )}
          </div>
        </div>

        {/* KPIs */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Optimal Fit Count
            </p>
            <p className="mt-1 text-4xl font-bold tabular-nums text-orange-400">
              {packing.totalBoxes.toLocaleString()}
              <span className="ml-1.5 text-base font-medium text-slate-300">boxes</span>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 text-xs">
              <div>
                <span className="block text-slate-400">Boxes / Layer</span>
                <span className="mt-0.5 block text-lg font-bold tabular-nums">
                  {packing.boxesPerLayer}
                </span>
              </div>
              <div>
                <span className="block text-slate-400">Stacked Layers</span>
                <span className="mt-0.5 block text-lg font-bold tabular-nums">{packing.layers}</span>
              </div>
              <div>
                <span className="block text-slate-400">Cube Efficiency</span>
                <span className="mt-0.5 block text-lg font-bold tabular-nums text-emerald-400">
                  {packing.volumeUtilizationPct}%
                </span>
              </div>
              <div>
                <span className="block text-slate-400">Total Cargo Weight</span>
                <span className="mt-0.5 block text-sm font-bold tabular-nums">
                  {packing.totalWeightKg.toLocaleString()} kg
                  <span className="block text-[11px] font-normal text-slate-400">
                    ({packing.totalWeightLb.toLocaleString()} lb)
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-xs space-y-2.5">
            {packing.weightLimited ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Weight limited:</strong> Volume could fit{' '}
                  {packing.theoreticalMaxByVolume.toLocaleString()} boxes, capped at{' '}
                  {packing.totalBoxes.toLocaleString()} by the {packing.maxWeightKg.toLocaleString()} kg max limit.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Volume limited:</strong> Safe within the {packing.maxWeightKg.toLocaleString()} kg load cap.
                </span>
              </div>
            )}
            <div className="space-y-1 text-slate-600">
              <p>
                <strong className="text-slate-900">Best orientation:</strong> {packing.orientationLabel}
              </p>
              <p>
                <strong className="text-slate-900">Residual bonus:</strong> +{packing.residualBonusPerLayer} rotated boxes/layer
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Carrier Dimensional Weight Comparator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Scale className="h-4 w-4 text-orange-600" />
              Carrier Dimensional Weight Comparison (2026 Divisors)
            </h3>
            <p className="text-xs text-slate-500">
              Box volume: <strong className="tabular-nums">{dimRows[0].cubicInches.toLocaleString()} in³</strong> ({dimRows[0].cubicCm.toLocaleString()} cm³) — carriers bill whichever is higher: actual or dimensional weight.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Carrier</th>
                <th className="py-2.5 pr-4">Divisor Rule</th>
                <th className="py-2.5 pr-4 text-right">Actual</th>
                <th className="py-2.5 pr-4 text-right">Dim Weight</th>
                <th className="py-2.5 pr-4 text-right">Billable</th>
                <th className="py-2.5">Optimization Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dimRows.map((row) => {
                const isHighlighted = highlightedCarrierId === row.id;
                return (
                <tr
                  key={row.id}
                  className={isHighlighted ? 'bg-orange-50/70 ring-1 ring-inset ring-orange-200' : 'hover:bg-slate-50'}
                >
                  <td className={`py-3 pr-4 ${isHighlighted ? 'border-l-4 border-orange-500 pl-3' : ''}`}>
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <span>{row.carrier}</span>
                      {isHighlighted && (
                        <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-orange-800">
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{row.serviceNote}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-600">
                    {row.divisorLabel}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-slate-700">
                    {row.actualWeight} {row.unit}
                  </td>
                  <td className="py-3 pr-4 text-right tabular-nums text-slate-700">
                    {row.dimWeight > 0 ? `${row.dimWeight} ${row.unit}` : 'Exempt'}
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                        row.triggersDimPricing
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {row.billableWeight} {row.unit}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-600">{row.savingsTip}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
