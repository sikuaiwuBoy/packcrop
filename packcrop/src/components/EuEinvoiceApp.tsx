import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Upload,
  FileCode2,
  Download,
  KeyRound,
  ShieldCheck,
  Trash2,
  FileSpreadsheet,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  SAMPLE_XRECHNUNG_XML,
  SAMPLE_ZUGFERD_XML,
  processInvoiceBytes,
  validateInvoiceXml,
  type EInvoiceResult,
} from '../lib/euEinvoice';
import {
  buildFreeSingleEinvoiceJson,
  buildFreeSingleEinvoiceLinesCsv,
  buildFreeSingleEinvoiceSummaryCsv,
  type PackCropProEngine,
} from '../lib/freeBatchPreview';
import {
  activateLicenseKey,
  clearStoredLicense,
  validateStoredLicense,
  type StoredLicense,
} from '../lib/creemLicense';
import { MONETIZATION, openCreemCheckout } from '../data/monetization';

const FREE_BATCH_LIMIT = MONETIZATION.batchPro.freePreviewLimit; // 3

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function fmtAmount(val: number | null | undefined, currency?: string): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  const num = val.toFixed(2);
  return currency ? `${num} ${currency}` : num;
}

function extractionBadgeClasses(status: EInvoiceResult['extractionStatus']): string {
  switch (status) {
    case 'EXTRACTED':
    case 'DIRECT_XML':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'EXTRACTED_MULTIPLE_CANDIDATES':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'NO_INVOICE_XML':
    case 'FAILED':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

function conformanceBadgeClasses(status: EInvoiceResult['conformanceStatus']): string {
  switch (status) {
    case 'PASS':
      return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    case 'FAIL':
      return 'bg-rose-100 text-rose-900 border-rose-300';
    case 'NOT_EVALUATED':
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

export default function EuEinvoiceApp() {
  const [mode, setMode] = useState<'files' | 'xml'>('files');
  const [strictXRechnung, setStrictXRechnung] = useState(false);
  const [xmlInput, setXmlInput] = useState('');
  const [results, setResults] = useState<EInvoiceResult[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [cappedCount, setCappedCount] = useState<number>(0);

  // Zero-Trust Server-Verified Pro license state (shared key with /crop & /box-dieline)
  const [license, setLicense] = useState<StoredLicense | null>(null);
  const [proEngine, setProEngine] = useState<PackCropProEngine | null>(null);
  const [showKeyDrawer, setShowKeyDrawer] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyBusy, setKeyBusy] = useState(false);
  const [keyError, setKeyError] = useState('');
  const [keyNotice, setKeyNotice] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isPro = Boolean(proEngine);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__PC_PRO_ACTIVE = isPro;
    }
  }, [isPro]);

  useEffect(() => {
    let active = true;
    void validateStoredLicense(MONETIZATION.batchPro.productId).then((check) => {
      if (!active) return;
      if (check.ok && check.license && check.proEngine) {
        setLicense(check.license);
        setProEngine(check.proEngine);
      } else {
        setLicense(null);
        setProEngine(null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selected = results[selectedIdx] ?? results[0] ?? null;

  const summaryStats = useMemo(() => {
    const total = results.length;
    const passed = results.filter((r) => r.conformanceStatus === 'PASS').length;
    const failed = results.filter((r) => r.conformanceStatus === 'FAIL').length;
    const notEval = results.filter((r) => r.conformanceStatus === 'NOT_EVALUATED').length;
    return { total, passed, failed, notEval };
  }, [results]);

  const handleFiles = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((f) => /\.(pdf|xml)$/i.test(f.name) || f.type.includes('pdf') || f.type.includes('xml'));
    if (incoming.length === 0) {
      setStatusMsg('Please drop or select .pdf (ZUGFeRD / Factur-X PDF/A-3) or .xml (CII / UBL) files.');
      return;
    }

    setBusy(true);
    setStatusMsg('');
    try {
      const existingCount = results.length;
      const maxAllowedTotal = isPro ? incoming.length + existingCount : FREE_BATCH_LIMIT;
      const remainingFree = isPro ? incoming.length : Math.max(0, maxAllowedTotal - existingCount);
      const toProcess = incoming.slice(0, remainingFree);
      const skipped = incoming.length - toProcess.length;

      if (skipped > 0) {
        setCappedCount(skipped);
        setShowKeyDrawer(true);
      } else {
        setCappedCount(0);
      }

      const processed: EInvoiceResult[] = [];
      for (const file of toProcess) {
        const buf = await file.arrayBuffer();
        const res = await processInvoiceBytes(new Uint8Array(buf), file.name, {
          strictXRechnung,
          includeLineItems: true,
        });
        processed.push(res);
      }

      if (processed.length > 0) {
        setResults((prev) => {
          const next = [...prev, ...processed];
          setSelectedIdx(prev.length);
          return next;
        });
        setStatusMsg(
          `Processed ${processed.length} file${processed.length > 1 ? 's' : ''} 100% locally in your browser.${
            skipped > 0 ? ` ${skipped} file(s) paused — activate Batch Pro ($15 lifetime) to process unlimited batches.` : ''
          }`
        );
      } else if (skipped > 0) {
        setStatusMsg(
          `Free tier validates up to ${FREE_BATCH_LIMIT} files per batch. Activate PackCrop Batch Pro ($15 lifetime) for unlimited batch audits and combined CSV export.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleValidatePastedXml = (xml?: string, label = 'pasted-invoice.xml') => {
    const src = (xml ?? xmlInput).trim();
    if (!src) {
      setStatusMsg('Paste an invoice XML payload or click one of the sample buttons first.');
      return;
    }
    const res = validateInvoiceXml(src, { strictXRechnung, includeLineItems: true, source: label });
    setResults([res]);
    setSelectedIdx(0);
    setCappedCount(0);
    setStatusMsg(`Validated ${label} locally in your browser.`);
  };

  const handleLoadSample = (kind: 'zugferd' | 'xrechnung') => {
    const xml = kind === 'zugferd' ? SAMPLE_ZUGFERD_XML : SAMPLE_XRECHNUNG_XML;
    const name = kind === 'zugferd' ? 'sample-zugferd-facturx.xml' : 'sample-xrechnung-3.0.xml';
    setMode('xml');
    setXmlInput(xml);
    handleValidatePastedXml(xml, name);
  };

  const handleLoadBatchDemo = () => {
    const demoPayloads: Array<{ source: string; xml: string }> = [
      { source: 'demo-01-zugferd-00421.xml', xml: SAMPLE_ZUGFERD_XML },
      { source: 'demo-02-xrechnung-09.xml', xml: SAMPLE_XRECHNUNG_XML },
      {
        source: 'demo-03-facturx-inv003.xml',
        xml: SAMPLE_ZUGFERD_XML.replace('00421-2027', 'INV-2026-003').replace('PO-9876', 'PO-2026-003'),
      },
      {
        source: 'demo-04-xrechnung-inv004.xml',
        xml: SAMPLE_XRECHNUNG_XML.replace('XR-2027-09', 'INV-2026-004').replace('04011000-12345-67', '04011000-99887-11'),
      },
    ];

    const toProcess = isPro ? demoPayloads : demoPayloads.slice(0, FREE_BATCH_LIMIT);
    const skipped = demoPayloads.length - toProcess.length;

    const batchResults = toProcess.map((item) =>
      validateInvoiceXml(item.xml, {
        strictXRechnung,
        includeLineItems: true,
        source: item.source,
      })
    );

    setMode('files');
    setResults(batchResults);
    setSelectedIdx(0);
    setCappedCount(skipped);

    if (skipped > 0) {
      setShowKeyDrawer(true);
      setStatusMsg(
        `Processed ${toProcess.length} of ${demoPayloads.length} demo invoices locally. ${skipped} invoice paused at free batch limit (${FREE_BATCH_LIMIT}) — unlock unlimited batches & combined CSV/JSON exports with Batch Pro (${MONETIZATION.batchPro.priceLabel}).`
      );
    } else {
      setStatusMsg(`Processed all ${batchResults.length} demo invoices locally with Batch Pro unlocked.`);
    }
  };

  const handleActivateKey = async () => {
    setKeyBusy(true);
    setKeyError('');
    setKeyNotice('');
    try {
      const check = await activateLicenseKey(keyInput, MONETIZATION.batchPro.productId);
      if (check.ok && check.license && check.proEngine) {
        setLicense(check.license);
        setProEngine(check.proEngine);
        setKeyInput('');
        setCappedCount(0);
        setKeyNotice('Batch Pro verified & unlocked! Unlimited batch validation & combined CSV exports active.');
      } else {
        setKeyError(check.error || 'Activation failed.');
      }
    } finally {
      setKeyBusy(false);
    }
  };

  const handleDeactivateKey = () => {
    clearStoredLicense();
    setLicense(null);
    setProEngine(null);
    setKeyNotice('License removed from this browser.');
  };

  const handleClear = () => {
    setResults([]);
    setSelectedIdx(0);
    setCappedCount(0);
    setStatusMsg('');
  };

  const handleExportBatchSummary = () => {
    if (!proEngine && results.length > 1) {
      setShowKeyDrawer(true);
      return;
    }
    const csv = proEngine
      ? proEngine.exportEinvoiceSummaryCsv(results)
      : buildFreeSingleEinvoiceSummaryCsv(results);
    downloadBlob(csv, 'einvoice-audit-summary.csv', 'text/csv;charset=utf-8');
  };

  const handleExportBatchLines = () => {
    if (!proEngine && results.length > 1) {
      setShowKeyDrawer(true);
      return;
    }
    const csv = proEngine
      ? proEngine.exportEinvoiceLineItemsCsv(results)
      : buildFreeSingleEinvoiceLinesCsv(results);
    downloadBlob(csv, 'einvoice-line-items.csv', 'text/csv;charset=utf-8');
  };

  const handleExportBatchJson = () => {
    if (!proEngine && results.length > 1) {
      setShowKeyDrawer(true);
      return;
    }
    const json = proEngine
      ? proEngine.exportEinvoiceJson(results)
      : buildFreeSingleEinvoiceJson(results);
    downloadBlob(json, 'einvoice-audit-report.json', 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('files')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                mode === 'files' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Drop PDF/A-3 or XML
            </button>
            <button
              type="button"
              onClick={() => setMode('xml')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                mode === 'xml' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              Paste XML
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={strictXRechnung}
                onChange={(e) => setStrictXRechnung(e.target.checked)}
                className="h-3.5 w-3.5 accent-orange-600"
              />
              Strict German XRechnung (BT-10)
            </label>

            <button
              type="button"
              onClick={() => handleLoadSample('zugferd')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-400 hover:text-orange-700"
            >
              Sample ZUGFeRD
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('xrechnung')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-orange-400 hover:text-orange-700"
            >
              Sample XRechnung
            </button>
            <button
              type="button"
              onClick={handleLoadBatchDemo}
              className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1.5 text-xs font-bold text-orange-800 hover:bg-orange-100"
            >
              Load 4-Invoice Batch Demo
            </button>

            <button
              type="button"
              onClick={() => setShowKeyDrawer((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                isPro
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {isPro ? 'Batch Pro Active' : `Batch Pro ${MONETIZATION.batchPro.priceLabel}`}
            </button>
          </div>
        </div>

        {/* License Activation Drawer */}
        {showKeyDrawer && (
          <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/70 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-800">
                  <Sparkles className="h-3.5 w-3.5" />
                  PackCrop Batch Pro — Shared Lifetime License ({MONETIZATION.batchPro.priceLabel})
                </p>
                <p className="mt-1 text-xs text-slate-700">
                  Single one-time key (up to 3 devices) unlocks <strong>unlimited PDF/XML batch audits</strong> &amp;{' '}
                  <strong>combined accounting CSV/JSON exports</strong> here <em>plus</em> unlimited SKU sorting &amp;
                  blank-page skipping on <a href="/crop" className="font-semibold underline">/crop</a>.
                </p>
              </div>
              {!isPro && (
                <button
                  type="button"
                  onClick={() => openCreemCheckout(MONETIZATION.batchPro.checkoutUrl)}
                  className="shrink-0 cursor-pointer rounded-lg bg-orange-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-orange-700"
                >
                  Buy Key ({MONETIZATION.batchPro.priceLabel} once) →
                </button>
              )}
            </div>

            {isPro && license ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs">
                <span className="font-semibold text-emerald-800">
                  Active key: <code>{license.key.slice(0, 6)}••••{license.key.slice(-4)}</code>
                </span>
                <button
                  type="button"
                  onClick={handleDeactivateKey}
                  className="font-semibold text-rose-700 hover:underline"
                >
                  Remove from this browser
                </button>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="Paste your Creem license key (e.g. PCROP-XXXX-XXXX)"
                  className="min-w-[240px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={keyBusy}
                  onClick={handleActivateKey}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {keyBusy ? 'Checking…' : 'Activate Key'}
                </button>
              </div>
            )}

            {keyError && <p className="mt-2 text-xs font-semibold text-rose-700">{keyError}</p>}
            {keyNotice && <p className="mt-2 text-xs font-semibold text-emerald-800">{keyNotice}</p>}
          </div>
        )}

        {/* Dropzone or XML Textarea */}
        {mode === 'files' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragOver
                ? 'border-orange-500 bg-orange-50'
                : 'border-slate-300 bg-slate-50 hover:border-orange-400 hover:bg-orange-50/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.xml,application/pdf,text/xml,application/xml"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <Upload className="h-8 w-8 text-orange-600" />
            <p className="mt-3 text-sm font-bold text-slate-900">
              {busy ? 'Scanning PDF streams & validating locally…' : 'Drop ZUGFeRD / Factur-X PDF/A-3 or XRechnung XML files'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              100% browser-local (GDPR-safe, zero upload). Free for single files &amp; up to {FREE_BATCH_LIMIT} files per batch;{' '}
              {isPro ? 'unlimited batch mode unlocked.' : `unlock unlimited batches with ${MONETIZATION.batchPro.priceLabel} Batch Pro.`}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Extracts uncompressed &amp; zlib FlateDecode embedded XML while skipping non-invoice attachments
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <textarea
              value={xmlInput}
              onChange={(e) => setXmlInput(e.target.value)}
              rows={9}
              placeholder="Paste raw CrossIndustryInvoice (ZUGFeRD / Factur-X) or UBL 2.1 Invoice / CreditNote (XRechnung / Peppol BIS 3.0) XML here…"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Runs directly in memory — invoice data never leaves your browser tab.
              </span>
              <button
                type="button"
                onClick={() => handleValidatePastedXml()}
                className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-orange-700"
              >
                Validate XML Locally →
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <p className="mt-3 text-xs font-medium text-slate-700">{statusMsg}</p>
        )}
      </div>

      {/* Results Area */}
      {results.length > 0 && (
        <div className="space-y-4">
          {/* Batch Summary & Exports */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-800">
                Total: {summaryStats.total}
              </span>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
                PASS: {summaryStats.passed}
              </span>
              <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-800">
                FAIL: {summaryStats.failed}
              </span>
              {summaryStats.notEval > 0 && (
                <span className="rounded-lg bg-slate-200 px-2.5 py-1 text-slate-700">
                  Not Evaluated: {summaryStats.notEval}
                </span>
              )}
              {cappedCount > 0 && (
                <span className="rounded-lg bg-orange-100 px-2.5 py-1 text-orange-800">
                  +{cappedCount} paused (Pro)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportBatchSummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {!isPro && results.length > 1 ? <Lock className="h-3.5 w-3.5 text-orange-600" /> : <FileSpreadsheet className="h-3.5 w-3.5" />}
                Summary CSV
              </button>
              <button
                type="button"
                onClick={handleExportBatchLines}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {!isPro && results.length > 1 ? <Lock className="h-3.5 w-3.5 text-orange-600" /> : <Download className="h-3.5 w-3.5" />}
                Line Items CSV
              </button>
              <button
                type="button"
                onClick={handleExportBatchJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                {!isPro && results.length > 1 ? <Lock className="h-3.5 w-3.5 text-orange-600" /> : <Download className="h-3.5 w-3.5" />}
                JSON Report
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                title="Clear results"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          {/* Batch Table (if multiple files) */}
          {results.length > 1 && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Source</th>
                    <th className="px-3 py-2.5">Extraction</th>
                    <th className="px-3 py-2.5">Conformance</th>
                    <th className="px-3 py-2.5">Format / Profile</th>
                    <th className="px-3 py-2.5">Invoice #</th>
                    <th className="px-3 py-2.5 text-right">Gross Total</th>
                    <th className="px-3 py-2.5 text-right">Errors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r, idx) => (
                    <tr
                      key={`${r.source}-${idx}`}
                      onClick={() => setSelectedIdx(idx)}
                      className={`cursor-pointer transition ${
                        idx === selectedIdx ? 'bg-orange-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-semibold text-slate-900">{r.source}</td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${extractionBadgeClasses(r.extractionStatus)}`}>
                          {r.extractionStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${conformanceBadgeClasses(r.conformanceStatus)}`}>
                          {r.conformanceStatus}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{r.format ? `${r.format} · ${r.profile}` : '—'}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-800">{r.invoiceNumber || '—'}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-800">{fmtAmount(r.grossTotal, r.currency)}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-slate-700">{r.errorCount ?? (r.error ? 1 : 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Selected Invoice Detail */}
          {selected && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{selected.source}</p>
                  <h3 className="mt-1 flex items-center gap-2 text-lg font-bold text-slate-900">
                    {selected.conformanceStatus === 'PASS' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : selected.conformanceStatus === 'FAIL' ? (
                      <XCircle className="h-5 w-5 text-rose-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                    )}
                    {selected.invoiceNumber ? `Invoice ${selected.invoiceNumber}` : 'Extraction Report'}
                  </h3>
                  {selected.format && (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {selected.format} ({selected.profile}) • Syntax: <strong>{selected.syntax}</strong> • Issued:{' '}
                      <strong>{selected.issueDate || '—'}</strong>
                    </p>
                  )}
                </div>

                {/* Decoupled Boundary Badges */}
                <div className="flex flex-wrap gap-2">
                  <div className="text-right">
                    <span className="block text-[10px] font-semibold uppercase text-slate-400">Extraction Boundary</span>
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${extractionBadgeClasses(selected.extractionStatus)}`}>
                      {selected.extractionStatus}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-semibold uppercase text-slate-400">EN 16931 Conformance</span>
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${conformanceBadgeClasses(selected.conformanceStatus)}`}>
                      {selected.conformanceStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* PDF Extraction Metadata */}
              {selected.extraction.inputType === 'pdf' && (
                <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-4">
                  <div>
                    <span className="text-slate-500">Streams scanned:</span>{' '}
                    <strong>{selected.extraction.streamsScanned}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">XML streams:</span>{' '}
                    <strong>{selected.extraction.xmlStreamsFound}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Encoding:</span>{' '}
                    <strong>{selected.extraction.encoding || '—'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Non-invoice XML:</span>{' '}
                    <strong>
                      {selected.extraction.nonInvoiceXmlRoots.length > 0
                        ? selected.extraction.nonInvoiceXmlRoots.join(', ')
                        : 'None'}
                    </strong>
                  </div>
                </div>
              )}

              {selected.error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-900">
                  <strong>Extraction / Parse Error:</strong> {selected.error}
                </div>
              )}

              {/* Validation Errors & Warnings */}
              {((selected.errors && selected.errors.length > 0) || (selected.warnings && selected.warnings.length > 0)) && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Rule Diagnostics ({selected.errorCount ?? 0} errors, {selected.warningCount ?? 0} warnings)
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Level</th>
                          <th className="px-3 py-2">Rule ID</th>
                          <th className="px-3 py-2">Field</th>
                          <th className="px-3 py-2">Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(selected.errors ?? []).map((err, i) => (
                          <tr key={`e-${i}`} className="bg-rose-50/40">
                            <td className="px-3 py-2 font-bold text-rose-700">ERROR</td>
                            <td className="px-3 py-2 font-mono font-semibold text-rose-900">{err.ruleId}</td>
                            <td className="px-3 py-2 font-mono text-slate-700">{err.field}</td>
                            <td className="px-3 py-2 text-slate-800">{err.message}</td>
                          </tr>
                        ))}
                        {(selected.warnings ?? []).map((warn, i) => (
                          <tr key={`w-${i}`} className="bg-amber-50/40">
                            <td className="px-3 py-2 font-bold text-amber-800">WARN</td>
                            <td className="px-3 py-2 font-mono font-semibold text-amber-900">{warn.ruleId}</td>
                            <td className="px-3 py-2 font-mono text-slate-700">{warn.field}</td>
                            <td className="px-3 py-2 text-slate-800">{warn.message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Parties & Monetary Totals */}
              {selected.seller && selected.buyer && selected.totals && (
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-slate-500">Seller</p>
                    <p className="mt-1.5 text-sm font-bold text-slate-900">{selected.seller.name || '—'}</p>
                    <p className="mt-1 text-slate-600">Country: <strong>{selected.seller.country || '—'}</strong></p>
                    <p className="text-slate-600">VAT ID: <strong className="font-mono">{selected.seller.vatId || selected.seller.taxNumber || '—'}</strong></p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider text-slate-500">Buyer</p>
                    <p className="mt-1.5 text-sm font-bold text-slate-900">{selected.buyer.name || '—'}</p>
                    <p className="mt-1 text-slate-600">Country: <strong>{selected.buyer.country || '—'}</strong></p>
                    <p className="text-slate-600">Buyer Ref (BT-10): <strong className="font-mono">{selected.buyerReference || '—'}</strong></p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-xs text-slate-100">
                    <p className="font-bold uppercase tracking-wider text-slate-400">Totals ({selected.currency || '—'})</p>
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between"><span>Net (BT-109):</span><span className="font-mono">{fmtAmount(selected.totals.taxBasisTotal, selected.currency)}</span></div>
                      <div className="flex justify-between"><span>VAT Total:</span><span className="font-mono">{fmtAmount(selected.totals.taxTotal, selected.currency)}</span></div>
                      <div className="flex justify-between border-t border-slate-700 pt-1 text-sm font-bold text-white"><span>Gross (BT-112):</span><span className="font-mono">{fmtAmount(selected.totals.grossTotal, selected.currency)}</span></div>
                      <div className="flex justify-between text-emerald-300"><span>Due Payable (BT-115):</span><span className="font-mono font-bold">{fmtAmount(selected.totals.duePayable, selected.currency)}</span></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tax Breakdown */}
              {selected.taxBreakdown && selected.taxBreakdown.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">VAT Breakdown</h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] text-slate-500">
                        <tr>
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2 text-right">Rate</th>
                          <th className="px-3 py-2 text-right">Tax Basis</th>
                          <th className="px-3 py-2 text-right">Tax Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selected.taxBreakdown.map((tb, i) => (
                          <tr key={i}>
                            <td className="px-3 py-2 font-mono">{tb.typeCode} / {tb.categoryCode || '—'}</td>
                            <td className="px-3 py-2 text-right font-mono">{tb.rate !== null ? `${tb.rate}%` : '—'}</td>
                            <td className="px-3 py-2 text-right font-mono">{fmtAmount(tb.basisAmount, selected.currency)}</td>
                            <td className="px-3 py-2 text-right font-mono font-semibold">{fmtAmount(tb.taxAmount, selected.currency)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Line Items */}
              {selected.lineItems && selected.lineItems.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Line Items ({selected.lineItems.length})
                    </h4>
                    <div className="flex gap-2">
                      {selected.csvLineItems && (
                        <button
                          type="button"
                          onClick={() => downloadBlob(selected.csvLineItems!, `${selected.invoiceNumber || 'invoice'}-lines.csv`, 'text/csv;charset=utf-8')}
                          className="text-xs font-semibold text-orange-700 hover:underline"
                        >
                          Download CSV
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadBlob(JSON.stringify(selected, null, 2), `${selected.invoiceNumber || 'invoice'}.json`, 'application/json;charset=utf-8')}
                        className="text-xs font-semibold text-slate-700 hover:underline"
                      >
                        Download JSON
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] text-slate-500">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Description</th>
                          <th className="px-3 py-2 text-right">Qty</th>
                          <th className="px-3 py-2 text-right">Unit Price</th>
                          <th className="px-3 py-2 text-right">Line Total</th>
                          <th className="px-3 py-2 text-right">VAT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selected.lineItems.map((it, i) => (
                          <tr key={i}>
                            <td className="px-3 py-2 font-mono text-slate-500">{it.lineId}</td>
                            <td className="px-3 py-2 font-medium text-slate-900">{it.description || '—'}</td>
                            <td className="px-3 py-2 text-right font-mono">{it.quantity ?? '—'} {it.unitCode}</td>
                            <td className="px-3 py-2 text-right font-mono">{fmtAmount(it.unitPrice)}</td>
                            <td className="px-3 py-2 text-right font-mono font-semibold">{fmtAmount(it.lineTotal)}</td>
                            <td className="px-3 py-2 text-right font-mono">{it.vatCategory} {it.vatRate !== null ? `${it.vatRate}%` : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
