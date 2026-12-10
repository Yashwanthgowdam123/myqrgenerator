import { RotateCcw, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import type { BackgroundPattern, BackgroundType, QRDesignConfig } from '../../types/qr';
import { sanitizeSvgToDataUrl } from '../../utils/colorUtils';
import { ColorInputControl } from './ColorInputControl';

interface BackgroundTabProps {
  design: QRDesignConfig;
  recentColors: string[];
  onChange: (next: QRDesignConfig) => void;
  onTrackRecentColor: (hex: string) => void;
}

const BG_TYPES: Array<{ id: BackgroundType; label: string }> = [
  { id: 'solid', label: 'Solid' },
  { id: 'linear', label: 'Linear Gradient' },
  { id: 'radial', label: 'Radial Gradient' },
  { id: 'pattern', label: 'Pattern & Texture' },
  { id: 'image', label: 'Image Upload' },
  { id: 'transparent', label: 'Transparent' },
];

const PATTERNS: Array<{ id: BackgroundPattern; label: string }> = [
  { id: 'dots', label: 'Polka Dots' },
  { id: 'grid', label: 'Blueprint Grid' },
  { id: 'diagonal', label: 'Diagonal Stripe' },
  { id: 'marble', label: 'Marble Vein' },
  { id: 'paper', label: 'Archival Paper' },
  { id: 'waves', label: 'Soft Waves' },
  { id: 'hex', label: 'Hex Mesh' },
];

export function BackgroundTab({
  design,
  recentColors,
  onChange,
  onTrackRecentColor,
}: BackgroundTabProps) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.type) && !isSvg) {
      setUploadError('Please upload PNG, JPG, WebP, or SVG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Background image must be smaller than 5 MB.');
      return;
    }
    if (isSvg) {
      const sanitized = sanitizeSvgToDataUrl(await file.text());
      if (!sanitized) {
        setUploadError('Could not sanitize SVG image.');
        return;
      }
      onChange({ ...design, bgType: 'image', bgImageDataUrl: sanitized });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ ...design, bgType: 'image', bgImageDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const resetBackground = () => {
    onChange({
      ...design,
      bgType: DEFAULT_DESIGN.bgType,
      bgColor: DEFAULT_DESIGN.bgColor,
      bgGradientEnd: DEFAULT_DESIGN.bgGradientEnd,
      bgGradientAngle: DEFAULT_DESIGN.bgGradientAngle,
      bgPattern: DEFAULT_DESIGN.bgPattern,
      bgPatternColor: DEFAULT_DESIGN.bgPatternColor,
      bgImageDataUrl: null,
      quietZoneColor: DEFAULT_DESIGN.quietZoneColor,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Canvas &amp; Quiet Zone Background
          </span>
          <p className="text-[11px] text-slate-500">
            Patterns, textures, and images render outside the 4-module quiet zone to keep scanning fast
          </p>
        </div>
        <button
          type="button"
          onClick={resetBackground}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset BG
        </button>
      </div>

      {/* Background Type Selector */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {BG_TYPES.map((item) => {
          const active = design.bgType === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange({ ...design, bgType: item.id })}
              className={`rounded-lg border px-2.5 py-2 text-center text-[11px] font-semibold transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Type-Specific Settings */}
      {design.bgType === 'transparent' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          Transparent background exports with alpha channel in SVG and PNG. Ensure the print surface behind the QR code has strong contrast against your ink color.
        </div>
      )}

      {design.bgType !== 'transparent' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ColorInputControl
            label={design.bgType === 'pattern' ? 'Pattern Base Color' : 'Outer Background Color'}
            value={design.bgColor}
            recentColors={recentColors}
            onChange={(hex) => {
              onTrackRecentColor(hex);
              onChange({ ...design, bgColor: hex });
            }}
          />

          <ColorInputControl
            label="Quiet Zone Safe Box Color"
            value={design.quietZoneColor || '#FFFFFF'}
            recentColors={recentColors}
            onChange={(hex) => {
              onTrackRecentColor(hex);
              onChange({ ...design, quietZoneColor: hex });
            }}
          />
        </div>
      )}

      {(design.bgType === 'linear' || design.bgType === 'radial') && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <ColorInputControl
            label="Background Gradient End Color"
            value={design.bgGradientEnd}
            recentColors={recentColors}
            onChange={(hex) => {
              onTrackRecentColor(hex);
              onChange({ ...design, bgGradientEnd: hex });
            }}
          />
          {design.bgType === 'linear' && (
            <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Background Angle</span>
                <span className="font-mono text-slate-600 tabular-nums">{design.bgGradientAngle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={design.bgGradientAngle}
                onChange={(e) => onChange({ ...design, bgGradientAngle: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          )}
        </div>
      )}

      {design.bgType === 'pattern' && (
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-700">
            Pattern &amp; Texture Style
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PATTERNS.map((pat) => {
              const active = design.bgPattern === pat.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => onChange({ ...design, bgPattern: pat.id })}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pat.label}
                </button>
              );
            })}
          </div>
          <ColorInputControl
            label="Pattern Line / Grain Ink"
            value={design.bgPatternColor}
            recentColors={recentColors}
            onChange={(hex) => {
              onTrackRecentColor(hex);
              onChange({ ...design, bgPatternColor: hex });
            }}
          />
        </div>
      )}

      {design.bgType === 'image' && (
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              handleImageUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-4 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4 text-blue-600" />
            {design.bgImageDataUrl ? 'Replace Background Image' : 'Upload Background Image (PNG, JPG, WebP, SVG)'}
          </button>
          {design.bgImageDataUrl && (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
              <div className="flex items-center gap-2.5">
                <img
                  src={design.bgImageDataUrl}
                  alt="Background preview"
                  className="h-8 w-8 rounded object-cover"
                />
                <span className="font-medium text-slate-700">Outer frame image applied safely outside quiet zone</span>
              </div>
              <button
                type="button"
                onClick={() => onChange({ ...design, bgImageDataUrl: null, bgType: 'solid' })}
                className="rounded p-1 text-slate-500 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {uploadError && <p className="text-xs font-medium text-red-600">{uploadError}</p>}
        </div>
      )}
    </div>
  );
}
