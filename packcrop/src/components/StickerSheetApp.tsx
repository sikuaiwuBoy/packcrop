import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileUp,
  Grid,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SHEET_TEMPLATES,
  getSheetTemplate,
  imposeLabelsOntoSheet,
} from '../lib/sheetImposer';
import { createSampleSingleLabelPdf } from '../lib/samplePdf';

interface Props {
  initialTemplateId?: string;
}

export default function StickerSheetApp({ initialTemplateId }: Props) {
  const startId = initialTemplateId ?? 'avery-5160';
  const startTpl = getSheetTemplate(startId);
  const startTotal = startTpl.cols * startTpl.rows;
  const [templateId, setTemplateId] = useState(startId);
  const [skipped, setSkipped] = useState<Set<number>>(
    () => new Set(startTotal >= 20 ? [0, 1, 2, 3, 4] : [0])
  );
  const [copiesPerPage, setCopiesPerPage] = useState(startTotal >= 20 ? 12 : Math.min(3, startTotal));
  const [drawCutGuides, setDrawCutGuides] = useState(true);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const template = useMemo(() => getSheetTemplate(templateId), [templateId]);
  const totalSlots = template.cols * template.rows;

  const activeSkipped = useMemo(() => {
    const valid = new Set<number>();
    skipped.forEach((idx) => {
      if (idx >= 0 && idx < totalSlots) valid.add(idx);
    });
    return valid;
  }, [skipped, totalSlots]);

  const availableFirstSheet = Math.max(0, totalSlots - activeSkipped.size);
  const estimatedSheets =
    availableFirstSheet === 0
      ? 0
      : copiesPerPage <= availableFirstSheet
        ? 1
        : 1 + Math.ceil((copiesPerPage - availableFirstSheet) / totalSlots);

  const toggleSlot = (idx: number) => {
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
    setLastSummary(null);
  };

  const markFirstN = (n: number) => {
    const next = new Set<number>();
    for (let i = 0; i < Math.min(n, totalSlots); i++) next.add(i);
    setSkipped(next);
    setLastSummary(null);
  };

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    setSkipped(new Set());
    setLastSummary(null);
    setError(null);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastSummary(null);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      setPdfBytes(buf);
      setFileName(file.name);
    } catch {
      setError('Could not read the selected PDF file.');
    }
  };

  const handleLoadSample = async () => {
    setError(null);
    setBusy(true);
    try {
      const sample = await createSampleSingleLabelPdf();
      setPdfBytes(sample);
      setFileName('sample-fnsku-label.pdf');
      setLastSummary(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create sample label.');
    } finally {
      setBusy(false);
    }
  };

  const handleGenerate = async () => {
    if (!pdfBytes) {
      setError('Upload a label PDF first (or click "Load Sample Label").');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await imposeLabelsOntoSheet(pdfBytes, {
        templateId,
        skippedSlots: Array.from(activeSkipped),
        copiesPerPage,
        drawCutGuides,
      });
      const blob = new Blob([res.bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packcrop-${template.id}-${res.labelsPlaced}labels.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setLastSummary(
        `Saved ${res.labelsPlaced} label${res.labelsPlaced === 1 ? '' : 's'} across ${res.sheetCount} sheet${res.sheetCount === 1 ? '' : 's'} (skipped ${activeSkipped.size} used slot${activeSkipped.size === 1 ? '' : 's'} on Sheet 1).`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to build sticker sheet.');
    } finally {
      setBusy(false);
    }
  };

  const aspectRatio = template.pageWidthPt / template.pageHeightPt;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Interactive Sheet Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Grid className="h-4 w-4 text-orange-600" />
              Sheet 1 Interactive Map
            </h2>
            <p className="text-xs text-slate-500">
              Click slots you already peeled off — they will be skipped on Sheet 1 only.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
              <span className="h-2.5 w-2.5 rounded-xs border border-slate-300 bg-slate-200" />
              Used: {activeSkipped.size}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-medium text-orange-800">
              <span className="h-2.5 w-2.5 rounded-xs bg-orange-500" />
              Ready: {availableFirstSheet}
            </span>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5">
          <label className="text-xs font-medium text-slate-700 whitespace-nowrap">
            Quick skip first:
          </label>
          <input
            type="range"
            min={0}
            max={Math.max(0, totalSlots - 1)}
            value={Math.min(activeSkipped.size, Math.max(0, totalSlots - 1))}
            onChange={(e) => markFirstN(Number(e.target.value))}
            className="flex-1 accent-orange-600"
          />
          <span className="w-8 text-right text-xs font-bold tabular-nums text-slate-900">
            {activeSkipped.size}
          </span>
          <button
            type="button"
            onClick={() => {
              setSkipped(new Set());
              setLastSummary(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Visual Sheet Preview */}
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
                const isSkipped = activeSkipped.has(idx);
                let fillOrder = -1;
                if (!isSkipped) {
                  let countBefore = 0;
                  for (let k = 0; k < idx; k++) {
                    if (!activeSkipped.has(k)) countBefore++;
                  }
                  if (countBefore < copiesPerPage) fillOrder = countBefore + 1;
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleSlot(idx)}
                    title={
                      isSkipped
                        ? `Slot ${idx + 1}: Already Used (click to restore)`
                        : `Slot ${idx + 1}: Will print #${fillOrder > 0 ? fillOrder : '—'} (click to skip)`
                    }
                    className={`flex items-center justify-center rounded-[3px] border text-[10px] font-semibold tabular-nums transition ${
                      isSkipped
                        ? 'border-dashed border-slate-300 bg-slate-200/80 text-slate-400 line-through hover:bg-slate-200'
                        : fillOrder > 0
                          ? 'border-orange-400 bg-orange-100 text-orange-900 hover:bg-orange-200'
                          : 'border-slate-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-100/60'
                    }`}
                  >
                    {isSkipped ? 'USED' : fillOrder > 0 ? `#${fillOrder}` : idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-2.5 text-center text-[11px] font-medium text-slate-500">
            {template.paperLabel} • {template.cols} × {template.rows} ({totalSlots}-up)
          </p>
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            100% browser-local PDF imposition — zero upload, zero watermarks.
          </div>

          {/* Template Selector */}
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            1. Sticker Sheet Template
          </label>
          <select
            value={templateId}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          >
            {SHEET_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.paperLabel}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">{template.description}</p>

          {/* Upload PDF */}
          <div className="mt-5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              2. Upload Single or Multi-Page Label PDF
            </label>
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
              className="mt-1.5 flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-orange-500 hover:bg-orange-50/40"
            >
              <FileUp className="h-6 w-6 text-slate-500" />
              <span className="mt-2 text-sm font-semibold text-slate-800">
                {fileName ? fileName : 'Drop Label PDF or Click to Browse'}
              </span>
              <span className="mt-0.5 text-xs text-slate-500">
                Each PDF page is scaled cleanly inside each sticker slot
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleLoadSample()}
              disabled={busy}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-orange-600" />
              Load Sample Sticker Label PDF
            </button>
          </div>

          {/* Copies & Options */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Copies per page
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={copiesPerPage}
                onChange={(e) =>
                  setCopiesPerPage(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={drawCutGuides}
                  onChange={(e) => setDrawCutGuides(e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-600"
                />
                Dashed cut guides
              </label>
            </div>
          </div>

          {/* Output summary */}
          <div className="mt-5 rounded-xl bg-slate-900 px-4 py-3 text-white">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Output sheets (with overflow)</span>
              <span className="font-bold tabular-nums text-white">{estimatedSheets} sheet(s)</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-300">
              <span>Skipped on Sheet 1</span>
              <span className="font-bold tabular-nums text-orange-400">
                {activeSkipped.size} slot(s)
              </span>
            </div>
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
            onClick={() => void handleGenerate()}
            disabled={busy || availableFirstSheet === 0}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {busy ? 'Building PDF...' : 'Download Ready-to-Print Sheet PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
