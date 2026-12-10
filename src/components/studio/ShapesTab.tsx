import { RotateCcw } from 'lucide-react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import type { BodyShape, QRDesignConfig } from '../../types/qr';

interface ShapesTabProps {
  design: QRDesignConfig;
  onChange: (next: QRDesignConfig) => void;
}

const BODY_SHAPES: Array<{ id: BodyShape; label: string }> = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Circle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'bars-h', label: 'H-Pill' },
  { id: 'bars-v', label: 'V-Pill' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'star', label: 'Star' },
  { id: 'plus', label: 'Cross' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'ring', label: 'Ring' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'connected-dots', label: 'Connected Dots' },
  { id: 'liquid', label: 'Liquid' },
  { id: 'mosaic', label: 'Mosaic' },
  { id: 'soft-square', label: 'Soft Square' },
  { id: 'squircle', label: 'Squircle' },
  { id: 'classy', label: 'Fluid Classic' },
  { id: 'heart', label: 'Heart' },
];

function BodyShapeThumbnail({ shape }: { shape: BodyShape }) {
  const pattern = [
    [1, 0, 1],
    [1, 1, 0],
    [0, 1, 1],
  ];
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8">
      {pattern.map((row, r) =>
        row.map((val, c) => {
          if (!val) return null;
          const x = 3 + c * 10;
          const y = 3 + r * 10;
          const cx = x + 5;
          const cy = y + 5;
          switch (shape) {
            case 'square':
              return <rect key={`${r}-${c}`} x={x} y={y} width={10} height={10} fill="currentColor" />;
            case 'rounded':
              return <rect key={`${r}-${c}`} x={x + 0.6} y={y + 0.6} width={8.8} height={8.8} rx={2.8} fill="currentColor" />;
            case 'soft-square':
              return <rect key={`${r}-${c}`} x={x + 0.5} y={y + 0.5} width={9} height={9} rx={1.6} fill="currentColor" />;
            case 'squircle':
              return <rect key={`${r}-${c}`} x={x + 0.5} y={y + 0.5} width={9} height={9} rx={3.6} fill="currentColor" />;
            case 'dots':
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r={4.1} fill="currentColor" />;
            case 'ring':
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r={3.3} fill="none" stroke="currentColor" strokeWidth={2.1} />;
            case 'diamond':
              return (
                <polygon
                  key={`${r}-${c}`}
                  points={`${cx},${y + 0.5} ${x + 9.5},${cy} ${cx},${y + 9.5} ${x + 0.5},${cy}`}
                  fill="currentColor"
                />
              );
            case 'bars-h':
              return <rect key={`${r}-${c}`} x={x} y={y + 1.5} width={10} height={7} rx={3.5} fill="currentColor" />;
            case 'bars-v':
              return <rect key={`${r}-${c}`} x={x + 1.5} y={y} width={7} height={10} rx={3.5} fill="currentColor" />;
            case 'hexagon':
              return (
                <polygon
                  key={`${r}-${c}`}
                  points={`${cx},${y + 0.5} ${x + 9.2},${y + 2.8} ${x + 9.2},${y + 7.2} ${cx},${y + 9.5} ${x + 0.8},${y + 7.2} ${x + 0.8},${y + 2.8}`}
                  fill="currentColor"
                />
              );
            case 'star':
              return (
                <polygon
                  key={`${r}-${c}`}
                  points={`${cx},${y + 0.4} ${cx + 1.4},${cy - 1.4} ${x + 9.6},${cy} ${cx + 1.4},${cy + 1.4} ${cx},${y + 9.6} ${cx - 1.4},${cy + 1.4} ${x + 0.4},${cy} ${cx - 1.4},${cy - 1.4}`}
                  fill="currentColor"
                />
              );
            case 'plus':
              return (
                <g key={`${r}-${c}`} fill="currentColor">
                  <rect x={x + 1} y={y + 3.2} width={8} height={3.6} rx={1} />
                  <rect x={x + 3.2} y={y + 1} width={3.6} height={8} rx={1} />
                </g>
              );
            case 'leaf':
              return (
                <path
                  key={`${r}-${c}`}
                  d={`M ${x + 0.8} ${y + 5} Q ${x + 0.8} ${y + 0.8} ${x + 9.2} ${y + 0.8} Q ${x + 9.2} ${y + 9.2} ${x + 0.8} ${y + 9.2} Z`}
                  fill="currentColor"
                />
              );
            case 'triangle':
              return (
                <polygon
                  key={`${r}-${c}`}
                  points={`${cx},${y + 1} ${x + 9},${y + 9} ${x + 1},${y + 9}`}
                  fill="currentColor"
                />
              );
            case 'connected-dots':
              return (
                <g key={`${r}-${c}`} fill="currentColor">
                  <circle cx={cx} cy={cy} r={4} />
                  {c < 2 && pattern[r][c + 1] === 1 && <rect x={cx} y={cy - 1.6} width={10} height={3.2} />}
                  {r < 2 && pattern[r + 1][c] === 1 && <rect x={cx - 1.6} y={cy} width={3.2} height={10} />}
                </g>
              );
            case 'liquid':
              return (
                <g key={`${r}-${c}`} fill="currentColor">
                  <circle cx={cx} cy={cy} r={4.4} />
                  {c < 2 && pattern[r][c + 1] === 1 && <rect x={cx} y={y + 1} width={10} height={8} />}
                  {r < 2 && pattern[r + 1][c] === 1 && <rect x={x + 1} y={cy} width={8} height={10} />}
                </g>
              );
            case 'mosaic':
              return (
                <rect
                  key={`${r}-${c}`}
                  x={x + ((r + c) % 2 === 0 ? 0.4 : 1.1)}
                  y={y + ((r + c) % 2 === 0 ? 0.4 : 1.1)}
                  width={(r + c) % 2 === 0 ? 9.2 : 7.8}
                  height={(r + c) % 2 === 0 ? 9.2 : 7.8}
                  rx={(r + c) % 2 === 0 ? 0.5 : 3.2}
                  fill="currentColor"
                />
              );
            case 'classy':
              return (
                <path
                  key={`${r}-${c}`}
                  d={`M ${x} ${y + 3.5} Q ${x} ${y} ${x + 3.5} ${y} H ${x + 10} V ${y + 6.5} Q ${x + 10} ${y + 10} ${x + 6.5} ${y + 10} H ${x} Z`}
                  fill="currentColor"
                />
              );
            case 'heart':
              return (
                <path
                  key={`${r}-${c}`}
                  d={`M ${cx} ${y + 8.8} C ${x + 0.5} ${y + 5.8} ${x + 0.8} ${y + 1.5} ${x + 3.2} ${y + 1.5} C ${x + 4.3} ${y + 1.5} ${cx} ${y + 2.8} ${cx} ${y + 3.5} C ${cx} ${y + 2.8} ${x + 5.7} ${y + 1.5} ${x + 6.8} ${y + 1.5} C ${x + 9.2} ${y + 1.5} ${x + 9.5} ${y + 5.8} ${cx} ${y + 8.8} Z`}
                  fill="currentColor"
                />
              );
          }
        })
      )}
    </svg>
  );
}

export function ShapesTab({ design, onChange }: ShapesTabProps) {
  const isExperimental = ['star', 'triangle', 'heart', 'ring', 'plus'].includes(design.bodyShape);

  const resetShapes = () => {
    onChange({
      ...design,
      bodyShape: DEFAULT_DESIGN.bodyShape,
      moduleScale: DEFAULT_DESIGN.moduleScale,
      moduleRoundness: DEFAULT_DESIGN.moduleRoundness,
      moduleSpacing: DEFAULT_DESIGN.moduleSpacing,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Data Module Shapes ({BODY_SHAPES.length})
          </span>
          <p className="text-[11px] text-slate-500">
            Customize individual QR pixel geometry while keeping scannable proportions
          </p>
        </div>
        <button
          type="button"
          onClick={resetShapes}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Shapes
        </button>
      </div>

      {isExperimental && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Experimental module shape active. Check the Scan Validation status in Live Preview before printing.
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
        {BODY_SHAPES.map((item) => {
          const selected = design.bodyShape === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange({ ...design, bodyShape: item.id })}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border p-2.5 transition-colors ${
                selected
                  ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BodyShapeThumbnail shape={item.id} />
              <span className="w-full truncate text-center text-[11px] font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Safe Geometry Sliders */}
      <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Module Size</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {Math.round((design.moduleScale ?? 0.92) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.65}
            max={1}
            step={0.01}
            value={design.moduleScale ?? 0.92}
            onChange={(e) => onChange({ ...design, moduleScale: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>65% (Airy)</span>
            <span>100% (Full)</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Corner Roundness</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {Math.round((design.moduleRoundness ?? 0.34) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={design.moduleRoundness ?? 0.34}
            onChange={(e) => onChange({ ...design, moduleRoundness: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>0% (Crisp)</span>
            <span>100% (Pill)</span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Module Spacing</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {Math.round((design.moduleSpacing ?? 0.06) * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={0.25}
            step={0.01}
            value={design.moduleSpacing ?? 0.06}
            onChange={(e) => onChange({ ...design, moduleSpacing: Number(e.target.value) })}
            className="w-full accent-blue-600"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>0% (Joined)</span>
            <span>25% (Spaced)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
