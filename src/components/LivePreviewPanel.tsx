import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Columns2,
  Copy,
  Download,
  Maximize2,
  Redo2,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COLOR_PRESETS, DEFAULT_DESIGN } from '../data/defaultDesign';
import { STICKER_LIBRARY } from '../data/stickerLibrary';
import type {
  BodyShape,
  EdgeShape,
  ErrorCorrection,
  InnerEyeShape,
  QRDesignConfig,
  QRMatrixData,
  QRValidationResult,
} from '../types/qr';
import {
  exportPrintPdf,
  type PrintSizePreset,
  type RasterFormat,
  renderSvgToRasterBlob,
} from '../utils/qrExporter';
import { getContrastRatio } from '../utils/qrMatrix';
import { buildQRSvgString } from '../utils/qrSvgBuilder';
import { validateRenderedQR } from '../utils/qrValidator';

interface LivePreviewPanelProps {
  matrix: QRMatrixData;
  encodedPayload: string;
  design: QRDesignConfig;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onDesignChange: (next: QRDesignConfig) => void;
  onSaveToHistory: () => void;
  onResetDesign: () => void;
}

type ExportFormat = 'png' | 'svg' | 'jpeg' | 'webp' | 'pdf';

const EC_LEVELS: Array<{ id: ErrorCorrection; label: string; pct: string }> = [
  { id: 'L', label: 'L', pct: '7%' },
  { id: 'M', label: 'M', pct: '15%' },
  { id: 'Q', label: 'Q', pct: '25%' },
  { id: 'H', label: 'H', pct: '30%' },
];

const RASTER_WIDTHS = [512, 1024, 2048, 4096, 8192];

const SAFE_RANDOM_BODIES: BodyShape[] = [
  'square',
  'rounded',
  'soft-square',
  'squircle',
  'dots',
  'diamond',
  'hexagon',
  'connected-dots',
  'liquid',
  'classy',
];

const SAFE_RANDOM_EDGES: EdgeShape[] = [
  'square',
  'rounded',
  'soft-square',
  'circle',
  'leaf-tl',
  'leaf-sym',
  'octagon',
  'cut-corner',
  'teardrop',
  'double-ring',
];

const SAFE_RANDOM_INNER: InnerEyeShape[] = ['auto', 'square', 'rounded', 'circle', 'diamond', 'leaf'];

const BASELINE_MONOCHROME: QRDesignConfig = {
  ...DEFAULT_DESIGN,
  stickerId: 'none',
  stickerLabel: '',
  fgColor: '#0F172A',
  fgFillType: 'solid',
  useGradient: false,
  syncEyeColor: true,
  bodyShape: 'square',
  edgeShape: 'square',
  innerEyeShape: 'square',
  bgType: 'solid',
  bgColor: '#FFFFFF',
  quietZoneColor: '#FFFFFF',
  logoId: 'none',
  customLogoDataUrl: null,
};

export function LivePreviewPanel({
  matrix,
  encodedPayload,
  design,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onDesignChange,
  onSaveToHistory,
  onResetDesign,
}: LivePreviewPanelProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [pixelWidth, setPixelWidth] = useState<number>(1024);
  const [pdfPreset, setPdfPreset] = useState<PrintSizePreset>('100x100');
  const [customWidthMm, setCustomWidthMm] = useState<number>(90);
  const [customHeightMm, setCustomHeightMm] = useState<number>(110);
  const [pdfDpi, setPdfDpi] = useState<150 | 300 | 600>(300);

  const [copiedState, setCopiedState] = useState<'none' | 'svg' | 'png' | 'json' | 'saved'>('none');
  const [exporting, setExporting] = useState(false);
  const [randomizing, setRandomizing] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [validation, setValidation] = useState<QRValidationResult | null>(null);
  const [validating, setValidating] = useState(false);

  const svgMarkup = useMemo(() => buildQRSvgString(matrix, design), [matrix, design]);
  const svgDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup]
  );

  const beforeDataUri = useMemo(() => {
    if (!showCompare) return '';
    const baseSvg = buildQRSvgString(matrix, {
      ...BASELINE_MONOCHROME,
      errorCorrection: design.errorCorrection,
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(baseSvg)}`;
  }, [showCompare, matrix, design.errorCorrection]);

  const effectiveBg =
    design.bgType === 'transparent' ? '#FFFFFF' : design.quietZoneColor || design.bgColor;
  const contrast = useMemo(
    () => getContrastRatio(design.fgColor, effectiveBg),
    [design.fgColor, effectiveBg]
  );

  // Debounced live QR decoding validation via jsQR
  useEffect(() => {
    let cancelled = false;
    setValidating(true);
    const timer = window.setTimeout(async () => {
      const res = await validateRenderedQR(matrix, design, encodedPayload);
      if (!cancelled) {
        setValidation(res);
        setValidating(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [matrix, design, encodedPayload]);

  // ESC closes fullscreen modal
  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenOpen]);

  const triggerFlash = (state: 'svg' | 'png' | 'json' | 'saved') => {
    setCopiedState(state);
    window.setTimeout(() => setCopiedState('none'), 1800);
  };

  const handleRandomValidDesign = async () => {
    if (matrix.error || randomizing) return;
    setRandomizing(true);
    try {
      for (let attempt = 0; attempt < 6; attempt++) {
        const preset = COLOR_PRESETS[Math.floor(Math.random() * COLOR_PRESETS.length)];
        const sticker = STICKER_LIBRARY[Math.floor(Math.random() * STICKER_LIBRARY.length)];
        const bodyShape = SAFE_RANDOM_BODIES[Math.floor(Math.random() * SAFE_RANDOM_BODIES.length)];
        const edgeShape = SAFE_RANDOM_EDGES[Math.floor(Math.random() * SAFE_RANDOM_EDGES.length)];
        const innerEyeShape = SAFE_RANDOM_INNER[Math.floor(Math.random() * SAFE_RANDOM_INNER.length)];

        const candidate: QRDesignConfig = {
          ...design,
          stickerId: sticker.id,
          stickerLabel: sticker.id === 'none' ? '' : sticker.defaultCta || 'SCAN ME',
          stickerSubtitle: '',
          fgColor: preset.fgColor,
          fgFillType: preset.fgFillType,
          fgGradientStops: preset.fgGradientStops,
          fgGradientAngle: preset.fgGradientAngle,
          useGradient: preset.fgFillType !== 'solid',
          gradientEndColor:
            preset.fgGradientStops[preset.fgGradientStops.length - 1]?.color || preset.fgColor,
          gradientAngle: preset.fgGradientAngle,
          eyeColor: preset.eyeColor,
          innerEyeColor: preset.innerEyeColor,
          eyeColorTL: preset.eyeColor,
          eyeColorTR: preset.eyeColor,
          eyeColorBL: preset.eyeColor,
          innerEyeColorTL: preset.innerEyeColor,
          innerEyeColorTR: preset.innerEyeColor,
          innerEyeColorBL: preset.innerEyeColor,
          stickerColor: preset.stickerColor,
          stickerSecondaryColor: preset.stickerSecondaryColor,
          bgType: 'solid',
          bgColor: preset.bgColor,
          quietZoneColor: preset.quietZoneColor,
          bodyShape,
          edgeShape,
          innerEyeShape,
          syncEyeColor: false,
          syncAllFinders: true,
        };

        const check = await validateRenderedQR(matrix, candidate, encodedPayload);
        if (check.decoded && check.matchesPayload) {
          onDesignChange(candidate);
          return;
        }
      }

      // Guaranteed safe fallback
      const fallback = COLOR_PRESETS[0];
      onDesignChange({
        ...DEFAULT_DESIGN,
        fgColor: fallback.fgColor,
        fgFillType: fallback.fgFillType,
        fgGradientStops: fallback.fgGradientStops,
        eyeColor: fallback.eyeColor,
        innerEyeColor: fallback.innerEyeColor,
        stickerColor: fallback.stickerColor,
        stickerSecondaryColor: fallback.stickerSecondaryColor,
        bgColor: fallback.bgColor,
        quietZoneColor: fallback.quietZoneColor,
      });
    } finally {
      setRandomizing(false);
    }
  };

  const handlePrimaryDownload = async () => {
    if (matrix.error) return;
    setExporting(true);
    try {
      if (exportFormat === 'svg') {
        const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `myqr-${Date.now()}.svg`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      const transparent = design.bgType === 'transparent';

      if (exportFormat === 'pdf') {
        await exportPrintPdf(
          svgMarkup,
          {
            preset: pdfPreset,
            customWidthMm,
            customHeightMm,
            dpi: pdfDpi,
          },
          transparent
        );
        return;
      }

      const { blob } = await renderSvgToRasterBlob(
        svgMarkup,
        pixelWidth,
        exportFormat as RasterFormat,
        transparent
      );
      const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `myqr-${pixelWidth}px-${Date.now()}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(svgMarkup);
      triggerFlash('svg');
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyPng = async () => {
    try {
      const { blob } = await renderSvgToRasterBlob(
        svgMarkup,
        1024,
        'png',
        design.bgType === 'transparent'
      );
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        triggerFlash('png');
      }
    } catch {
      await handleCopySvg();
    }
  };

  const handleCopyDesignSettings = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(design, null, 2));
      triggerFlash('json');
    } catch {
      // Clipboard blocked
    }
  };

  const handleSave = () => {
    onSaveToHistory();
    triggerFlash('saved');
  };

  const hasLogo =
    design.logoId !== 'none' &&
    (design.logoId !== 'custom' || Boolean(design.customLogoDataUrl));

  return (
    <aside className="studio-scroll rounded-xl border border-slate-200 bg-white p-5 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
      {/* Header + Smart Design Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Live Preview
          </h2>
          <p className="text-xs text-slate-500">
            Real-time vector render &amp; client-side decoder check
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={Boolean(matrix.error) || randomizing}
            onClick={handleRandomValidDesign}
            title="Generate random scannable design"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <Shuffle className="h-3.5 w-3.5 text-blue-600" />
            {randomizing ? 'Checking...' : 'Random'}
          </button>
          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            title="Compare Before / After"
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              showCompare
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            Compare
          </button>
          <button
            type="button"
            onClick={handleCopyDesignSettings}
            title="Copy design settings JSON"
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50"
          >
            {copiedState === 'json' ? (
              <Check className="h-3.5 w-3.5 text-blue-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            title="Fullscreen preview"
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetDesign}
            title="Reset entire design"
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Preview Canvas Stage (Single or Before/After) */}
      <div
        className="mt-4 flex min-h-[280px] items-center justify-center rounded-xl border border-slate-200/80 p-5"
        style={
          design.bgType === 'transparent'
            ? {
                backgroundImage:
                  'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                backgroundColor: '#f8fafc',
              }
            : { backgroundColor: '#F1F5F9' }
        }
      >
        {matrix.error ? (
          <div className="max-w-xs text-center">
            <p className="font-display text-sm font-bold text-red-600">Payload Too Long</p>
            <p className="mt-1 text-xs text-slate-600">{matrix.error}</p>
          </div>
        ) : showCompare ? (
          <div className="grid w-full grid-cols-2 gap-3">
            <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-white p-3">
              <span className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                Before (Classic)
              </span>
              <img
                src={beforeDataUri}
                alt="Baseline monochrome QR code"
                className="max-h-[200px] w-auto max-w-full"
              />
            </div>
            <div className="flex flex-col items-center rounded-lg border border-blue-200 bg-white p-3">
              <span className="mb-2 text-[10px] font-bold uppercase tracking-wide text-blue-600">
                After (Styled)
              </span>
              <img
                src={svgDataUri}
                alt="Styled custom QR code"
                className="max-h-[200px] w-auto max-w-full"
              />
            </div>
          </div>
        ) : (
          <img
            src={svgDataUri}
            alt="Live custom QR code preview"
            className="max-h-[280px] w-auto max-w-full drop-shadow-sm"
          />
        )}
      </div>

      {/* Quantitative Metrics Strip */}
      <div className="mt-3.5 grid grid-cols-4 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/70 py-2 text-center">
        <div>
          <div className="text-[10px] font-medium text-slate-500">Matrix</div>
          <div className="mt-0.5 font-display text-xs font-bold text-slate-900 tabular-nums">
            {matrix.size}×{matrix.size}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-medium text-slate-500">Payload</div>
          <div className="mt-0.5 font-display text-xs font-bold text-slate-900 tabular-nums">
            {matrix.byteLength} B
          </div>
        </div>
        <div>
          <div className="text-[10px] font-medium text-slate-500">Contrast</div>
          <div className="mt-0.5 font-display text-xs font-bold text-slate-900 tabular-nums">
            {contrast}:1
          </div>
        </div>
        <div>
          <div className="text-[10px] font-medium text-slate-500">Quiet Zone</div>
          <div className="mt-0.5 font-display text-xs font-bold text-slate-900 tabular-nums">
            {Math.max(4, design.quietZoneModules)} mod
          </div>
        </div>
      </div>

      {/* Real Client-Side QR Scan Validation Panel */}
      <div className="mt-3.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {validating ? (
              <span className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            ) : validation?.decoded && validation?.matchesPayload ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : validation?.decoded ? (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-red-600" />
            )}
            <span className="text-xs font-bold text-slate-900">
              {validating
                ? 'Testing scannability...'
                : validation?.decoded && validation?.matchesPayload
                  ? 'Scan Validation Passed'
                  : validation?.decoded
                    ? 'Decoded (Payload Mismatch)'
                    : 'Scan Validation Failed'}
            </span>
          </div>

          {validation && (
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {validation.quietZoneOk ? 'QZ OK' : 'QZ Transparent'} · Logo {validation.logoCoveragePercent}%
            </span>
          )}
        </div>

        {validation && validation.warnings.length > 0 && (
          <ul className="mt-2 space-y-1 border-t border-slate-200/80 pt-2 text-[11px] text-slate-700">
            {validation.warnings.map((w, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-amber-600" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-2 text-[10px] leading-snug text-slate-500">
          Verified locally by rasterizing the rendered SVG and decoding via jsQR. Software checks do not guarantee every physical camera or print surface — test prints with a smartphone before mass production.
        </p>
      </div>

      {/* Error Correction Quick Selector */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Error Correction</span>
          <span className="text-slate-500">
            {hasLogo ? 'H recommended for logos' : 'Damage tolerance'}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
          {EC_LEVELS.map((ec) => {
            const active = design.errorCorrection === ec.id;
            return (
              <button
                key={ec.id}
                type="button"
                onClick={() => onDesignChange({ ...design, errorCorrection: ec.id })}
                className={`rounded-md py-1 text-xs font-semibold tabular-nums transition-colors ${
                  active ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ec.label} ({ec.pct})
              </button>
            );
          })}
        </div>
      </div>

      {/* Export Engine Format + Resolution / Print DPI Controls */}
      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Export Format</span>
          <span className="text-[11px] text-slate-500">Vector, High-Res Raster, or Print PDF</span>
        </div>

        <div className="grid grid-cols-5 gap-1 rounded-lg bg-slate-100 p-1 text-xs font-bold">
          {(['png', 'svg', 'jpeg', 'webp', 'pdf'] as ExportFormat[]).map((fmt) => {
            const active = exportFormat === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setExportFormat(fmt)}
                className={`rounded-md py-1.5 uppercase transition-colors ${
                  active ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt === 'jpeg' ? 'JPG' : fmt}
              </button>
            );
          })}
        </div>

        {(exportFormat === 'png' || exportFormat === 'jpeg' || exportFormat === 'webp') && (
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium text-slate-600">Output Width</span>
              <span className="font-mono text-slate-600 tabular-nums">{pixelWidth} px</span>
            </div>
            <div className="grid grid-cols-5 gap-1 rounded-lg bg-slate-100 p-1">
              {RASTER_WIDTHS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setPixelWidth(w)}
                  className={`rounded py-1 text-[11px] font-semibold tabular-nums ${
                    pixelWidth === w ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {exportFormat === 'pdf' && (
          <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Print Sheet Size
                </label>
                <select
                  value={pdfPreset}
                  onChange={(e) => setPdfPreset(e.target.value as PrintSizePreset)}
                  className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900"
                >
                  <option value="50x50">50 × 50 mm Sticker</option>
                  <option value="80x80">80 × 80 mm Card</option>
                  <option value="100x100">100 × 100 mm Standee</option>
                  <option value="a4">A4 Poster Sheet</option>
                  <option value="letter">US Letter Sheet</option>
                  <option value="custom">Custom mm</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Print Resolution
                </label>
                <div className="grid grid-cols-3 gap-1 rounded-md border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
                  {([150, 300, 600] as const).map((dpi) => (
                    <button
                      key={dpi}
                      type="button"
                      onClick={() => setPdfDpi(dpi)}
                      className={`rounded py-1 tabular-nums ${
                        pdfDpi === dpi ? 'bg-blue-600 text-white' : 'text-slate-600'
                      }`}
                    >
                      {dpi}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {pdfPreset === 'custom' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] font-medium text-slate-600">
                  Width (mm)
                  <input
                    type="number"
                    min={25}
                    max={500}
                    value={customWidthMm}
                    onChange={(e) => setCustomWidthMm(Number(e.target.value) || 80)}
                    className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums"
                  />
                </label>
                <label className="text-[11px] font-medium text-slate-600">
                  Height (mm)
                  <input
                    type="number"
                    min={25}
                    max={500}
                    value={customHeightMm}
                    onChange={(e) => setCustomHeightMm(Number(e.target.value) || 80)}
                    className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={Boolean(matrix.error) || exporting}
          onClick={handlePrimaryDownload}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {exporting
            ? 'Preparing Export...'
            : exportFormat === 'svg'
              ? 'Download Vector SVG'
              : exportFormat === 'pdf'
                ? `Download Print PDF (${pdfDpi} DPI)`
                : `Download ${exportFormat === 'jpeg' ? 'JPG' : exportFormat.toUpperCase()} (${pixelWidth}px)`}
        </button>

        {/* Secondary Quick Actions */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={Boolean(matrix.error)}
            onClick={handleCopyPng}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copiedState === 'png' ? (
              <>
                <Check className="h-3.5 w-3.5 text-blue-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy PNG
              </>
            )}
          </button>

          <button
            type="button"
            disabled={Boolean(matrix.error)}
            onClick={handleCopySvg}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copiedState === 'svg' ? (
              <>
                <Check className="h-3.5 w-3.5 text-blue-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy SVG
              </>
            )}
          </button>

          <button
            type="button"
            disabled={Boolean(matrix.error)}
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copiedState === 'saved' ? (
              <>
                <Check className="h-3.5 w-3.5 text-blue-600" />
                Saved
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5 text-blue-600" />
                Save
              </>
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreenOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-6 backdrop-blur-xs"
          onClick={() => setFullscreenOpen(false)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-2xl flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex w-full items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Fullscreen QR Preview
                </h3>
                <p className="text-xs text-slate-500">
                  Point your smartphone camera here to verify real-world scannability
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Close fullscreen preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto rounded-xl bg-slate-100 p-8 w-full">
              <img
                src={svgDataUri}
                alt="Fullscreen QR code"
                className="max-h-[65vh] w-auto max-w-full"
              />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
