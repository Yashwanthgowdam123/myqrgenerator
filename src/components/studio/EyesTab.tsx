import { RotateCcw } from 'lucide-react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import type { EdgeShape, InnerEyeShape, QRDesignConfig } from '../../types/qr';
import { ColorInputControl } from './ColorInputControl';

interface EyesTabProps {
  design: QRDesignConfig;
  recentColors: string[];
  onChange: (next: QRDesignConfig) => void;
  onTrackRecentColor: (hex: string) => void;
}

const OUTER_EYE_SHAPES: Array<{ id: EdgeShape; label: string; experimental?: boolean }> = [
  { id: 'square', label: 'Classic Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'soft-square', label: 'Soft Square' },
  { id: 'diamond', label: 'Diamond', experimental: true },
  { id: 'shield', label: 'Shield', experimental: true },
  { id: 'leaf-tl', label: 'Corner Leaf' },
  { id: 'leaf-sym', label: 'Dual Leaf' },
  { id: 'brackets', label: 'Brackets', experimental: true },
  { id: 'double-ring', label: 'Double Ring' },
  { id: 'octagon', label: 'Octagon' },
  { id: 'asymmetric', label: 'Asymmetric' },
  { id: 'target', label: 'Target' },
  { id: 'teardrop', label: 'Teardrop' },
  { id: 'cut-corner', label: 'Cut Corner' },
  { id: 'crosshair', label: 'Crosshair', experimental: true },
  { id: 'studded-square', label: 'Studded' },
  { id: 'dotted-frame', label: 'Dotted Frame', experimental: true },
];

const INNER_EYE_SHAPES: Array<{ id: InnerEyeShape; label: string }> = [
  { id: 'auto', label: 'Auto Match' },
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'star', label: 'Star' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'ring', label: 'Ring' },
  { id: 'target', label: 'Bullseye' },
  { id: 'plus', label: 'Cross' },
  { id: 'dots-3x3', label: '3×3 Dots' },
];

function OuterEyeThumb({ shape }: { shape: EdgeShape }) {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8">
      {shape === 'square' && <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'rounded' && <rect x="4" y="4" width="28" height="28" rx="7" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'soft-square' && <rect x="4" y="4" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'circle' && <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'diamond' && <polygon points="18,3 33,18 18,33 3,18" fill="none" stroke="currentColor" strokeWidth="3.6" />}
      {shape === 'shield' && <path d="M5 9Q5 4 10 4H26Q31 4 31 9V20Q31 28 18 33Q5 28 5 20Z" fill="none" stroke="currentColor" strokeWidth="3.8" />}
      {shape === 'leaf-tl' && <path d="M12 4H24A8 8 0 0 1 32 12V30A2 2 0 0 1 30 32H12A8 8 0 0 1 4 24V12A8 8 0 0 1 12 4Z" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'leaf-sym' && <path d="M5 4H22A10 10 0 0 1 32 14V31H14A10 10 0 0 1 4 21V5A1 1 0 0 1 5 4Z" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'brackets' && <path d="M5 13V5H13 M23 5H31V13 M5 23V31H13 M23 31H31V23" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'crosshair' && <path d="M5 13V5H13 M23 5H31V13 M5 23V31H13 M23 31H31V23 M18 2V7 M18 29V34 M2 18H7 M29 18H34" fill="none" stroke="currentColor" strokeWidth="3.4" />}
      {(shape === 'double-ring' || shape === 'target') && (
        <>
          <circle cx="18" cy="18" r="14.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="18" cy="18" r="9.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </>
      )}
      {(shape === 'octagon' || shape === 'cut-corner') && <polygon points="10,3 26,3 33,10 33,26 26,33 10,33 3,26 3,10" fill="none" stroke="currentColor" strokeWidth="3.8" />}
      {shape === 'asymmetric' && <path d="M14 4H30V20A12 12 0 0 1 18 32H14A10 10 0 0 1 4 22V14A10 10 0 0 1 14 4Z" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'teardrop' && <path d="M14 4H22A10 10 0 0 1 32 14V22A10 10 0 0 1 22 32H4V14A10 10 0 0 1 14 4Z" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'studded-square' && <rect x="4" y="4" width="28" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />}
      {shape === 'dotted-frame' && <rect x="4" y="4" width="28" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="3.5 2.5" />}
      <rect x="13" y="13" width="10" height="10" rx="2" fill="currentColor" opacity="0.28" />
    </svg>
  );
}

function InnerEyeThumb({ shape }: { shape: InnerEyeShape }) {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.25" />
      {shape === 'auto' && <text x="16" y="17" textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="800" fill="currentColor">AUTO</text>}
      {shape === 'square' && <rect x="8" y="8" width="16" height="16" fill="currentColor" />}
      {shape === 'rounded' && <rect x="8" y="8" width="16" height="16" rx="4.5" fill="currentColor" />}
      {shape === 'circle' && <circle cx="16" cy="16" r="8" fill="currentColor" />}
      {shape === 'diamond' && <polygon points="16,7 25,16 16,25 7,16" fill="currentColor" />}
      {shape === 'star' && <polygon points="16,6 18.8,12.2 25.5,13 20.5,17.6 21.8,24.2 16,21 10.2,24.2 11.5,17.6 6.5,13 13.2,12.2" fill="currentColor" />}
      {shape === 'leaf' && <path d="M8 14 Q8 8 14 8 H24 V18 Q24 24 18 24 H8 Z" fill="currentColor" />}
      {shape === 'ring' && (
        <>
          <circle cx="16" cy="16" r="7" fill="none" stroke="currentColor" strokeWidth="3.2" />
          <circle cx="16" cy="16" r="2.5" fill="currentColor" />
        </>
      )}
      {shape === 'target' && (
        <>
          <circle cx="16" cy="16" r="8" fill="currentColor" />
          <circle cx="16" cy="16" r="4" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="2" fill="currentColor" />
        </>
      )}
      {shape === 'plus' && (
        <g fill="currentColor">
          <rect x="7.5" y="13" width="17" height="6" rx="1.5" />
          <rect x="13" y="7.5" width="6" height="17" rx="1.5" />
        </g>
      )}
      {shape === 'dots-3x3' &&
        [10, 16, 22].flatMap((cy) =>
          [10, 16, 22].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2} fill="currentColor" />)
        )}
    </svg>
  );
}

export function EyesTab({ design, recentColors, onChange, onTrackRecentColor }: EyesTabProps) {
  const isExperimental = OUTER_EYE_SHAPES.find((s) => s.id === design.edgeShape)?.experimental;

  const resetEyes = () => {
    onChange({
      ...design,
      edgeShape: DEFAULT_DESIGN.edgeShape,
      innerEyeShape: DEFAULT_DESIGN.innerEyeShape,
      syncEyeColor: DEFAULT_DESIGN.syncEyeColor,
      syncAllFinders: DEFAULT_DESIGN.syncAllFinders,
      syncOuterInnerEyeColor: DEFAULT_DESIGN.syncOuterInnerEyeColor,
      eyeColor: DEFAULT_DESIGN.eyeColor,
      innerEyeColor: DEFAULT_DESIGN.innerEyeColor,
      eyeColorTL: DEFAULT_DESIGN.eyeColorTL,
      eyeColorTR: DEFAULT_DESIGN.eyeColorTR,
      eyeColorBL: DEFAULT_DESIGN.eyeColorBL,
      innerEyeColorTL: DEFAULT_DESIGN.innerEyeColorTL,
      innerEyeColorTR: DEFAULT_DESIGN.innerEyeColorTR,
      innerEyeColorBL: DEFAULT_DESIGN.innerEyeColorBL,
    });
  };

  return (
    <div className="space-y-5">
      {/* Outer Finder Frame */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Outer Finder Pattern ({OUTER_EYE_SHAPES.length})
          </span>
          <button
            type="button"
            onClick={resetEyes}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Eyes
          </button>
        </div>

        {isExperimental && (
          <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Experimental outer finder geometry active — verify decode status in Live Preview and test on a physical device.
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {OUTER_EYE_SHAPES.map((item) => {
            const selected = design.edgeShape === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...design, edgeShape: item.id })}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-colors ${
                  selected
                    ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <OuterEyeThumb shape={item.id} />
                <span className="w-full truncate text-center text-[10px] font-medium">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inner Eye Pattern */}
      <div className="border-t border-slate-100 pt-4">
        <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
          Inner Eye Center ({INNER_EYE_SHAPES.length})
        </span>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {INNER_EYE_SHAPES.map((item) => {
            const selected = (design.innerEyeShape ?? 'auto') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...design, innerEyeShape: item.id })}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-colors ${
                  selected
                    ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <InnerEyeThumb shape={item.id} />
                <span className="w-full truncate text-center text-[10px] font-medium">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Finder Color Sync & Per-Corner Overrides */}
      <div className="space-y-3 border-t border-slate-100 pt-4">
        <span className="block text-xs font-bold uppercase tracking-wide text-slate-700">
          Finder Colors
        </span>

        <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={design.syncEyeColor}
              onChange={(e) => onChange({ ...design, syncEyeColor: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Match Data Module Ink
          </label>

          {!design.syncEyeColor && (
            <>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={design.syncAllFinders ?? true}
                  onChange={(e) => onChange({ ...design, syncAllFinders: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Sync All 3 Corners
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={design.syncOuterInnerEyeColor ?? false}
                  onChange={(e) => onChange({ ...design, syncOuterInnerEyeColor: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Same Color for Outer &amp; Inner
              </label>
            </>
          )}
        </div>

        {!design.syncEyeColor && (design.syncAllFinders ?? true) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ColorInputControl
              label="Outer Frame Color (All 3)"
              value={design.eyeColor}
              recentColors={recentColors}
              onChange={(hex) => {
                onTrackRecentColor(hex);
                onChange({
                  ...design,
                  eyeColor: hex,
                  eyeColorTL: hex,
                  eyeColorTR: hex,
                  eyeColorBL: hex,
                });
              }}
            />
            {!design.syncOuterInnerEyeColor && (
              <ColorInputControl
                label="Inner Eye Color (All 3)"
                value={design.innerEyeColor}
                recentColors={recentColors}
                onChange={(hex) => {
                  onTrackRecentColor(hex);
                  onChange({
                    ...design,
                    innerEyeColor: hex,
                    innerEyeColorTL: hex,
                    innerEyeColorTR: hex,
                    innerEyeColorBL: hex,
                  });
                }}
              />
            )}
          </div>
        )}

        {!design.syncEyeColor && !(design.syncAllFinders ?? true) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <ColorInputControl
                compact
                label="Top-Left Outer"
                value={design.eyeColorTL}
                onChange={(hex) => {
                  onTrackRecentColor(hex);
                  onChange({ ...design, eyeColorTL: hex });
                }}
              />
              {!design.syncOuterInnerEyeColor && (
                <ColorInputControl
                  compact
                  label="Top-Left Inner"
                  value={design.innerEyeColorTL}
                  onChange={(hex) => {
                    onTrackRecentColor(hex);
                    onChange({ ...design, innerEyeColorTL: hex });
                  }}
                />
              )}
            </div>

            <div className="space-y-2">
              <ColorInputControl
                compact
                label="Top-Right Outer"
                value={design.eyeColorTR}
                onChange={(hex) => {
                  onTrackRecentColor(hex);
                  onChange({ ...design, eyeColorTR: hex });
                }}
              />
              {!design.syncOuterInnerEyeColor && (
                <ColorInputControl
                  compact
                  label="Top-Right Inner"
                  value={design.innerEyeColorTR}
                  onChange={(hex) => {
                    onTrackRecentColor(hex);
                    onChange({ ...design, innerEyeColorTR: hex });
                  }}
                />
              )}
            </div>

            <div className="space-y-2">
              <ColorInputControl
                compact
                label="Bottom-Left Outer"
                value={design.eyeColorBL}
                onChange={(hex) => {
                  onTrackRecentColor(hex);
                  onChange({ ...design, eyeColorBL: hex });
                }}
              />
              {!design.syncOuterInnerEyeColor && (
                <ColorInputControl
                  compact
                  label="Bottom-Left Inner"
                  value={design.innerEyeColorBL}
                  onChange={(hex) => {
                    onTrackRecentColor(hex);
                    onChange({ ...design, innerEyeColorBL: hex });
                  }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
