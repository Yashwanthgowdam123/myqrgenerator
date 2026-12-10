import { useState } from 'react';
import { hexToHsl, hexToRgb, hslToHex, normalizeHex, rgbToHex } from '../../utils/colorUtils';

interface ColorInputControlProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  recentColors?: string[];
  compact?: boolean;
}

type ColorSpace = 'HEX' | 'RGB' | 'HSL';

export function ColorInputControl({
  label,
  value,
  onChange,
  recentColors = [],
  compact = false,
}: ColorInputControlProps) {
  const [space, setSpace] = useState<ColorSpace>('HEX');
  const [hexDraft, setHexDraft] = useState<string | null>(null);

  const safeHex = normalizeHex(value);
  const rgb = hexToRgb(safeHex);
  const hsl = hexToHsl(safeHex);

  const commitHex = (raw: string) => {
    const clean = raw.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) {
      onChange(normalizeHex(clean));
    }
    setHexDraft(null);
  };

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <div className="flex rounded-md border border-slate-200 bg-white p-0.5 text-[10px] font-semibold">
          {(['HEX', 'RGB', 'HSL'] as ColorSpace[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSpace(mode)}
              className={`rounded px-1.5 py-0.5 transition-colors ${
                space === mode ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label className="relative flex h-9 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-slate-300 bg-white">
          <input
            type="color"
            value={safeHex}
            onChange={(e) => onChange(normalizeHex(e.target.value))}
            className="h-12 w-12 cursor-pointer border-0 bg-transparent p-0"
            aria-label={`Pick ${label}`}
          />
        </label>

        {space === 'HEX' && (
          <input
            type="text"
            value={hexDraft ?? safeHex}
            onChange={(e) => {
              const next = e.target.value;
              setHexDraft(next);
              const clean = next.trim().replace(/^#/, '');
              if (/^[0-9a-fA-F]{6}$/.test(clean)) {
                onChange(normalizeHex(clean));
              }
            }}
            onBlur={(e) => commitHex(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitHex((e.target as HTMLInputElement).value);
            }}
            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
            placeholder="#0A1628"
          />
        )}

        {space === 'RGB' && (
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            {(['r', 'g', 'b'] as const).map((ch) => (
              <label key={ch} className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">{ch}</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={rgb[ch]}
                  onChange={(e) => {
                    const num = Math.max(0, Math.min(255, Number(e.target.value) || 0));
                    onChange(rgbToHex({ ...rgb, [ch]: num }));
                  }}
                  className="w-full bg-transparent text-xs font-medium text-slate-900 tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}

        {space === 'HSL' && (
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            {(['h', 's', 'l'] as const).map((ch) => (
              <label key={ch} className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1">
                <span className="text-[10px] font-bold uppercase text-slate-400">{ch}</span>
                <input
                  type="number"
                  min={0}
                  max={ch === 'h' ? 360 : 100}
                  value={hsl[ch]}
                  onChange={(e) => {
                    const max = ch === 'h' ? 360 : 100;
                    const num = Math.max(0, Math.min(max, Number(e.target.value) || 0));
                    onChange(hslToHex({ ...hsl, [ch]: num }));
                  }}
                  className="w-full bg-transparent text-xs font-medium text-slate-900 tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {!compact && recentColors.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-medium text-slate-400">Recent:</span>
          {recentColors.slice(0, 8).map((hex) => (
            <button
              key={hex}
              type="button"
              title={hex}
              onClick={() => onChange(hex)}
              className={`h-4 w-4 rounded border transition-transform hover:scale-110 ${
                safeHex.toLowerCase() === hex.toLowerCase()
                  ? 'border-blue-600 ring-1 ring-blue-600/40'
                  : 'border-slate-300'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
