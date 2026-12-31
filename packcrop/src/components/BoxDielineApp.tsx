import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Download,
  FileCode2,
  KeyRound,
  Lock,
  Pause,
  Play,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  dielineToSvg,
  generateDieline,
  type BoxStyleId,
} from '../lib/dieline';
import type { PackCropProEngine } from '../lib/freeBatchPreview';
import { MONETIZATION, openCreemCheckout } from '../data/monetization';
import {
  activateLicenseKey,
  clearStoredLicense,
  validateStoredLicense,
  type StoredLicense,
} from '../lib/creemLicense';

interface Props {
  initialStyle?: BoxStyleId;
  initialDims?: { l: number; w: number; h: number; t: number };
}

const STYLE_OPTIONS: Array<{ id: BoxStyleId; label: string; badge: string }> = [
  { id: 'tuck-end-box', label: 'Tuck End Box', badge: 'STE' },
  { id: 'mailer-box', label: 'Mailer Box', badge: '0427' },
  { id: 'rsc-shipping-box', label: 'RSC Shipping Box', badge: '0201' },
  { id: 'rigid-lid-box', label: 'Lid & Base Box', badge: '2-Pc' },
];

const QUICK_PRESETS: Array<{
  label: string;
  style: BoxStyleId;
  l: number;
  w: number;
  h: number;
  t: number;
}> = [
  { label: 'Candle Box', style: 'tuck-end-box', l: 85, w: 85, h: 105, t: 0.5 },
  { label: 'Skincare Bottle', style: 'tuck-end-box', l: 55, w: 55, h: 155, t: 0.45 },
  { label: 'Brand Mailer', style: 'mailer-box', l: 220, w: 160, h: 75, t: 1.5 },
  { label: 'Shipping Carton', style: 'rsc-shipping-box', l: 300, w: 200, h: 180, t: 3.0 },
  { label: 'Gift Box', style: 'rigid-lid-box', l: 180, w: 120, h: 65, t: 2.0 },
];

type Vec3 = [number, number, number];

function rotX(p: Vec3, rad: number, origin: Vec3): Vec3 {
  const dy = p[1] - origin[1];
  const dz = p[2] - origin[2];
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [p[0], origin[1] + dy * c - dz * s, origin[2] + dy * s + dz * c];
}

function rotY(p: Vec3, rad: number, origin: Vec3): Vec3 {
  const dx = p[0] - origin[0];
  const dz = p[2] - origin[2];
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [origin[0] + dx * c + dz * s, p[1], origin[2] - dx * s + dz * c];
}

interface Face3D {
  pts: Vec3[];
  fill: string;
  stroke: string;
}

/**
 * Generates hinged 3D folding panels driven smoothly by fold in [0, 1]
 * (0 = completely flat blank sheet, 1 = fully assembled 3D box).
 */
function buildFoldingFaces(
  style: BoxStyleId,
  L: number,
  W: number,
  H: number,
  fold: number
): Face3D[] {
  const angle = fold * (Math.PI / 2);
  const faces: Face3D[] = [];

  const baseFill = style === 'mailer-box' || style === 'rsc-shipping-box' ? '#e7c9a9' : '#f1f5f9';
  const sideFill = style === 'mailer-box' || style === 'rsc-shipping-box' ? '#d8b48e' : '#e2e8f0';
  const frontFill = style === 'mailer-box' || style === 'rsc-shipping-box' ? '#cca277' : '#cbd5e1';
  const lidFill = style === 'mailer-box' || style === 'rsc-shipping-box' ? '#efd5b8' : '#ffffff';
  const accentStroke = '#334155';

  const hl = L / 2;
  const hw = W / 2;

  // Base panel lying on Z = 0
  const basePts: Vec3[] = [
    [-hl, -hw, 0],
    [hl, -hw, 0],
    [hl, hw, 0],
    [-hl, hw, 0],
  ];
  faces.push({ pts: basePts, fill: baseFill, stroke: accentStroke });

  // Front wall hinged at y = -hw
  const frontWall: Vec3[] = [
    [-hl, -hw, 0],
    [hl, -hw, 0],
    [hl, -hw - H, 0],
    [-hl, -hw - H, 0],
  ].map((p) => rotX(p as Vec3, -angle, [0, -hw, 0]));
  faces.push({ pts: frontWall, fill: frontFill, stroke: accentStroke });

  // Back wall hinged at y = +hw
  const backWall: Vec3[] = [
    [-hl, hw, 0],
    [hl, hw, 0],
    [hl, hw + H, 0],
    [-hl, hw + H, 0],
  ].map((p) => rotX(p as Vec3, angle, [0, hw, 0]));
  faces.push({ pts: backWall, fill: frontFill, stroke: accentStroke });

  // Left wall hinged at x = -hl
  const leftWall: Vec3[] = [
    [-hl, -hw, 0],
    [-hl, hw, 0],
    [-hl - H, hw, 0],
    [-hl - H, -hw, 0],
  ].map((p) => rotY(p as Vec3, angle, [-hl, 0, 0]));
  faces.push({ pts: leftWall, fill: sideFill, stroke: accentStroke });

  // Right wall hinged at x = +hl
  const rightWall: Vec3[] = [
    [hl, -hw, 0],
    [hl, hw, 0],
    [hl + H, hw, 0],
    [hl + H, -hw, 0],
  ].map((p) => rotY(p as Vec3, -angle, [hl, 0, 0]));
  faces.push({ pts: rightWall, fill: sideFill, stroke: accentStroke });

  // Top lid / flaps depending on style
  if (style === 'rigid-lid-box') {
    const lidH = Math.max(18, H * 0.52);
    const liftZ = H + (1 - fold) * 18 + 2;
    const lidTopZ = liftZ + lidH * 0.55;
    const ex = 2.5;
    faces.push(
      {
        pts: [
          [-hl - ex, -hw - ex, lidTopZ],
          [hl + ex, -hw - ex, lidTopZ],
          [hl + ex, hw + ex, lidTopZ],
          [-hl - ex, hw + ex, lidTopZ],
        ],
        fill: '#fff7ed',
        stroke: '#c2410c',
      },
      {
        pts: [
          [-hl - ex, -hw - ex, lidTopZ],
          [hl + ex, -hw - ex, lidTopZ],
          [hl + ex, -hw - ex, lidTopZ - lidH * fold],
          [-hl - ex, -hw - ex, lidTopZ - lidH * fold],
        ],
        fill: '#fed7aa',
        stroke: '#c2410c',
      },
      {
        pts: [
          [hl + ex, -hw - ex, lidTopZ],
          [hl + ex, hw + ex, lidTopZ],
          [hl + ex, hw + ex, lidTopZ - lidH * fold],
          [hl + ex, -hw - ex, lidTopZ - lidH * fold],
        ],
        fill: '#fdba74',
        stroke: '#c2410c',
      }
    );
  } else if (style === 'rsc-shipping-box') {
    const flapH = W / 2;
    const flapAngle = fold * (Math.PI / 2);
    // Front & back top flaps hinged at top edge of walls
    const frontFlap: Vec3[] = [
      [-hl, -hw - H, 0],
      [hl, -hw - H, 0],
      [hl, -hw - H - flapH, 0],
      [-hl, -hw - H - flapH, 0],
    ]
      .map((p) => rotX(p as Vec3, -flapAngle, [0, -hw - H, 0]))
      .map((p) => rotX(p as Vec3, -angle, [0, -hw, 0]));
    const backFlap: Vec3[] = [
      [-hl, hw + H, 0],
      [hl, hw + H, 0],
      [hl, hw + H + flapH, 0],
      [-hl, hw + H + flapH, 0],
    ]
      .map((p) => rotX(p as Vec3, flapAngle, [0, hw + H, 0]))
      .map((p) => rotX(p as Vec3, angle, [0, hw, 0]));
    faces.push(
      { pts: frontFlap, fill: lidFill, stroke: accentStroke },
      { pts: backFlap, fill: lidFill, stroke: accentStroke }
    );
  } else {
    // Mailer / Tuck End hinged top lid attached to back wall
    const lidFold = Math.max(0, Math.min(1, (fold - 0.15) / 0.85));
    const lidAngle = lidFold * (Math.PI / 2);
    const lidPts: Vec3[] = [
      [-hl, hw + H, 0],
      [hl, hw + H, 0],
      [hl, hw + H + W, 0],
      [-hl, hw + H + W, 0],
    ]
      .map((p) => rotX(p as Vec3, lidAngle, [0, hw + H, 0]))
      .map((p) => rotX(p as Vec3, angle, [0, hw, 0]));
    faces.push({ pts: lidPts, fill: lidFill, stroke: '#ea580c' });
  }

  return faces;
}

export default function BoxDielineApp({
  initialStyle = 'mailer-box',
  initialDims,
}: Props) {
  const [style, setStyle] = useState<BoxStyleId>(initialStyle);
  const [lengthMm, setLengthMm] = useState(initialDims?.l ?? 220);
  const [widthMm, setWidthMm] = useState(initialDims?.w ?? 160);
  const [heightMm, setHeightMm] = useState(initialDims?.h ?? 75);
  const [thicknessMm, setThicknessMm] = useState(initialDims?.t ?? 1.5);
  const [bleedMm, setBleedMm] = useState(3);

  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [foldPct, setFoldPct] = useState(80);
  const [playing, setPlaying] = useState(false);
  const [yawDeg, setYawDeg] = useState(35);
  const [pitchDeg, setPitchDeg] = useState(28);
  const [busy, setBusy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const dirRef = useRef(1);

  const input = useMemo(
    () => ({ style, lengthMm, widthMm, heightMm, thicknessMm, bleedMm }),
    [style, lengthMm, widthMm, heightMm, thicknessMm, bleedMm]
  );

  const geom = useMemo(() => generateDieline(input), [input]);
  const svgString = useMemo(() => dielineToSvg(geom, input), [geom, input]);

  // Smooth fold animation loop when playing
  useEffect(() => {
    if (!playing || viewMode !== '3d') return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setFoldPct((prev) => {
        let next = prev + dirRef.current * dt * 42;
        if (next >= 100) {
          next = 100;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, viewMode]);

  // Render 3D folding canvas
  useEffect(() => {
    if (viewMode !== '3d' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(300, rect.width || 620);
    const cssH = Math.max(280, rect.height || 380);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bg = ctx.createLinearGradient(0, 0, 0, cssH);
    bg.addColorStop(0, '#f8fafc');
    bg.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const faces = buildFoldingFaces(style, lengthMm, widthMm, heightMm, foldPct / 100);
    const rawProj = (p: Vec3) => {
      const rx = p[0] * cosY - p[1] * sinY;
      const ry = p[0] * sinY + p[1] * cosY;
      const sx = rx;
      const sy = ry * sinP - (p[2] - heightMm * 0.4) * cosP;
      const depth = ry * cosP + (p[2] - heightMm * 0.4) * sinP;
      return { sx, sy, depth };
    };

    const allPts = faces.flatMap((f) => f.pts.map(rawProj));
    const minSX = Math.min(...allPts.map((p) => p.sx));
    const maxSX = Math.max(...allPts.map((p) => p.sx));
    const minSY = Math.min(...allPts.map((p) => p.sy));
    const maxSY = Math.max(...allPts.map((p) => p.sy));
    const scale = Math.min(
      (cssW - 90) / Math.max(1, maxSX - minSX),
      (cssH - 90) / Math.max(1, maxSY - minSY)
    );
    const ox = cssW / 2 - ((minSX + maxSX) / 2) * scale;
    const oy = cssH / 2 - ((minSY + maxSY) / 2) * scale;

    const sorted = faces
      .map((f) => {
        const projected = f.pts.map(rawProj);
        const depth = projected.reduce((s, pt) => s + pt.depth, 0) / projected.length;
        return { f, projected, depth };
      })
      .sort((a, b) => a.depth - b.depth);

    for (const { f, projected } of sorted) {
      ctx.beginPath();
      ctx.moveTo(ox + projected[0].sx * scale, oy + projected[0].sy * scale);
      for (let i = 1; i < projected.length; i++) {
        ctx.lineTo(ox + projected[i].sx * scale, oy + projected[i].sy * scale);
      }
      ctx.closePath();
      ctx.fillStyle = f.fill;
      ctx.globalAlpha = 0.94;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = f.stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }, [viewMode, style, lengthMm, widthMm, heightMm, foldPct, yawDeg, pitchDeg]);

  const [proLicense, setProLicense] = useState<StoredLicense | null>(null);
  const [proEngine, setProEngine] = useState<PackCropProEngine | null>(null);
  const [showCadUnlock, setShowCadUnlock] = useState(false);
  const [licenseInput, setLicenseInput] = useState('');
  const [licenseBusy, setLicenseBusy] = useState(false);
  const [licenseMsg, setLicenseMsg] = useState<string | null>(null);

  const isProUnlocked = Boolean(proEngine);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__PC_PRO_ACTIVE = isProUnlocked;
    }
  }, [isProUnlocked]);

  useEffect(() => {
    let active = true;
    void validateStoredLicense(MONETIZATION.batchPro.productId).then((res) => {
      if (!active) return;
      if (res.ok && res.license && res.proEngine) {
        setProLicense(res.license);
        setProEngine(res.proEngine);
      } else {
        setProLicense(null);
        setProEngine(null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleActivateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseBusy(true);
    setLicenseMsg(null);
    const res = await activateLicenseKey(licenseInput, MONETIZATION.batchPro.productId);
    setLicenseBusy(false);
    if (res.ok && res.license && res.proEngine) {
      setProLicense(res.license);
      setProEngine(res.proEngine);
      setLicenseInput('');
      setLicenseMsg('PackCrop Pro verified via Frankfurt EU server. Custom 1:1 mm Press PDF & AutoCAD R12 DXF are now active.');
    } else {
      setLicenseMsg(res.error || 'Could not activate license key.');
    }
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packcrop-${style}-${lengthMm}x${widthMm}x${heightMm}mm.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleDownloadPdf = async () => {
    if (!proEngine) {
      setShowCadUnlock(true);
      return;
    }
    setBusy(true);
    try {
      const bytes = await proEngine.buildDielinePdf(geom, input, { PDFDocument, StandardFonts, rgb });
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packcrop-${style}-${lengthMm}x${widthMm}x${heightMm}mm.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadDxf = () => {
    if (!proEngine) {
      setShowCadUnlock(true);
      return;
    }
    const dxf = proEngine.buildDielineDxf(geom, input);
    const blob = new Blob([dxf], { type: 'application/dxf;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packcrop-${style}-${lengthMm}x${widthMm}x${heightMm}mm.dxf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const applyPreset = (p: (typeof QUICK_PRESETS)[number]) => {
    setStyle(p.style);
    setLengthMm(p.l);
    setWidthMm(p.w);
    setHeightMm(p.h);
    setThicknessMm(p.t);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Synchronized 2D / 3D Viewer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setViewMode('2d');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                viewMode === '2d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Ruler className="h-3.5 w-3.5 text-orange-600" />
              2D Vector Dieline
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                viewMode === '3d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Box className="h-3.5 w-3.5 text-orange-600" />
              3D Fold Preview
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-red-600">
              <span className="h-0.5 w-3 bg-red-600" /> Cut
            </span>
            <span className="inline-flex items-center gap-1 text-blue-600">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-blue-600" /> Crease
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <span className="h-0.5 w-3 border-t-2 border-dotted border-emerald-600" /> Bleed
            </span>
          </div>
        </div>

        {viewMode === '2d' ? (
          <div className="surface-grid flex min-h-[380px] items-center justify-center overflow-auto rounded-xl border border-slate-200 bg-white p-4">
            <svg
              viewBox={`0 0 ${geom.sheetWidthMm} ${geom.sheetHeightMm}`}
              className="max-h-[360px] w-full"
              aria-label="Parametric packaging dieline SVG preview"
            >
              {geom.segments
                .filter((s) => s.kind === 'bleed')
                .map((s, i) => (
                  <line
                    key={`b-${i}`}
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke="#16a34a"
                    strokeWidth={Math.max(0.8, geom.sheetWidthMm * 0.002)}
                    strokeDasharray="3 3"
                  />
                ))}
              {geom.segments
                .filter((s) => s.kind === 'crease')
                .map((s, i) => (
                  <line
                    key={`c-${i}`}
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke="#2563eb"
                    strokeWidth={Math.max(0.9, geom.sheetWidthMm * 0.0025)}
                    strokeDasharray="5 3"
                  />
                ))}
              {geom.segments
                .filter((s) => s.kind === 'cut')
                .map((s, i) => (
                  <line
                    key={`k-${i}`}
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke="#dc2626"
                    strokeWidth={Math.max(1.2, geom.sheetWidthMm * 0.0032)}
                    strokeLinecap="round"
                  />
                ))}
              {geom.panels.map((p, i) => {
                const fs = Math.max(5, Math.min(12, Math.min(p.w, p.h) * 0.16));
                return (
                  <text
                    key={`t-${i}`}
                    x={p.x + p.w / 2}
                    y={p.y + p.h / 2}
                    fontSize={fs}
                    fill="#475569"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>
          </div>
        ) : (
          <div className="space-y-3">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                dragRef.current = { x: e.clientX, y: e.clientY, yaw: yawDeg, pitch: pitchDeg };
                (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current) return;
                const dx = e.clientX - dragRef.current.x;
                const dy = e.clientY - dragRef.current.y;
                setYawDeg((dragRef.current.yaw + dx * 0.5) % 360);
                setPitchDeg(Math.max(10, Math.min(70, dragRef.current.pitch + dy * 0.35)));
              }}
              onPointerUp={() => {
                dragRef.current = null;
              }}
              className="h-[360px] w-full cursor-grab rounded-xl border border-slate-200 active:cursor-grabbing"
            />
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play Fold'}
              </button>
              <span className="text-xs font-medium text-slate-600">Flat</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(foldPct)}
                onChange={(e) => {
                  setPlaying(false);
                  setFoldPct(Number(e.target.value));
                }}
                className="flex-1 accent-orange-600"
              />
              <span className="w-12 text-right text-xs font-bold tabular-nums text-slate-900">
                {Math.round(foldPct)}%
              </span>
            </div>
          </div>
        )}

        {/* Dimensions Footer Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
          <span>
            Flat die-cut size:{' '}
            <strong className="tabular-nums text-white">
              {geom.boundingWidthMm} × {geom.boundingHeightMm} mm
            </strong>{' '}
            <span className="text-slate-400">
              ({(geom.boundingWidthMm / 25.4).toFixed(2)} ×{' '}
              {(geom.boundingHeightMm / 25.4).toFixed(2)} in)
            </span>
          </span>
          <span className="text-emerald-400 font-semibold">Exact 1:1 Print Scale</span>
        </div>
      </div>

      {/* Right: Dimensions & Export */}
      <div className="lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            Free 1:1 SVG &amp; 3D preview forever — zero upload. Pro key unlocks Press PDF &amp; AutoCAD DXF.
          </div>

          {/* Style selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Box Style
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStyle(opt.id)}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
                    style === opt.id
                      ? 'border-orange-500 bg-orange-50 text-orange-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {opt.badge}
                  </span>
                  <span className="text-xs font-bold">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Quick Size Presets
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-orange-400 hover:bg-orange-50/40"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dimension inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Length L (mm)</label>
              <input
                type="number"
                min={20}
                max={800}
                value={lengthMm}
                onChange={(e) => setLengthMm(Math.max(20, Number(e.target.value) || 20))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Width W (mm)</label>
              <input
                type="number"
                min={20}
                max={600}
                value={widthMm}
                onChange={(e) => setWidthMm(Math.max(20, Number(e.target.value) || 20))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Height H (mm)</label>
              <input
                type="number"
                min={15}
                max={600}
                value={heightMm}
                onChange={(e) => setHeightMm(Math.max(15, Number(e.target.value) || 15))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Thickness (mm)</label>
              <input
                type="number"
                min={0.2}
                max={10}
                step={0.1}
                value={thicknessMm}
                onChange={(e) => setThicknessMm(Math.max(0.2, Number(e.target.value) || 0.5))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Print Bleed Margin</span>
              <span className="font-bold tabular-nums text-slate-900">{bleedMm} mm</span>
            </label>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={bleedMm}
              onChange={(e) => setBleedMm(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-600"
            />
          </div>

          {/* Export buttons */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
            >
              <FileCode2 className="h-4 w-4" />
              Download Free Vector SVG (1:1 Scale)
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={busy}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-50"
            >
              {isProUnlocked ? <Download className="h-4 w-4 text-emerald-600" /> : <Lock className="h-3.5 w-3.5 text-orange-600" />}
              {busy
                ? 'Generating PDF...'
                : isProUnlocked
                  ? 'Download Print-Ready PDF (1:1)'
                  : 'Print-Ready Press PDF (Pro Key)'}
            </button>
            <button
              type="button"
              onClick={handleDownloadDxf}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-orange-400 hover:bg-orange-50/40"
            >
              {isProUnlocked ? <Ruler className="h-4 w-4 text-emerald-600" /> : <Lock className="h-3.5 w-3.5 text-orange-600" />}
              {isProUnlocked
                ? 'Download AutoCAD R12 DXF (1:1 mm)'
                : 'AutoCAD R12 DXF — CUT/CREASE/BLEED (Pro)'}
            </button>

            {isProUnlocked ? (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Pro CAD Unlocked ({proLicense?.key.slice(0, 8)}…)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearStoredLicense();
                    setProLicense(null);
                    setProEngine(null);
                  }}
                  className="cursor-pointer text-slate-500 underline hover:text-slate-800"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowCadUnlock((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-orange-700"
                >
                  <KeyRound className="h-3 w-3" />
                  {showCadUnlock ? 'Hide Pro CAD Unlock' : 'Already have a $15 Pro key? Activate here'}
                </button>
              </div>
            )}

            {showCadUnlock && !isProUnlocked && (
              <div className="rounded-xl border border-orange-200 bg-orange-50/80 p-3.5 text-xs space-y-3">
                <div>
                  <p className="font-bold text-slate-900">
                    Unlock Custom AutoCAD DXF &amp; Press PDF ({MONETIZATION.batchPro.priceLabel} Once)
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    One lifetime key unlocks unlimited custom 1:1 mm DXF/PDF exports here, plus SKU Batch Pro on{' '}
                    <a href="/crop" className="underline">/crop</a> &amp; EU E-Invoice batch audits on{' '}
                    <a href="/einvoice" className="underline">/einvoice</a> (3 devices, works offline — vs $29/mo SaaS).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openCreemCheckout(MONETIZATION.batchPro.checkoutUrl)}
                    className="flex-1 cursor-pointer rounded-lg bg-orange-600 px-3 py-2 text-[11px] font-bold text-white shadow-xs hover:bg-orange-700"
                  >
                    Buy Lifetime Pro Key ({MONETIZATION.batchPro.priceLabel}) →
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreemCheckout(MONETIZATION.proPack.checkoutUrl)}
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-800 hover:bg-slate-50"
                  >
                    32-Box ZIP ({MONETIZATION.proPack.priceLabel})
                  </button>
                </div>

                <form onSubmit={handleActivateLicense} className="flex gap-1.5">
                  <input
                    type="text"
                    value={licenseInput}
                    onChange={(e) => setLicenseInput(e.target.value)}
                    placeholder="Paste Creem license key..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-mono text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={licenseBusy}
                    className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {licenseBusy ? '...' : 'Activate'}
                  </button>
                </form>

                {licenseMsg && (
                  <p className="text-[11px] font-semibold text-orange-800">{licenseMsg}</p>
                )}

                <div className="border-t border-orange-200/80 pt-2 text-[11px] text-slate-600">
                  Want to verify our AutoCAD R12 layers first?{' '}
                  <a
                    href="/samples/packcrop-mailer-200x150x60mm-sample.dxf"
                    download
                    className="font-bold text-orange-800 underline hover:text-orange-900"
                  >
                    Download Free Sample 1:1 mm DXF ↓
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
