import { Download, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEFAULT_DESIGN } from '../data/defaultDesign';
import type { SavedQRRecord } from '../types/qr';
import { generateQRMatrix } from '../utils/qrMatrix';
import { buildQRSvgString } from '../utils/qrSvgBuilder';

interface HistoryTableProps {
  records: SavedQRRecord[];
  onLoadRecord: (record: SavedQRRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

// Single blue heatmap scale: light sky for low density up to deep navy for high density
function getBlueHeatmapColor(densityPercent: number): string {
  if (densityPercent >= 56) return 'bg-[#0A1628]';
  if (densityPercent >= 50) return 'bg-[#102A4C]';
  if (densityPercent >= 44) return 'bg-blue-700';
  if (densityPercent >= 38) return 'bg-blue-500';
  return 'bg-sky-300';
}

export function HistoryTable({
  records,
  onLoadRecord,
  onDeleteRecord,
  onClearAll,
}: HistoryTableProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.payload.toLowerCase().includes(q) ||
        r.mode.toLowerCase().includes(q)
    );
  }, [records, query]);

  const handleQuickDownload = (record: SavedQRRecord) => {
    const mergedDesign = { ...DEFAULT_DESIGN, ...record.design };
    const matrix = generateQRMatrix(record.payload, mergedDesign.errorCorrection);
    const svg = buildQRSvgString(matrix, mergedDesign);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myqr-${record.mode}-${record.matrixSize}x${record.matrixSize}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="saved-library"
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1B2E]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Saved QR Library
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reload previous designs, compare matrix density, or download crisp vectors anytime
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter saved QR codes..."
              className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B1628] dark:text-slate-100"
            />
          </div>
          {records.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-200 px-6 py-10 text-center dark:border-slate-800">
          <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-200">
            No saved QR codes yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Click &ldquo;Save&rdquo; in the Live Preview panel to store a design in your local
            browser library.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No saved QR codes match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4">Label &amp; Content</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5 text-right">Matrix</th>
                <th className="px-3 py-2.5 text-right">Bytes</th>
                <th className="px-3 py-2.5">Fill Density</th>
                <th className="px-3 py-2.5 text-right">Saved</th>
                <th className="py-2.5 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((rec) => {
                const heatColor = getBlueHeatmapColor(rec.densityPercent);
                return (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-[#13223A]/60"
                  >
                    <td className="max-w-[280px] py-3 pr-4">
                      <div className="truncate font-semibold text-slate-900 dark:text-slate-100">
                        {rec.label}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {rec.payload}
                      </div>
                    </td>
                    <td className="px-3 py-3 capitalize text-slate-600 dark:text-slate-300">
                      {rec.mode}
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-slate-800 tabular-nums dark:text-slate-200">
                      {rec.matrixSize}×{rec.matrixSize}
                    </td>
                    <td className="px-3 py-3 text-right text-slate-700 tabular-nums dark:text-slate-300">
                      {rec.byteLength} B
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2 tabular-nums">
                        <div className="h-2 w-16 overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full ${heatColor}`}
                            style={{ width: `${Math.min(100, rec.densityPercent)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          {rec.densityPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap text-slate-500 tabular-nums dark:text-slate-400">
                      {new Date(rec.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadRecord(rec)}
                          title="Load into studio"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-blue-600 transition-colors hover:bg-blue-50 dark:border-slate-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
                        >
                          <Upload className="h-3 w-3" />
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickDownload(rec)}
                          title="Download SVG"
                          className="rounded-md border border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          title="Delete saved QR"
                          className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
