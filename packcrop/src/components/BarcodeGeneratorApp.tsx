import React, { useMemo, useState } from 'react';
import {
  Barcode,
  Download,
  List,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BARCODE_FORMATS,
  barcodeToSvg,
  encodeBarcode,
  generateBarcodePdf,
  getBarcodeFormatSpec,
  parseBatchCsv,
  type BarcodeItem,
  type BarcodeLabelFormat,
  type BarcodeSymbology,
} from '../lib/barcodeGen';

interface Props {
  initialSymbology?: BarcodeSymbology;
  initialFormat?: BarcodeLabelFormat;
  initialPreset?: 'fnsku' | 'warehouse' | 'retail';
}

const SAMPLE_PRESETS = {
  fnsku: {
    symbology: 'code128' as BarcodeSymbology,
    code: 'X001PC94DEMO',
    title: 'PackCrop 4x6 Thermal Roll (2-Pk)',
    note: 'New',
    qty: 6,
    csv: `Code,Title,Note,Qty
X001PC94DEMO,PackCrop 4x6 Thermal Labels,New,4
X002PC88FANF,Fanfold 4x6 Label Stack 1000,New,3
X003PC5160SH,Avery 5160 Compatible 30-Up,New,5`,
  },
  warehouse: {
    symbology: 'code39' as BarcodeSymbology,
    code: 'BIN-A04-S2',
    title: 'Aisle A • Bay 04',
    note: 'Shelf Level 2',
    qty: 4,
    csv: `Code,Title,Note,Qty
BIN-A01-S1,Aisle A Bay 01,Bottom Shelf,2
BIN-A01-S2,Aisle A Bay 01,Middle Shelf,2
BIN-A02-S1,Aisle A Bay 02,Bottom Shelf,2
BIN-B01-S1,Aisle B Bay 01,Fast Movers,2`,
  },
  retail: {
    symbology: 'upca' as BarcodeSymbology,
    code: '03600029145',
    title: 'Soy Candle — Cedar & Pine',
    note: '8 oz / 226 g',
    qty: 10,
    csv: `Code,Title,Note,Qty
03600029145,Soy Candle Cedar Pine,8 oz,5
01234567890,Ceramic Mug Matte White,12 oz,5`,
  },
};

const SYMBOLOGY_OPTIONS: Array<{ id: BarcodeSymbology; label: string; hint: string }> = [
  { id: 'code128', label: 'Code 128B', hint: 'Amazon FNSKU, SKUs, shipping IDs' },
  { id: 'code39', label: 'Code 39', hint: 'Warehouse bins, racks, assets' },
  { id: 'upca', label: 'UPC-A (11/12 digits)', hint: 'US/CA retail (auto check digit)' },
  { id: 'ean13', label: 'EAN-13 (12/13 digits)', hint: 'EU/Global retail (auto check digit)' },
];

export default function BarcodeGeneratorApp({
  initialSymbology,
  initialFormat = 'thermal-2.25x1.25',
  initialPreset = 'fnsku',
}: Props) {
  const preset = SAMPLE_PRESETS[initialPreset] ?? SAMPLE_PRESETS.fnsku;
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [symbology, setSymbology] = useState<BarcodeSymbology>(
    initialSymbology ?? preset.symbology
  );
  const [format, setFormat] = useState<BarcodeLabelFormat>(initialFormat);
  const [showText, setShowText] = useState(true);

  const [singleCode, setSingleCode] = useState(preset.code);
  const [singleTitle, setSingleTitle] = useState(preset.title);
  const [singleNote, setSingleNote] = useState(preset.note);
  const [singleQty, setSingleQty] = useState(preset.qty);
  const [csvText, setCsvText] = useState(preset.csv);
  const [skippedSlots, setSkippedSlots] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const spec = getBarcodeFormatSpec(format);
  const slotsPerSheet = spec.cols * spec.rows;

  const items: BarcodeItem[] = useMemo(() => {
    if (mode === 'single') {
      return singleCode.trim()
        ? [
            {
              code: singleCode.trim(),
              title: singleTitle.trim(),
              note: singleNote.trim(),
              qty: Math.max(1, Math.min(500, singleQty || 1)),
            },
          ]
        : [];
    }
    return parseBatchCsv(csvText);
  }, [mode, singleCode, singleTitle, singleNote, singleQty, csvText]);

  const totalLabels = useMemo(
    () => items.reduce((sum, it) => sum + it.qty, 0),
    [items]
  );

  const preview = useMemo(() => {
    const first = items[0]?.code;
    if (!first) return { svg: '', error: 'Enter a barcode value to preview.', normalized: '' };
    try {
      const encoded = encodeBarcode(symbology, first);
      return {
        svg: barcodeToSvg(encoded, { barHeight: 74, moduleWidth: 2, showText }),
        error: '',
        normalized: encoded.normalizedValue,
      };
    } catch (err) {
      return {
        svg: '',
        error: err instanceof Error ? err.message : 'Invalid barcode value.',
        normalized: '',
      };
    }
  }, [items, symbology, showText]);

  const toggleSlot = (idx: number) => {
    setSkippedSlots((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const applySample = (key: 'fnsku' | 'warehouse' | 'retail') => {
    const s = SAMPLE_PRESETS[key];
    setSymbology(s.symbology);
    setSingleCode(s.code);
    setSingleTitle(s.title);
    setSingleNote(s.note);
    setSingleQty(s.qty);
    setCsvText(s.csv);
    setPdfError('');
  };

  const handleDownloadPdf = async () => {
    setBusy(true);
    setPdfError('');
    try {
      const { bytes, totalLabels: count } = await generateBarcodePdf(items, {
        symbology,
        format,
        showText,
        skippedSlots: spec.kind === 'sheet' ? skippedSlots : [],
      });
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `packcrop-${symbology}-${format}-${count}labels.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to generate barcode PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Inputs */}
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('single')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'single' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Barcode className="h-3.5 w-3.5 text-orange-600" />
              Single SKU
            </button>
            <button
              type="button"
              onClick={() => setMode('batch')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                mode === 'batch' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <List className="h-3.5 w-3.5 text-orange-600" />
              Batch CSV
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Sparkles className="h-3 w-3" /> Samples:
            </span>
            {(['fnsku', 'warehouse', 'retail'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => applySample(k)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold capitalize text-slate-700 hover:border-orange-400"
              >
                {k === 'fnsku' ? 'FBA FNSKU' : k === 'warehouse' ? 'Bin Rack' : 'UPC Retail'}
              </button>
            ))}
          </div>
        </div>

        {/* Symbology */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Barcode Standard
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {SYMBOLOGY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSymbology(opt.id)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  symbology === opt.id
                    ? 'border-orange-500 bg-orange-50 text-orange-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="text-[11px] text-slate-500">{opt.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {mode === 'single' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Barcode Value (FNSKU / SKU / UPC / EAN)
              </label>
              <input
                type="text"
                value={singleCode}
                onChange={(e) => setSingleCode(e.target.value)}
                placeholder="e.g. X001ABC123"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Top Title (optional)
              </label>
              <input
                type="text"
                value={singleTitle}
                onChange={(e) => setSingleTitle(e.target.value)}
                placeholder="Product name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Bottom Note (optional)
              </label>
              <input
                type="text"
                value={singleNote}
                onChange={(e) => setSingleNote(e.target.value)}
                placeholder="New / Size / Shelf"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Quantity</label>
              <input
                type="number"
                min={1}
                max={500}
                value={singleQty}
                onChange={(e) => setSingleQty(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={(e) => setShowText(e.target.checked)}
                  className="h-4 w-4 accent-orange-600"
                />
                Print human-readable text below bars
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Batch CSV / TSV Lines (<code>Code, Title, Note, Qty</code>)
            </label>
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              rows={7}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs leading-relaxed text-slate-800"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Parsed <strong>{items.length}</strong> unique SKUs •{' '}
                <strong>{totalLabels}</strong> total labels (up to 1,000 per PDF)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={showText}
                  onChange={(e) => setShowText(e.target.checked)}
                  className="h-4 w-4 accent-orange-600"
                />
                Show text
              </label>
            </div>
          </div>
        )}

        {/* Format */}
        <div>
          <label
            htmlFor="barcode-format-select"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Output Label Size / Sticker Sheet
          </label>
          <select
            id="barcode-format-select"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value as BarcodeLabelFormat);
              setSkippedSlots([]);
            }}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
          >
            {BARCODE_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Interactive Skip Slots Grid for sheet formats */}
        {spec.kind === 'sheet' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  Partial Sheet Saver — Click Used Slots on Sheet 1 to Skip
                </h3>
                <p className="text-[11px] text-slate-500">
                  {skippedSlots.length} skipped • Overflow flows automatically to fresh sheets.
                </p>
              </div>
              {skippedSlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSkippedSlots([])}
                  className="text-xs font-semibold text-orange-700 hover:underline"
                >
                  Clear skipped
                </button>
              )}
            </div>
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: slotsPerSheet }, (_, idx) => {
                const isSkipped = skippedSlots.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleSlot(idx)}
                    className={`rounded border py-1 text-[10px] font-bold tabular-nums transition ${
                      isSkipped
                        ? 'border-slate-300 bg-slate-200 text-slate-400 line-through'
                        : 'border-emerald-300 bg-white text-emerald-800 hover:border-orange-400'
                    }`}
                    title={isSkipped ? 'Skipped (used)' : 'Active slot'}
                  >
                    {isSkipped ? 'USED' : idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right: Live SVG Preview & Export */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            100% vector PDF barcodes — razor-sharp at 203, 300 &amp; 600 DPI.
          </div>

          <div className="surface-grid flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-5 text-center">
            {preview.error ? (
              <p className="text-xs font-semibold text-red-600">{preview.error}</p>
            ) : (
              <>
                {items[0]?.title && (
                  <div className="mb-1 text-xs font-bold text-slate-900">{items[0].title}</div>
                )}
                <div
                  className="max-w-full overflow-x-auto"
                  dangerouslySetInnerHTML={{ __html: preview.svg }}
                />
                {items[0]?.note && (
                  <div className="mt-1 text-[11px] font-medium text-slate-500">{items[0].note}</div>
                )}
                {preview.normalized && preview.normalized !== items[0]?.code && (
                  <div className="mt-2 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                    Auto check digit applied: {preview.normalized}
                  </div>
                )}
              </>
            )}
          </div>

          {pdfError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {pdfError}
            </div>
          )}

          <button
            type="button"
            disabled={busy || Boolean(preview.error) || totalLabels === 0}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {busy
              ? 'Generating Vector PDF...'
              : `Download Vector PDF (${totalLabels} Label${totalLabels === 1 ? '' : 's'})`}
          </button>

          <p className="text-center text-[11px] text-slate-500">
            Print at <strong>100% / Actual Size</strong> with zero page scaling so scanners read every bar cleanly.
          </p>
        </div>
      </div>
    </div>
  );
}
