import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileUp,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SHEET_TEMPLATES,
  getSheetTemplate,
  splitGridSheetToThermal,
} from '../lib/sheetImposer';
import { LABEL_SIZE_LIST, type TargetLabelSize } from '../lib/pdfCrop';
import { createSampleFba30UpPdf } from '../lib/samplePdf';

interface Props {
  initialTemplateId?: string;
  initialTargetSize?: TargetLabelSize;
  initialMaxLabels?: string;
}

export default function FbaSplitterApp({
  initialTemplateId,
  initialTargetSize,
  initialMaxLabels,
}: Props) {
  const startTpl = getSheetTemplate(initialTemplateId ?? 'avery-5160');
  const [templateId, setTemplateId] = useState(startTpl.id);
  const [targetSize, setTargetSize] = useState<TargetLabelSize>(
    initialTargetSize ?? startTpl.defaultThermalTarget
  );
  const [maxLabels, setMaxLabels] = useState<string>(initialMaxLabels ?? '14');
  const [marginPt, setMarginPt] = useState(3);
  const [autoRotate, setAutoRotate] = useState(true);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const template = useMemo(() => getSheetTemplate(templateId), [templateId]);
  const totalSlots = template.cols * template.rows;

  const activeCount = useMemo(() => {
    const parsed = Number.parseInt(maxLabels, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return totalSlots;
    return Math.min(totalSlots, parsed);
  }, [maxLabels, totalSlots]);

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    const next = getSheetTemplate(id);
    setTargetSize(next.defaultThermalTarget);
    setLastSummary(null);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastSummary(null);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      setPdfBytes(buf);
      setFileName(file.name);
      setMaxLabels('');
    } catch {
      setError('Could not read the selected PDF file.');
    }
  };

  const handleLoadSample = async () => {
    setBusy(true);
    setError(null);
    try {
      const sample = await createSampleFba30UpPdf(14);
      setPdfBytes(sample);
      setFileName('sample-amazon-fba-30up-14labels.pdf');
      setTemplateId('avery-5160');
      setTargetSize('2.25x1.25');
      setMaxLabels('14');
      setLastSummary(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create sample 30-up sheet.');
    } finally {
      setBusy(false);
    }
  };

  const handleSplit = async () => {
    if (!pdfBytes) {
      setError('Upload your multi-up FBA/label sheet PDF first (or click "Load Sample 30-Up Sheet").');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const parsedMax = Number.parseInt(maxLabels, 10);
      const res = await splitGridSheetToThermal(pdfBytes, {
        templateId,
        targetSize,
        maxLabels: Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : undefined,
        marginPt,
        autoRotate,
      });
      const blob = new Blob([res.bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packcrop-split-${targetSize}-${res.pageCount}labels.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setLastSummary(
        `Extracted ${res.pageCount} individual thermal label page${res.pageCount === 1 ? '' : 's'} (${(res.widthPt / 72).toFixed(2)} × ${(res.heightPt / 72).toFixed(2)} in).`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to split label sheet.');
    } finally {
      setBusy(false);
    }
  };

  const aspectRatio = template.pageWidthPt / template.pageHeightPt;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Visual Slice Diagram */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Scissors className="h-4 w-4 text-orange-600" />
              Grid Cut Map
            </h2>
            <p className="text-xs text-slate-500">
              Highlighted cells are sliced into individual vector thermal pages.
            </p>
          </div>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold tabular-nums text-orange-800">
            Slicing {maxLabels.trim() ? activeCount : 'All'} / page
          </span>
        </div>

        <div className="mx-auto max-w-md rounded-xl border border-slate-300 bg-slate-100 p-4">
          <div
            className="relative mx-auto w-full rounded-sm bg-white shadow-sm ring-1 ring-slate-200"
            style={{ aspectRatio: `${aspectRatio}` }}
          >
            <div
              className="grid h-full w-full"
              style={{
                paddingTop: `${(template.marginTopPt / template.pageHeightPt) * 100}%`,
                paddingBottom: `${
                  ((template.pageHeightPt -
                    template.marginTopPt -
                    template.rows * template.labelHeightPt -
                    (template.rows - 1) * template.vGapPt) /
                    template.pageHeightPt) *
                  100
                }%`,
                paddingLeft: `${(template.marginLeftPt / template.pageWidthPt) * 100}%`,
                paddingRight: `${
                  ((template.pageWidthPt -
                    template.marginLeftPt -
                    template.cols * template.labelWidthPt -
                    (template.cols - 1) * template.hGapPt) /
                    template.pageWidthPt) *
                  100
                }%`,
                gridTemplateColumns: `repeat(${template.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${template.rows}, minmax(0, 1fr))`,
                columnGap: `${(template.hGapPt / template.pageWidthPt) * 100}%`,
                rowGap: `${(template.vGapPt / template.pageHeightPt) * 100}%`,
              }}
            >
              {Array.from({ length: totalSlots }).map((_, idx) => {
                const included = !maxLabels.trim() || idx < activeCount;
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-center rounded-[2px] border border-dashed text-[10px] font-semibold tabular-nums ${
                      included
                        ? 'border-orange-500 bg-orange-100/80 text-orange-900'
                        : 'border-slate-200 bg-slate-50 text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-2.5 text-center text-[11px] font-medium text-slate-500">
            {template.name} — {template.paperLabel}
          </p>
        </div>
      </div>

      {/* Right: Upload & Export */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            Vector slicing keeps FNSKU barcodes crisp — zero upload.
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFile(e.dataTransfer.files?.[0]);
            }}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-orange-500 hover:bg-orange-50/40"
          >
            <FileUp className="h-6 w-6 text-slate-500" />
            <span className="mt-2 text-sm font-semibold text-slate-800">
              {fileName ?? 'Drop 30-Up / 4-Up Sheet PDF Here'}
            </span>
            <span className="mt-0.5 text-xs text-slate-500">
              Amazon FNSKU sheets, Royal Mail 4-Up, or EU 24-Up A4 PDFs
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleLoadSample()}
            disabled={busy}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-orange-600" />
            Load Sample 30-Up FNSKU Sheet (14 Labels)
          </button>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Input Sheet Layout
              </label>
              <select
                value={templateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none"
              >
                {SHEET_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.cols * t.rows}-up)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Output Thermal Label Size
              </label>
              <select
                value={targetSize}
                onChange={(e) => setTargetSize(e.target.value as TargetLabelSize)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none"
              >
                {LABEL_SIZE_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Max Labels (Optional)
                </label>
                <input
                  type="number"
                  min={1}
                  placeholder="All cells"
                  value={maxLabels}
                  onChange={(e) => setMaxLabels(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-slate-500">Leave blank to split every cell</p>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Padding (pt)
                </label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={marginPt}
                  onChange={(e) => setMarginPt(Math.max(0, Math.min(24, Number(e.target.value) || 0)))}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-slate-500">Prevents barcode edge clipping</p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
                className="h-4 w-4 rounded accent-orange-600"
              />
              Auto-rotate if label orientation differs from thermal roll
            </label>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {lastSummary && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{lastSummary}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSplit()}
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {busy ? 'Splitting Labels...' : 'Split & Download Thermal PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
