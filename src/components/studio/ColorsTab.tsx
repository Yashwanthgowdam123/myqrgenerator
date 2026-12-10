import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { COLOR_PRESETS, DEFAULT_DESIGN } from '../../data/defaultDesign';
import type { GradientStop, GradientType, QRDesignConfig } from '../../types/qr';
import { getContrastRatio } from '../../utils/qrMatrix';
import { ColorInputControl } from './ColorInputControl';

interface ColorsTabProps {
  design: QRDesignConfig;
  recentColors: string[];
  onChange: (next: QRDesignConfig) => void;
  onTrackRecentColor: (hex: string) => void;
}

export function ColorsTab({
  design,
  recentColors,
  onChange,
  onTrackRecentColor,
}: ColorsTabProps) {
  const effectiveBg =
    design.bgType === 'transparent' ? '#FFFFFF' : design.quietZoneColor || design.bgColor;
  const contrast = getContrastRatio(design.fgColor, effectiveBg);
  const contrastLabel =
    contrast >= 7
      ? 'Excellent contrast'
      : contrast >= 4.5
        ? 'Good scannability'
        : 'Low contrast — darken ink or lighten quiet zone';

  const stops: GradientStop[] =
    design.fgGradientStops && design.fgGradientStops.length >= 2
      ? design.fgGradientStops
      : [
          { offset: 0, color: design.fgColor },
          { offset: 100, color: design.gradientEndColor || '#2563EB' },
        ];

  const updateFillType = (fgFillType: GradientType) => {
    onChange({
      ...design,
      fgFillType,
      useGradient: fgFillType !== 'solid',
    });
  };

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    const nextStops = stops.map((s, i) => (i === index ? { ...s, ...patch } : s));
    const sorted = [...nextStops].sort((a, b) => a.offset - b.offset);
    if (patch.color) onTrackRecentColor(patch.color);
    onChange({
      ...design,
      fgColor: sorted[0]?.color || design.fgColor,
      gradientEndColor: sorted[sorted.length - 1]?.color || design.gradientEndColor,
      fgGradientStops: sorted,
    });
  };

  const addStop = () => {
    if (stops.length >= 4) return;
    const midOffset = 50;
    const nextStops = [...stops, { offset: midOffset, color: '#2563EB' }].sort(
      (a, b) => a.offset - b.offset
    );
    onChange({ ...design, fgGradientStops: nextStops });
  };

  const removeStop = (index: number) => {
    if (stops.length <= 2) return;
    const nextStops = stops.filter((_, i) => i !== index);
    onChange({
      ...design,
      fgGradientStops: nextStops,
      fgColor: nextStops[0]?.color || design.fgColor,
      gradientEndColor: nextStops[nextStops.length - 1]?.color || design.gradientEndColor,
    });
  };

  const resetColors = () => {
    onChange({
      ...design,
      fgColor: DEFAULT_DESIGN.fgColor,
      fgFillType: DEFAULT_DESIGN.fgFillType,
      fgGradientStops: DEFAULT_DESIGN.fgGradientStops,
      fgGradientAngle: DEFAULT_DESIGN.fgGradientAngle,
      useGradient: DEFAULT_DESIGN.useGradient,
      gradientEndColor: DEFAULT_DESIGN.gradientEndColor,
      gradientAngle: DEFAULT_DESIGN.gradientAngle,
      stickerColor: DEFAULT_DESIGN.stickerColor,
      stickerSecondaryColor: DEFAULT_DESIGN.stickerSecondaryColor,
      eyeColor: DEFAULT_DESIGN.eyeColor,
      innerEyeColor: DEFAULT_DESIGN.innerEyeColor,
      quietZoneColor: DEFAULT_DESIGN.quietZoneColor,
    });
  };

  return (
    <div className="space-y-5">
      {/* Named Color Presets */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Curated Palettes
          </span>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 tabular-nums">
              Contrast: <strong className={contrast < 4.5 ? 'text-red-600' : 'text-slate-800'}>{contrast}:1</strong> · {contrastLabel}
            </span>
            <button
              type="button"
              onClick={resetColors}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  ...design,
                  fgColor: preset.fgColor,
                  fgFillType: preset.fgFillType,
                  fgGradientStops: preset.fgGradientStops,
                  fgGradientAngle: preset.fgGradientAngle,
                  useGradient: preset.fgFillType !== 'solid',
                  gradientEndColor: preset.fgGradientStops[preset.fgGradientStops.length - 1]?.color || preset.fgColor,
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
                  bgColor: preset.bgColor,
                  quietZoneColor: preset.quietZoneColor,
                })
              }
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-blue-500 hover:bg-slate-50"
            >
              <span
                className="h-6 w-6 shrink-0 rounded-md border border-slate-200"
                style={{
                  background:
                    preset.fgFillType === 'solid'
                      ? preset.fgColor
                      : `linear-gradient(135deg, ${preset.fgGradientStops.map((s) => s.color).join(', ')})`,
                }}
              />
              <span className="truncate text-[11px] font-semibold text-slate-800">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Module Fill Engine */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Data Module Ink Mode
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            {([
              { id: 'solid', label: 'Solid' },
              { id: 'linear', label: 'Linear Gradient' },
              { id: 'radial', label: 'Radial Gradient' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateFillType(m.id)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  design.fgFillType === m.id
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {design.fgFillType === 'solid' ? (
          <ColorInputControl
            label="Data Module Ink"
            value={design.fgColor}
            recentColors={recentColors}
            onChange={(hex) => {
              onTrackRecentColor(hex);
              onChange({
                ...design,
                fgColor: hex,
                fgGradientStops: [
                  { offset: 0, color: hex },
                  stops[1] || { offset: 100, color: '#2563EB' },
                ],
              });
            }}
          />
        ) : (
          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Gradient Stops ({stops.length}/4)
              </span>
              <div className="flex items-center gap-3">
                {design.fgFillType === 'linear' && (
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <span>Angle</span>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={design.fgGradientAngle}
                      onChange={(e) => {
                        const angle = Number(e.target.value);
                        onChange({
                          ...design,
                          fgGradientAngle: angle,
                          gradientAngle: angle,
                        });
                      }}
                      className="w-24 accent-blue-600"
                    />
                    <span className="w-9 font-mono text-xs tabular-nums">{design.fgGradientAngle}°</span>
                  </label>
                )}
                {stops.length < 4 && (
                  <button
                    type="button"
                    onClick={addStop}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    <Plus className="h-3 w-3" />
                    Add Stop
                  </button>
                )}
              </div>
            </div>

            {/* Gradient preview strip */}
            <div
              className="h-3 w-full rounded-md border border-slate-200"
              style={{
                background:
                  design.fgFillType === 'radial'
                    ? `radial-gradient(circle, ${stops.map((s) => `${s.color} ${s.offset}%`).join(', ')})`
                    : `linear-gradient(${design.fgGradientAngle}deg, ${stops.map((s) => `${s.color} ${s.offset}%`).join(', ')})`,
              }}
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {stops.map((stop, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-md border border-slate-200 bg-white p-2"
                >
                  <input
                    type="color"
                    value={stop.color}
                    onChange={(e) => updateStop(idx, { color: e.target.value })}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={stop.color}
                    onChange={(e) => {
                      if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                        updateStop(idx, { color: e.target.value.toUpperCase() });
                      }
                    }}
                    className="w-20 rounded border border-slate-200 px-1.5 py-1 font-mono text-[11px] uppercase"
                  />
                  <div className="flex flex-1 items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={stop.offset}
                      onChange={(e) =>
                        updateStop(idx, {
                          offset: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-12 rounded border border-slate-200 px-1.5 py-1 text-right text-xs tabular-nums"
                    />
                    <span className="text-[11px] text-slate-400">%</span>
                  </div>
                  {stops.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeStop(idx)}
                      title="Remove stop"
                      className="rounded p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Independent Frame & Quiet Zone Color Controls */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <ColorInputControl
          label="Frame Primary Color"
          value={design.stickerColor}
          recentColors={recentColors}
          onChange={(hex) => {
            onTrackRecentColor(hex);
            onChange({ ...design, stickerColor: hex });
          }}
        />
        <ColorInputControl
          label="Frame Accent Color"
          value={design.stickerSecondaryColor}
          recentColors={recentColors}
          onChange={(hex) => {
            onTrackRecentColor(hex);
            onChange({ ...design, stickerSecondaryColor: hex });
          }}
        />
      </div>
    </div>
  );
}
