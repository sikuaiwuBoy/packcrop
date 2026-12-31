import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crop,
  Download,
  FileSpreadsheet,
  FileUp,
  KeyRound,
  Lock,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  LABEL_SIZE_LIST,
  clampNormalizedRect,
  cropAndMergePdfs,
  cropAndMergeWithBatchPlan,
  parseCustomPageList,
  type NormalizedRect,
  type PageMode,
  type TargetLabelSize,
} from '../lib/pdfCrop';
import {
  DEFAULT_SKIP_KEYWORDS,
  extractSkuAndOrder,
  parseSkipKeywordsInput,
  type ExtractedPageMeta,
  type SkuSortOrder,
} from '../lib/batchPro';
import {
  planFreeBatchPreview,
  type PackCropProEngine,
} from '../lib/freeBatchPreview';
import {
  activateLicenseKey,
  clearStoredLicense,
  validateStoredLicense,
  type StoredLicense,
} from '../lib/creemLicense';
import { MONETIZATION, openCreemCheckout } from '../data/monetization';
import { LABEL_PRESETS, getPresetBySlug } from '../data/presets';
import { createBatchDemoShippingLabelPdf, createSampleShippingLabelPdf } from '../lib/samplePdf';

interface LoadedFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

type DragMode =
  | { type: 'move'; startX: number; startY: number; startRect: NormalizedRect }
  | {
      type: 'resize';
      handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
      startX: number;
      startY: number;
      startRect: NormalizedRect;
    };

interface Props {
  initialPresetSlug?: string;
}

const DEFAULT_CROP: NormalizedRect = { x: 0.12, y: 0.03, width: 0.76, height: 0.48 };

export default function LabelCropperApp({ initialPresetSlug }: Props) {
  const initialPreset = initialPresetSlug ? getPresetBySlug(initialPresetSlug) : undefined;

  const [presetSlug, setPresetSlug] = useState<string>(initialPreset?.slug ?? 'custom');
  const [crop, setCrop] = useState<NormalizedRect>(initialPreset?.defaultCrop ?? DEFAULT_CROP);
  const [targetSize, setTargetSize] = useState<TargetLabelSize>(initialPreset?.targetSize ?? '4x6');
  const [autoRotate, setAutoRotate] = useState<boolean>(initialPreset?.autoRotate ?? true);
  const [marginPt, setMarginPt] = useState<number>(initialPreset?.marginPt ?? 4);
  const [pageMode, setPageMode] = useState<PageMode>(initialPreset?.pageMode ?? 'all');
  const [customPageInput, setCustomPageInput] = useState<string>('1, 3');

  const [files, setFiles] = useState<LoadedFile[]>([]);
  const [previewPageNum, setPreviewPageNum] = useState(1);
  const [previewDims, setPreviewDims] = useState<{ w: number; h: number }>({ w: 612, h: 792 });
  const [rendering, setRendering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSummary, setLastSummary] = useState<string | null>(null);

  // Batch Pro warehouse automation state
  const [batchProEnabled, setBatchProEnabled] = useState<boolean>(false);
  const [skipBlankPages, setSkipBlankPages] = useState<boolean>(true);
  const [skipKeywordsInput, setSkipKeywordsInput] = useState<string>(
    DEFAULT_SKIP_KEYWORDS.slice(0, 4).join(', ')
  );
  const [sortOrder, setSortOrder] = useState<SkuSortOrder>('asc');
  const [stampFooter, setStampFooter] = useState<boolean>(true);
  const [stampPrefix, setStampPrefix] = useState<string>('');
  const [customSkuRegex, setCustomSkuRegex] = useState<string>('');
  const [scanningMeta, setScanningMeta] = useState<boolean>(false);
  const [metaVersion, setMetaVersion] = useState<number>(0);

  // Zero-Trust Server-Verified Pro license state
  const [licenseInfo, setLicenseInfo] = useState<StoredLicense | null>(null);
  const [proEngine, setProEngine] = useState<PackCropProEngine | null>(null);
  const [showLicenseDrawer, setShowLicenseDrawer] = useState<boolean>(false);
  const [licenseKeyInput, setLicenseKeyInput] = useState<string>('');
  const [licenseBusy, setLicenseBusy] = useState<boolean>(false);
  const [licenseFeedback, setLicenseFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<DragMode | null>(null);
  const pdfDocRef = useRef<unknown>(null);
  const pageMetaCacheRef = useRef<Map<string, ExtractedPageMeta[]>>(new Map());

  const isProUnlocked = Boolean(proEngine);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__PC_PRO_ACTIVE = isProUnlocked;
    }
  }, [isProUnlocked]);
  const primaryFile = files[0] ?? null;
  const totalInputPages = useMemo(
    () => files.reduce((sum, f) => sum + f.pageCount, 0),
    [files]
  );

  // Dynamically load pdfjs-dist ONLY inside the browser (never during Astro SSR)
  const loadPdfJs = useCallback(async () => {
    const pdfjs = await import('pdfjs-dist');
    const workerMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;
    return pdfjs;
  }, []);

  // Zero-Trust startup validation via Frankfurt license-gate (never unlocks from localStorage alone)
  useEffect(() => {
    let active = true;
    const check = async () => {
      const res = await validateStoredLicense(MONETIZATION.batchPro.productId);
      if (!active) return;
      if (res.ok && res.license && res.proEngine) {
        setLicenseInfo(res.license);
        setProEngine(res.proEngine);
      } else {
        setLicenseInfo(null);
        setProEngine(null);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, []);

  // Lazily extract text + op counts for Batch Pro only when enabled
  useEffect(() => {
    if (!batchProEnabled || files.length === 0) return;
    let cancelled = false;
    const missing = files.filter((f) => !pageMetaCacheRef.current.has(f.id));
    if (missing.length === 0) return;

    const scanMissing = async () => {
      setScanningMeta(true);
      try {
        const pdfjs = await loadPdfJs();
        for (const f of missing) {
          if (cancelled) return;
          const copy = f.bytes.slice();
          const task = pdfjs.getDocument({ data: copy });
          const doc = await task.promise;
          const metas: ExtractedPageMeta[] = [];
          for (let p = 1; p <= doc.numPages; p++) {
            const page = await doc.getPage(p);
            const tc = await page.getTextContent();
            const text = tc.items
              .map((item) => ('str' in item ? item.str : ''))
              .join(' ')
              .replace(/\s+/g, ' ')
              .trim();
            let opCount = 20;
            try {
              const ops = await page.getOperatorList();
              opCount = ops.fnArray.length;
            } catch {
              opCount = text.length > 0 ? 20 : 0;
            }
            const ids = extractSkuAndOrder(text);
            metas.push({
              fileIndex: 0, // resolved dynamically against current `files` order
              pageIndex: p - 1,
              fileName: f.name,
              pageNumber: p,
              text,
              opCount,
              sku: ids.sku,
              orderId: ids.orderId,
              qty: ids.qty,
            });
          }
          void task.destroy();
          if (!cancelled) {
            pageMetaCacheRef.current.set(f.id, metas);
          }
        }
        if (!cancelled) {
          setMetaVersion((v) => v + 1);
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? `Batch text scan failed: ${e.message}`
              : 'Failed to inspect PDF text for Batch Pro.'
          );
        }
      } finally {
        if (!cancelled) setScanningMeta(false);
      }
    };
    void scanMissing();
    return () => {
      cancelled = true;
    };
  }, [batchProEnabled, files, loadPdfJs]);

  const batchSummary = useMemo(() => {
    if (!batchProEnabled || files.length === 0) return null;
    const allPages: ExtractedPageMeta[] = [];
    files.forEach((f, fileIndex) => {
      const cached = pageMetaCacheRef.current.get(f.id);
      if (!cached) return;
      for (const m of cached) {
        allPages.push({ ...m, fileIndex });
      }
    });
    if (allPages.length === 0) return null;
    const batchOpts = {
      enabled: true,
      skipBlankPages,
      skipKeywords: parseSkipKeywordsInput(skipKeywordsInput),
      preserveCarrierLabelPages: true,
      sortOrder,
      stampFooter,
      stampPrefix,
      customSkuRegex,
    };
    return proEngine
      ? proEngine.planUnlimitedBatchPages(allPages, batchOpts)
      : planFreeBatchPreview(allPages, batchOpts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    batchProEnabled,
    files,
    metaVersion,
    proEngine,
    skipBlankPages,
    skipKeywordsInput,
    sortOrder,
    stampFooter,
    stampPrefix,
    customSkuRegex,
  ]);

  // Load and render active preview page onto canvas
  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (!primaryFile || !canvasRef.current) return;
      setRendering(true);
      try {
        const pdfjs = await loadPdfJs();
        // Copy bytes before passing to pdf.js because pdf.js worker can detach the backing ArrayBuffer
        const copy = primaryFile.bytes.slice();
        const loadingTask = pdfjs.getDocument({ data: copy });
        const doc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        pdfDocRef.current = doc;
        const safePage = Math.max(1, Math.min(doc.numPages, previewPageNum));
        if (safePage !== previewPageNum) setPreviewPageNum(safePage);
        const page = await doc.getPage(safePage);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 680;
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        setPreviewDims({ w: baseViewport.width, h: baseViewport.height });
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? `Preview error: ${e.message}` : 'Failed to preview this PDF.'
          );
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    };
    void render();
    return () => {
      cancelled = true;
    };
  }, [primaryFile, previewPageNum, loadPdfJs]);

  const applyPreset = (slug: string) => {
    setPresetSlug(slug);
    setLastSummary(null);
    const p = getPresetBySlug(slug);
    if (!p) return;
    setCrop({ ...p.defaultCrop });
    setTargetSize(p.targetSize);
    setAutoRotate(p.autoRotate);
    setMarginPt(p.marginPt);
    setPageMode(p.pageMode);
  };

  const ingestBuffers = async (entries: Array<{ name: string; bytes: Uint8Array }>) => {
    setError(null);
    setLastSummary(null);
    try {
      const pdfjs = await loadPdfJs();
      const loaded: LoadedFile[] = [];
      for (const entry of entries) {
        let count = 1;
        try {
          const task = pdfjs.getDocument({ data: entry.bytes.slice() });
          const doc = await task.promise;
          count = doc.numPages;
          void task.destroy();
        } catch {
          throw new Error(`"${entry.name}" could not be parsed as a valid PDF.`);
        }
        loaded.push({
          id: `${entry.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: entry.name,
          bytes: entry.bytes,
          pageCount: count,
        });
      }
      setFiles((prev) => [...prev, ...loaded]);
      if (files.length === 0) setPreviewPageNum(1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load PDF file.');
    }
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const entries: Array<{ name: string; bytes: Uint8Array }> = [];
    for (const file of Array.from(fileList)) {
      const buf = new Uint8Array(await file.arrayBuffer());
      entries.push({ name: file.name, bytes: buf });
    }
    await ingestBuffers(entries);
  };

  const handleLoadSample = async () => {
    setBusy(true);
    setError(null);
    try {
      const sample = await createSampleShippingLabelPdf();
      setFiles([
        {
          id: `sample-${Date.now()}`,
          name: 'sample-shipping-label-2pages.pdf',
          bytes: sample,
          pageCount: 2,
        },
      ]);
      setPreviewPageNum(1);
      setCrop({ x: 0.19, y: 0.03, width: 0.62, height: 0.49 });
      setLastSummary(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create sample PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadBatchDemo = async () => {
    setBusy(true);
    setError(null);
    try {
      const demoBytes = await createBatchDemoShippingLabelPdf();
      pageMetaCacheRef.current.clear();
      setFiles([
        {
          id: `batch-demo-${Date.now()}`,
          name: 'warehouse-batch-demo-6pages.pdf',
          bytes: demoBytes,
          pageCount: 6,
        },
      ]);
      setCrop({ x: 0.19, y: 0.03, width: 0.62, height: 0.49 });
      setTargetSize('4x6');
      setAutoRotate(true);
      setPageMode('all');
      setPreviewPageNum(1);
      setLastSummary(null);
      setBatchProEnabled(true);
      setSkipBlankPages(true);
      setSortOrder('asc');
      setStampFooter(true);
      setMetaVersion((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create 6-page batch demo PDF.');
    } finally {
      setBusy(false);
    }
  };

  const removeFile = (id: string) => {
    pageMetaCacheRef.current.delete(id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setPreviewPageNum(1);
    setLastSummary(null);
    setMetaVersion((v) => v + 1);
  };

  const handleActivateLicense = async () => {
    setLicenseBusy(true);
    setLicenseFeedback(null);
    const res = await activateLicenseKey(licenseKeyInput, MONETIZATION.batchPro.productId);
    setLicenseBusy(false);
    if (res.ok && res.license && res.proEngine) {
      setLicenseInfo(res.license);
      setProEngine(res.proEngine);
      setLicenseKeyInput('');
      setLicenseFeedback({
        type: 'ok',
        text: 'Batch Pro verified via Frankfurt EU server & unlocked in local RAM (zero PDFs uploaded).',
      });
    } else {
      setLicenseFeedback({
        type: 'err',
        text: res.error ?? 'Activation failed.',
      });
    }
  };

  const handleDeactivateLocal = () => {
    clearStoredLicense();
    setLicenseInfo(null);
    setProEngine(null);
    setLicenseFeedback({
      type: 'ok',
      text: 'Removed license from this browser.',
    });
  };

  const handleDownloadPickCsv = () => {
    if (!batchSummary) return;
    const blob = new Blob([batchSummary.pickSummaryCsv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packcrop-picking-list-${batchSummary.matchedLabelsCount}labels.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  // Drag / Resize crop rectangle handlers
  const startMove = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'move',
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...crop },
    };
  };

  const startResize = (
    handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w',
    e: React.PointerEvent
  ) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type: 'resize',
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...crop },
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    const s = dragRef.current.startRect;

    if (dragRef.current.type === 'move') {
      setCrop(
        clampNormalizedRect({
          x: s.x + dx,
          y: s.y + dy,
          width: s.width,
          height: s.height,
        })
      );
      return;
    }

    const h = dragRef.current.handle;
    let left = s.x;
    let right = s.x + s.width;
    let top = s.y;
    let bottom = s.y + s.height;
    const minDim = 0.06;

    if (h.includes('w')) left = Math.max(0, Math.min(right - minDim, s.x + dx));
    if (h.includes('e')) right = Math.min(1, Math.max(left + minDim, s.x + s.width + dx));
    if (h.includes('n')) top = Math.max(0, Math.min(bottom - minDim, s.y + dy));
    if (h.includes('s')) bottom = Math.min(1, Math.max(top + minDim, s.y + s.height + dy));

    setCrop({
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  const handleDownload = async () => {
    if (files.length === 0) {
      setError('Upload at least one PDF first (or click "Load Sample Shipping PDF").');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const customPages = pageMode === 'custom' ? parseCustomPageList(customPageInput) : undefined;
      const cropOptions = {
        crop,
        targetSize,
        autoRotate,
        marginPt,
        pageMode,
        customPages,
        fitMode: 'contain' as const,
      };

      const result =
        batchProEnabled && batchSummary
          ? await cropAndMergeWithBatchPlan(
              files.map((f) => f.bytes),
              cropOptions,
              batchSummary.includedItems.map((item) => ({
                fileIndex: item.meta.fileIndex,
                pageIndex: item.meta.pageIndex,
                stampText: item.stampText,
              }))
            )
          : await cropAndMergePdfs(
              files.map((f) => f.bytes),
              cropOptions
            );

      const blob = new Blob([result.bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = batchProEnabled
        ? `packcrop-batch-${targetSize}-${result.pageCount}labels.pdf`
        : `packcrop-${targetSize}-${result.pageCount}labels.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);

      if (batchProEnabled && batchSummary) {
        const skippedTotal = batchSummary.skippedBlankCount + batchSummary.skippedKeywordCount;
        setLastSummary(
          `Batch Pro exported ${result.pageCount} label${result.pageCount === 1 ? '' : 's'}${batchSummary.isPreviewCapped ? ` (free preview of ${batchSummary.matchedLabelsCount})` : ''}${skippedTotal > 0 ? `, skipped ${skippedTotal} blank/slip page${skippedTotal === 1 ? '' : 's'}` : ''}${sortOrder !== 'none' ? `, sorted ${sortOrder.toUpperCase()} by SKU` : ''}.`
        );
      } else {
        setLastSummary(
          `Exported ${result.pageCount} print-ready vector label${result.pageCount === 1 ? '' : 's'} at ${(result.widthPt / 72).toFixed(2)} × ${(result.heightPt / 72).toFixed(2)} in.`
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to crop PDF.');
    } finally {
      setBusy(false);
    }
  };

  const cropInW = ((crop.width * previewDims.w) / 72).toFixed(2);
  const cropInH = ((crop.height * previewDims.h) / 72).toFixed(2);

  return (
    <div className="space-y-4">
      {/* Subtle Chinese / Offline Bundle Bridge */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2 text-xs text-slate-700">
        <span>
          <strong>中文跨境卖家</strong>（Temu / SHEIN / 亚马逊 FBA）：支持离线单文件运行，无需翻墙与上传隐私。
        </span>
        <a
          href="/zh"
          className="shrink-0 font-bold text-orange-700 hover:text-orange-800 hover:underline"
        >
          前往中文版 &amp; ¥29 断网离线包 →
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Interactive Crop Preview Canvas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Crop className="h-4 w-4 text-orange-600" />
              Interactive Crop Area
            </h2>
            <p className="text-xs text-slate-500">
              Drag inside the orange frame to move, or drag any corner/edge handle to resize.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold tabular-nums text-slate-700">
            Selected: {cropInW} × {cropInH} in
          </span>
        </div>

        {/* Upload Empty State */}
        {!primaryFile ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFiles(e.dataTransfer.files);
            }}
            className="crop-checker flex min-h-[440px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-8 text-center"
          >
            <div className="rounded-2xl bg-white/95 p-7 shadow-md ring-1 ring-slate-200 max-w-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <FileUp className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Drop Shipping Label PDF(s) Here
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Select one or multiple US Letter / A4 PDFs. Barcodes stay 100% vector-sharp and zero
                bytes leave your browser.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-orange-700"
                >
                  Choose PDF File(s)
                </button>
                <button
                  type="button"
                  onClick={() => void handleLoadSample()}
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  Load Sample 2-Page Label PDF
                </button>
                <button
                  type="button"
                  onClick={() => void handleLoadBatchDemo()}
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  Try 6-Page SKU Batch Demo (Free Preview)
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Page Nav Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
              <span className="truncate font-semibold text-slate-700 max-w-[260px]">
                {primaryFile.name}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.max(1, p - 1))}
                  disabled={previewPageNum <= 1}
                  className="rounded-md border border-slate-200 bg-white p-1 text-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="px-1.5 font-semibold tabular-nums text-slate-800">
                  Page {previewPageNum} / {primaryFile.pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPageNum((p) => Math.min(primaryFile.pageCount, p + 1))}
                  disabled={previewPageNum >= primaryFile.pageCount}
                  className="rounded-md border border-slate-200 bg-white p-1 text-slate-700 disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Canvas + Interactive Crop Overlay */}
            <div className="relative mx-auto overflow-hidden rounded-xl border border-slate-300 bg-slate-200">
              <div
                ref={overlayRef}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative w-full select-none touch-none"
              >
                <canvas ref={canvasRef} className="block h-auto w-full bg-white" />

                {rendering && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70 text-xs font-semibold text-slate-700">
                    Rendering page preview...
                  </div>
                )}

                {/* Shaded crop box using massive box-shadow cutout */}
                <div
                  onPointerDown={startMove}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.width * 100}%`,
                    height: `${crop.height * 100}%`,
                    boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.42)',
                  }}
                  className="absolute cursor-move border-2 border-orange-500"
                >
                  {/* Subtle rule-of-thirds guides */}
                  <div className="pointer-events-none absolute inset-0 border border-white/50" />

                  {/* Corner & Edge Handles */}
                  {(
                    [
                      ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize'],
                      ['n', 'left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize'],
                      ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize'],
                      ['e', '-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
                      ['se', '-bottom-1.5 -right-1.5 cursor-nwse-resize'],
                      ['s', '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize'],
                      ['sw', '-bottom-1.5 -left-1.5 cursor-nesw-resize'],
                      ['w', '-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize'],
                    ] as const
                  ).map(([handle, posClass]) => (
                    <div
                      key={handle}
                      onPointerDown={(e) => startResize(handle, e)}
                      className={`absolute h-3 w-3 rounded-full border-2 border-orange-600 bg-white shadow-xs ${posClass}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Crop Shortcuts */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-500">Quick snap:</span>
              <button
                type="button"
                onClick={() => setCrop({ x: 0.02, y: 0.02, width: 0.96, height: 0.48 })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
              >
                Top Half
              </button>
              <button
                type="button"
                onClick={() => setCrop({ x: 0.02, y: 0.02, width: 0.48, height: 0.48 })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
              >
                Top-Left Quarter
              </button>
              <button
                type="button"
                onClick={() => setCrop({ x: 0.19, y: 0.03, width: 0.62, height: 0.49 })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
              >
                Top Center
              </button>
              <button
                type="button"
                onClick={() => setCrop({ x: 0, y: 0, width: 1, height: 1 })}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
              >
                Full Page
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right: Controls & Batch List */}
      <div className="lg:col-span-5">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            Zero Upload: Buyer addresses never leave your browser memory.
          </div>

          {/* Add / Manage Files */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Loaded PDFs ({files.length})
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                >
                  + Add PDFs
                </button>
                {files.length === 0 && (
                  <button
                    type="button"
                    onClick={() => void handleLoadSample()}
                    disabled={busy}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Sample
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleLoadBatchDemo()}
                  disabled={busy}
                  className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-800 hover:bg-orange-100"
                >
                  Batch Demo
                </button>
              </div>
            </div>
            {files.length > 0 && (
              <ul className="mt-2 max-h-32 space-y-1.5 overflow-y-auto">
                {files.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                  >
                    <span className="truncate font-medium text-slate-800">{f.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-500 tabular-nums">{f.pageCount}p</span>
                      <button
                        type="button"
                        onClick={() => removeFile(f.id)}
                        className="text-slate-400 hover:text-red-600"
                        title="Remove file"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Preset Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Platform / Carrier Preset
            </label>
            <select
              value={presetSlug}
              onChange={(e) => applyPreset(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none"
            >
              <option value="custom">Custom / Manual Crop</option>
              {LABEL_PRESETS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Output Size */}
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

          {/* Auto-Rotate + Margin */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
                className="h-4 w-4 rounded accent-orange-600"
              />
              <RotateCw className="h-3.5 w-3.5 text-slate-500" />
              Auto-rotate 90°
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="text-xs font-medium text-slate-600 whitespace-nowrap">Margin</span>
              <input
                type="number"
                min={0}
                max={30}
                value={marginPt}
                onChange={(e) => setMarginPt(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold tabular-nums text-slate-900"
              />
              <span className="text-[11px] text-slate-500">pt</span>
            </div>
          </div>

          {/* Page Filter */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Page Filter (Strip Packing Slips)
            </label>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5 text-xs font-semibold">
              {(['all', 'odd', 'even', 'custom'] as PageMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPageMode(m)}
                  className={`rounded-lg border px-2 py-1.5 capitalize transition ${
                    pageMode === m
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            {pageMode === 'custom' && (
              <input
                type="text"
                value={customPageInput}
                onChange={(e) => setCustomPageInput(e.target.value)}
                placeholder="e.g. 1, 3-5, 7"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900 focus:border-orange-500 focus:outline-none"
              />
            )}
          </div>

          {/* Warehouse Batch Pro Panel */}
          <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={batchProEnabled}
                  onChange={(e) => setBatchProEnabled(e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-600"
                />
                <span className="text-xs font-bold text-slate-900">
                  Batch Pro: SKU Sort &amp; Pick-Code Stamp
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowLicenseDrawer((v) => !v)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                  isProUnlocked
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                }`}
              >
                {isProUnlocked ? (
                  <>
                    <Unlock className="h-3 w-3" /> Unlocked
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Key / {MONETIZATION.batchPro.priceLabel}
                  </>
                )}
              </button>
            </div>

            {!batchProEnabled && (
              <p className="text-[11px] leading-relaxed text-slate-600">
                Standard cropping is <strong>100% free &amp; unlimited</strong>. Toggle ON to
                auto-skip blanks, sort A–Z by SKU, stamp pick-codes &amp; export CSV pick lists
                (first {MONETIZATION.batchPro.freePreviewLimit} labels preview free).
              </p>
            )}

            {showLicenseDrawer && (
              <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2 text-xs">
                {isProUnlocked && licenseInfo ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                        <KeyRound className="h-3.5 w-3.5" />
                        Active: {licenseInfo.key.slice(0, 6)}••••{licenseInfo.key.slice(-4)}
                      </span>
                      <button
                        type="button"
                        onClick={handleDeactivateLocal}
                        className="text-[11px] font-semibold text-slate-500 hover:text-red-600"
                      >
                        Clear
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Unlimited Batch Pro exports enabled on this browser (works offline).
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="font-semibold text-slate-800">Activate Lifetime License Key</p>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={licenseKeyInput}
                        onChange={(e) => setLicenseKeyInput(e.target.value)}
                        placeholder="Paste key from Creem email"
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono text-slate-900 focus:border-orange-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleActivateLicense()}
                        disabled={licenseBusy}
                        className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        {licenseBusy ? '...' : 'Activate'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>3 devices • Lifetime • 14-day refund</span>
                      <button
                        type="button"
                        onClick={() => openCreemCheckout(MONETIZATION.batchPro.checkoutUrl)}
                        className="cursor-pointer font-bold text-orange-700 hover:underline"
                      >
                        Buy {MONETIZATION.batchPro.priceLabel} →
                      </button>
                    </div>
                  </div>
                )}
                {licenseFeedback && (
                  <p
                    className={`text-[11px] font-medium ${
                      licenseFeedback.type === 'ok' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {licenseFeedback.text}
                  </p>
                )}
              </div>
            )}

            {batchProEnabled && (
              <div className="space-y-2.5 pt-1 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-orange-200/80 bg-white px-2.5 py-1.5 font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={skipBlankPages}
                      onChange={(e) => setSkipBlankPages(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-orange-600"
                    />
                    Skip blanks
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-orange-200/80 bg-white px-2.5 py-1.5 font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={stampFooter}
                      onChange={(e) => setStampFooter(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-orange-600"
                    />
                    Stamp footer
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {([
                    ['none', 'No Sort'],
                    ['asc', 'SKU A→Z'],
                    ['desc', 'SKU Z→A'],
                  ] as const).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setSortOrder(val)}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                        sortOrder === val
                          ? 'border-orange-600 bg-orange-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={stampPrefix}
                    onChange={(e) => setStampPrefix(e.target.value)}
                    placeholder="Footer prefix (opt)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-800 focus:border-orange-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customSkuRegex}
                    onChange={(e) => setCustomSkuRegex(e.target.value)}
                    placeholder="Custom SKU regex"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-mono text-slate-800 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={skipKeywordsInput}
                  onChange={(e) => setSkipKeywordsInput(e.target.value)}
                  placeholder="Skip invoice-only keywords (comma-separated)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700 focus:border-orange-500 focus:outline-none"
                />

                {scanningMeta && (
                  <p className="text-[11px] font-medium text-orange-700">
                    Scanning PDF text locally for SKUs &amp; blank pages...
                  </p>
                )}

                {batchSummary && (
                  <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
                        {batchSummary.skusDetectedCount} SKU
                        {batchSummary.skusDetectedCount === 1 ? '' : 's'} detected
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                        {batchSummary.skippedBlankCount + batchSummary.skippedKeywordCount} skipped
                      </span>
                      <button
                        type="button"
                        onClick={handleDownloadPickCsv}
                        className="ml-auto inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-800 hover:bg-slate-100"
                      >
                        <FileSpreadsheet className="h-3 w-3 text-emerald-600" />
                        Picking CSV
                      </button>
                    </div>

                    {batchSummary.pickSummary.length > 0 && (
                      <div className="max-h-28 overflow-y-auto rounded border border-slate-100">
                        <table className="w-full text-left text-[11px]">
                          <thead className="sticky top-0 bg-slate-50 text-slate-500">
                            <tr>
                              <th className="px-2 py-1 font-semibold">SKU</th>
                              <th className="px-2 py-1 font-semibold text-right">Labels</th>
                              <th className="px-2 py-1 font-semibold text-right">Qty</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {batchSummary.pickSummary.map((row) => (
                              <tr key={row.sku}>
                                <td className="px-2 py-1 font-mono font-medium text-slate-800">
                                  {row.sku}
                                </td>
                                <td className="px-2 py-1 text-right tabular-nums text-slate-600">
                                  {row.labelCount}
                                </td>
                                <td className="px-2 py-1 text-right tabular-nums text-slate-600">
                                  {row.totalQty}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {batchSummary.isPreviewCapped && (
                      <div className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-2 text-[11px] text-orange-900">
                        Free preview exports the first{' '}
                        <strong>{MONETIZATION.batchPro.freePreviewLimit}</strong> sorted &amp;
                        stamped labels ({batchSummary.matchedLabelsCount} matched). Basic cropping
                        stays unlimited &amp; free forever.{' '}
                        <button
                          type="button"
                          onClick={() => openCreemCheckout(MONETIZATION.batchPro.checkoutUrl)}
                          className="cursor-pointer font-bold underline hover:text-orange-700"
                        >
                          Unlock unlimited ({MONETIZATION.batchPro.priceLabel} lifetime) →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {lastSummary && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{lastSummary}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={busy || scanningMeta || files.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {busy
              ? 'Cropping Labels...'
              : batchProEnabled && batchSummary
                ? `Export Batch Pro PDF (${batchSummary.exportedLabelsCount}${batchSummary.isPreviewCapped ? ' preview' : ''} label${batchSummary.exportedLabelsCount === 1 ? '' : 's'})`
                : files.length > 0
                  ? `Download Print-Ready PDF (${totalInputPages} src page${totalInputPages === 1 ? '' : 's'})`
                  : 'Upload PDF to Export'}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
