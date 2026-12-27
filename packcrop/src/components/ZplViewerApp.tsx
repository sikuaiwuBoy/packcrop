import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  FileCode2,
  Image as ImageIcon,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  SAMPLE_ZPL_PRESETS,
  parseZpl,
  renderZplLabelToCanvas,
  zplLabelsToPdf,
  type ZplDpi,
} from '../lib/zplRenderer';

interface Props {
  initialSampleId?: string;
  initialWidthIn?: number;
  initialHeightIn?: number;
}

const SIZE_OPTIONS: Array<{ id: string; label: string; w?: number; h?: number }> = [
  { id: 'auto', label: 'Auto (from ^PW/^LL)' },
  { id: '4x6', label: '4×6" Thermal', w: 4, h: 6 },
  { id: '4x8', label: '4×8" Long Label', w: 4, h: 8 },
  { id: '4x2', label: '4×2" Bin Tag', w: 4, h: 2 },
  { id: '2.25x1.25', label: '2.25×1.25" FNSKU', w: 2.25, h: 1.25 },
];

export default function ZplViewerApp({
  initialSampleId = 'ups-4x6',
  initialWidthIn,
  initialHeightIn,
}: Props) {
  const initialPreset =
    SAMPLE_ZPL_PRESETS.find((p) => p.id === initialSampleId) ?? SAMPLE_ZPL_PRESETS[0];

  const [zplCode, setZplCode] = useState(initialPreset.zpl);
  const [dpi, setDpi] = useState<ZplDpi>(initialPreset.dpi);
  const [sizeId, setSizeId] = useState<string>(() => {
    if (initialWidthIn && initialHeightIn) {
      const match = SIZE_OPTIONS.find(
        (s) => s.w === initialWidthIn && s.h === initialHeightIn
      );
      if (match) return match.id;
    }
    return 'auto';
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedSize = SIZE_OPTIONS.find((s) => s.id === sizeId) ?? SIZE_OPTIONS[0];

  const labels = useMemo(() => {
    return parseZpl(zplCode, {
      dpi,
      widthIn: selectedSize.w,
      heightIn: selectedSize.h,
    });
  }, [zplCode, dpi, selectedSize.w, selectedSize.h]);

  useEffect(() => {
    if (activeIndex >= labels.length && labels.length > 0) {
      setActiveIndex(0);
    }
  }, [labels.length, activeIndex]);

  const currentLabel = labels[activeIndex] ?? null;
  const allWarnings = useMemo(
    () => Array.from(new Set(labels.flatMap((l) => l.warnings))),
    [labels]
  );

  useEffect(() => {
    if (!canvasRef.current || !currentLabel) return;
    renderZplLabelToCanvas(currentLabel, canvasRef.current, 1);
  }, [currentLabel]);

  const loadFile = async (file: File) => {
    setError('');
    try {
      const text = await file.text();
      setZplCode(text);
      setActiveIndex(0);
    } catch {
      setError('Could not read that file. Please upload a plain text .zpl or .txt file.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void loadFile(file);
  };

  const handleDownloadPdf = async () => {
    if (labels.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const bytes = await zplLabelsToPdf(labels, {
        dpi,
        widthIn: selectedSize.w,
        heightIn: selectedSize.h,
      });
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packcrop-zpl-${labels.length}-label${labels.length > 1 ? 's' : ''}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF generation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current || !currentLabel) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `packcrop-zpl-label-${activeIndex + 1}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: ZPL Input Editor */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileCode2 className="h-4 w-4 text-orange-600" />
            ZPL II Code Input
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_ZPL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setZplCode(preset.zpl);
                  setDpi(preset.dpi);
                  setSizeId('auto');
                  setActiveIndex(0);
                  setError('');
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-orange-400 hover:bg-orange-50/50"
              >
                {preset.carrier}
              </button>
            ))}
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`relative rounded-xl border-2 border-dashed transition ${
            dragOver ? 'border-orange-500 bg-orange-50/40' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <textarea
            value={zplCode}
            onChange={(e) => {
              setZplCode(e.target.value);
              setActiveIndex(0);
            }}
            spellCheck={false}
            rows={15}
            placeholder="Paste ^XA ... ^XZ ZPL commands here or drop a .zpl / .txt file..."
            aria-label="ZPL II input code"
            className="w-full resize-y rounded-xl bg-transparent p-3.5 font-mono text-xs leading-relaxed text-slate-800 focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3.5 py-2 text-xs text-slate-500">
            <span>Supports multi-label batches, ^FO, ^A0, ^FR, ^GB, ^GC, ^BC (128), ^B3 (39) &amp; ^GFA</span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 font-semibold text-orange-700 hover:underline"
            >
              <Upload className="h-3.5 w-3.5" />
              Open .zpl / .txt
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zpl,.txt,.prn,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void loadFile(f);
              }}
            />
          </div>
        </div>

        {/* Settings */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Printer Density (DPI)
            </label>
            <div className="mt-1.5 inline-flex w-full rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
              {([203, 300] as ZplDpi[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDpi(d)}
                  className={`flex-1 rounded-lg py-1.5 transition ${
                    dpi === d ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {d} DPI ({d === 203 ? '8 dpmm' : '12 dpmm'})
                </button>
              ))}
            </div>
          </div>
          <div>
            <label
              htmlFor="zpl-size-select"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Output Page Size
            </label>
            <select
              id="zpl-size-select"
              value={sizeId}
              onChange={(e) => setSizeId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          Zero upload: Unlike server-based ZPL APIs, your buyer addresses never leave your browser.
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Right: Live Preview & Export */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Live Label Preview</h2>
            <p className="text-xs text-slate-500">
              {currentLabel
                ? `${currentLabel.widthDots} × ${currentLabel.heightDots} dots (${(
                    currentLabel.widthDots / dpi
                  ).toFixed(2)}×${(currentLabel.heightDots / dpi).toFixed(2)}″ @ ${dpi} DPI) • ${
                    currentLabel.elements.length
                  } elements`
                : 'Paste valid ZPL code to render preview'}
            </p>
          </div>

          {labels.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                aria-label="Previous label"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1 tabular-nums">
                {activeIndex + 1} / {labels.length}
              </span>
              <button
                type="button"
                disabled={activeIndex >= labels.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(labels.length - 1, i + 1))}
                className="rounded p-1 hover:bg-slate-200 disabled:opacity-40"
                aria-label="Next label"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="surface-grid flex min-h-[380px] items-center justify-center overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-4">
          {currentLabel ? (
            <canvas
              ref={canvasRef}
              className="max-h-[460px] max-w-full rounded border border-slate-300 bg-white shadow-md"
              aria-label="Rendered ZPL thermal label preview"
            />
          ) : (
            <p className="text-sm text-slate-500">No ZPL labels detected yet.</p>
          )}
        </div>

        {allWarnings.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Parser Notes
            </div>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {allWarnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={labels.length === 0 || busy}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {busy
              ? 'Building PDF...'
              : `Download PDF (${labels.length} Label${labels.length === 1 ? '' : 's'})`}
          </button>
          <button
            type="button"
            disabled={!currentLabel}
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <ImageIcon className="h-4 w-4" />
            Download Current PNG
          </button>
        </div>
      </div>
    </div>
  );
}
