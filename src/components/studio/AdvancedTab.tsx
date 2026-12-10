import { RotateCcw } from 'lucide-react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import type {
  CtaAlign,
  CtaFontFamily,
  CtaIcon,
  CtaPosition,
  ErrorCorrection,
  FrameShadow,
  QRDesignConfig,
} from '../../types/qr';

interface AdvancedTabProps {
  design: QRDesignConfig;
  onChange: (next: QRDesignConfig) => void;
}

const FONT_FAMILIES: CtaFontFamily[] = ['Manrope', 'Inter', 'Georgia', 'JetBrains Mono', 'Oswald'];
const CTA_ICONS: Array<{ id: CtaIcon; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'scan', label: 'Scan' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'spark', label: 'Spark' },
  { id: 'card', label: 'Card' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'heart', label: 'Heart' },
  { id: 'star', label: 'Star' },
  { id: 'pin', label: 'Pin' },
];

export function AdvancedTab({ design, onChange }: AdvancedTabProps) {
  const resetFrameAndTypography = () => {
    onChange({
      ...design,
      frameThickness: DEFAULT_DESIGN.frameThickness,
      frameBorderRadius: DEFAULT_DESIGN.frameBorderRadius,
      framePadding: DEFAULT_DESIGN.framePadding,
      frameShadow: DEFAULT_DESIGN.frameShadow,
      ctaFontFamily: DEFAULT_DESIGN.ctaFontFamily,
      ctaFontSize: DEFAULT_DESIGN.ctaFontSize,
      ctaFontWeight: DEFAULT_DESIGN.ctaFontWeight,
      ctaLetterSpacing: DEFAULT_DESIGN.ctaLetterSpacing,
      ctaAlign: DEFAULT_DESIGN.ctaAlign,
      ctaPosition: DEFAULT_DESIGN.ctaPosition,
      ctaIcon: DEFAULT_DESIGN.ctaIcon,
      quietZoneModules: DEFAULT_DESIGN.quietZoneModules,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Frame Geometry &amp; Typography Editor
          </span>
          <p className="text-[11px] text-slate-500">
            Fine-tune border thickness, shadow, typography, CTA placement, and technical QR tolerances
          </p>
        </div>
        <button
          type="button"
          onClick={resetFrameAndTypography}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Typography
        </button>
      </div>

      {/* Frame Geometry Sliders */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-semibold text-slate-700">Frame Thickness</span>
            <span className="font-mono text-slate-600 tabular-nums">{design.frameThickness}px</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={design.frameThickness}
            onChange={(e) => onChange({ ...design, frameThickness: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-semibold text-slate-700">Border Radius</span>
            <span className="font-mono text-slate-600 tabular-nums">{design.frameBorderRadius}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={36}
            value={design.frameBorderRadius}
            onChange={(e) => onChange({ ...design, frameBorderRadius: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-semibold text-slate-700">Frame Padding</span>
            <span className="font-mono text-slate-600 tabular-nums">{design.framePadding}px</span>
          </div>
          <input
            type="range"
            min={8}
            max={32}
            value={design.framePadding}
            onChange={(e) => onChange({ ...design, framePadding: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      {/* Shadow + CTA Position + CTA Alignment */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">Frame Shadow</span>
          <div className="grid grid-cols-4 gap-1 rounded-md border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
            {(['none', 'soft', 'medium', 'hard'] as FrameShadow[]).map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => onChange({ ...design, frameShadow: sh })}
                className={`rounded py-1 capitalize ${
                  design.frameShadow === sh ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                {sh}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">CTA Position</span>
          <div className="grid grid-cols-5 gap-1 rounded-md border border-slate-200 bg-white p-0.5 text-[10px] font-semibold">
            {(['auto', 'top', 'bottom', 'left', 'right'] as CtaPosition[]).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => onChange({ ...design, ctaPosition: pos })}
                className={`rounded py-1 capitalize ${
                  design.ctaPosition === pos ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">Text Alignment</span>
          <div className="grid grid-cols-3 gap-1 rounded-md border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
            {(['left', 'center', 'right'] as CtaAlign[]).map((al) => (
              <button
                key={al}
                type="button"
                onClick={() => onChange({ ...design, ctaAlign: al })}
                className={`rounded py-1 capitalize ${
                  design.ctaAlign === al ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                {al}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Typography Details */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">CTA Headline</label>
            <input
              type="text"
              maxLength={22}
              value={design.stickerLabel}
              onChange={(e) => onChange({ ...design, stickerLabel: e.target.value })}
              placeholder="SCAN ME"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Optional Subtitle</label>
            <input
              type="text"
              maxLength={28}
              value={design.stickerSubtitle}
              onChange={(e) => onChange({ ...design, stickerSubtitle: e.target.value })}
              placeholder="Optional secondary line"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Font Family</label>
            <select
              value={design.ctaFontFamily}
              onChange={(e) => onChange({ ...design, ctaFontFamily: e.target.value as CtaFontFamily })}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Weight</label>
            <select
              value={design.ctaFontWeight}
              onChange={(e) =>
                onChange({ ...design, ctaFontWeight: Number(e.target.value) as 600 | 700 | 800 })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value={600}>600 Semibold</option>
              <option value={700}>700 Bold</option>
              <option value={800}>800 Extrabold</option>
            </select>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="font-semibold text-slate-700">Size</span>
              <span className="font-mono tabular-nums">{design.ctaFontSize}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={28}
              value={design.ctaFontSize}
              onChange={(e) => onChange({ ...design, ctaFontSize: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="font-semibold text-slate-700">Tracking</span>
              <span className="font-mono tabular-nums">{design.ctaLetterSpacing}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={4}
              step={0.5}
              value={design.ctaLetterSpacing}
              onChange={(e) => onChange({ ...design, ctaLetterSpacing: Number(e.target.value) })}
              className="w-full accent-blue-600"
            />
          </div>
        </div>

        {/* Decorative CTA Icon */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Decorative CTA Icon
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CTA_ICONS.map((ic) => (
              <button
                key={ic.id}
                type="button"
                onClick={() => onChange({ ...design, ctaIcon: ic.id })}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  design.ctaIcon === ic.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {ic.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Technical QR Encoding Parameters */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Error Correction Level
          </span>
          <div className="grid grid-cols-4 gap-1 rounded-md border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {(['L', 'M', 'Q', 'H'] as ErrorCorrection[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onChange({ ...design, errorCorrection: lvl })}
                className={`rounded py-1 tabular-nums ${
                  design.errorCorrection === lvl ? 'bg-blue-600 text-white' : 'text-slate-600'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="font-semibold text-slate-700">Quiet Zone Margin (Min 4 modules)</span>
            <span className="font-mono text-slate-700 tabular-nums">
              {design.quietZoneModules} modules
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={8}
            step={1}
            value={Math.max(4, design.quietZoneModules)}
            onChange={(e) => onChange({ ...design, quietZoneModules: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
        </div>
      </div>
    </div>
  );
}
