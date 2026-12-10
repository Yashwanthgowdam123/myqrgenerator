import { Copy, Download, Heart, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import { STICKER_CATEGORIES } from '../../data/stickerLibrary';
import { BUILTIN_TEMPLATES } from '../../data/templates';
import type { QRDesignConfig, QRTemplate, StickerCategory } from '../../types/qr';
import { generateQRMatrix } from '../../utils/qrMatrix';
import { buildQRSvgString } from '../../utils/qrSvgBuilder';

interface TemplatesTabProps {
  design: QRDesignConfig;
  customTemplates: QRTemplate[];
  favoriteTemplateIds: string[];
  recentTemplateIds: string[];
  onApplyTemplate: (template: QRTemplate) => void;
  onSaveCustomTemplate: (name: string, category: Exclude<StickerCategory, 'All'>, description: string) => void;
  onDuplicateTemplate: (template: QRTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onToggleFavoriteTemplate: (id: string) => void;
  onImportDesign: (imported: Partial<QRDesignConfig>) => void;
}

const SAMPLE_MATRIX = generateQRMatrix('https://myqr.studio', 'M');

function TemplateMiniPreview({ template }: { template: QRTemplate }) {
  const dataUri = useMemo(() => {
    const merged: QRDesignConfig = {
      ...DEFAULT_DESIGN,
      ...template.design,
      // Keep thumbnail clean and crisp
      frameShadow: 'none',
    };
    const svg = buildQRSvgString(SAMPLE_MATRIX, merged);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [template]);

  return (
    <img
      src={dataUri}
      alt={template.name}
      className="h-24 w-auto max-w-full object-contain"
      loading="lazy"
    />
  );
}

export function TemplatesTab({
  design,
  customTemplates,
  favoriteTemplateIds,
  recentTemplateIds,
  onApplyTemplate,
  onSaveCustomTemplate,
  onDuplicateTemplate,
  onDeleteCustomTemplate,
  onToggleFavoriteTemplate,
  onImportDesign,
}: TemplatesTabProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<StickerCategory | 'Favorites'>('All');
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplCat, setTplCat] = useState<Exclude<StickerCategory, 'All'>>('Shopping & Business');
  const [tplDesc, setTplDesc] = useState('');
  const [jsonMsg, setJsonMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const allTemplates = useMemo(
    () => [...customTemplates, ...BUILTIN_TEMPLATES],
    [customTemplates]
  );

  const recentTemplates = useMemo(
    () =>
      recentTemplateIds
        .map((id) => allTemplates.find((t) => t.id === id))
        .filter((t): t is QRTemplate => Boolean(t))
        .slice(0, 6),
    [recentTemplateIds, allTemplates]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTemplates.filter((tpl) => {
      if (category === 'Favorites' && !favoriteTemplateIds.includes(tpl.id)) return false;
      if (category !== 'All' && category !== 'Favorites' && tpl.category !== category) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q)
      );
    });
  }, [allTemplates, category, favoriteTemplateIds, search]);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = tplName.trim();
    if (!cleanName) return;
    onSaveCustomTemplate(
      cleanName,
      tplCat,
      tplDesc.trim() || 'Custom saved design preset.'
    );
    setTplName('');
    setTplDesc('');
    setShowSaveForm(false);
  };

  const handleExportJson = () => {
    const payload = {
      app: 'MyQR Studio',
      version: 2,
      exportedAt: new Date().toISOString(),
      design,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myqr-design-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setJsonMsg({ type: 'ok', text: 'Design JSON exported.' });
    window.setTimeout(() => setJsonMsg(null), 2400);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const candidate = parsed?.design && typeof parsed.design === 'object' ? parsed.design : parsed;
      if (!candidate || typeof candidate !== 'object' || (!candidate.fgColor && !candidate.bodyShape && !candidate.stickerId)) {
        setJsonMsg({ type: 'err', text: 'Invalid design JSON file.' });
        return;
      }
      onImportDesign(candidate as Partial<QRDesignConfig>);
      setJsonMsg({ type: 'ok', text: 'Design JSON imported and applied.' });
      window.setTimeout(() => setJsonMsg(null), 2400);
    } catch {
      setJsonMsg({ type: 'err', text: 'Could not parse JSON file.' });
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Save Template + Import/Export JSON */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSaveForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Save Current as Template
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-blue-600" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5 text-slate-600" />
            Import JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {filtered.length} of {allTemplates.length} templates
        </span>
      </div>

      {jsonMsg && (
        <div
          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
            jsonMsg.type === 'ok'
              ? 'border-blue-200 bg-blue-50 text-blue-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {jsonMsg.text}
        </div>
      )}

      {/* Save Custom Template Inline Form */}
      {showSaveForm && (
        <form
          onSubmit={handleSaveSubmit}
          className="space-y-3 rounded-lg border border-blue-200 bg-blue-50/40 p-3.5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Template Name</label>
              <input
                type="text"
                required
                maxLength={40}
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="e.g. Brand Navy Counter QR"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={tplCat}
                onChange={(e) => setTplCat(e.target.value as Exclude<StickerCategory, 'All'>)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {STICKER_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Notes (optional)</label>
            <input
              type="text"
              maxLength={80}
              value={tplDesc}
              onChange={(e) => setTplDesc(e.target.value)}
              placeholder="Short description of usage..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowSaveForm(false)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Save Template
            </button>
          </div>
        </form>
      )}

      {/* Recently Used Templates */}
      {recentTemplates.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Recently Used
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {recentTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onApplyTemplate(tpl)}
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/40"
              >
                <div className="text-xs font-semibold text-slate-800">{tpl.name}</div>
                <div className="text-[10px] text-slate-400">{tpl.category}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search + Category Select */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search starter templates..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as StickerCategory | 'Favorites')}
          aria-label="Filter template category"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="All">All Categories</option>
          <option value="Favorites">Favorites ({favoriteTemplateIds.length})</option>
          {STICKER_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
          No templates match your current filter.
        </div>
      ) : (
        <div className="studio-scroll grid max-h-[470px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
          {filtered.map((tpl) => {
            const isFav = favoriteTemplateIds.includes(tpl.id);
            return (
              <div
                key={tpl.id}
                className="group flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3 transition-colors hover:border-blue-500"
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-1">
                    <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {tpl.isCustom ? 'Custom · ' : ''}
                      {tpl.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteTemplate(tpl.id)}
                        title={isFav ? 'Remove favorite' : 'Favorite template'}
                        className={`rounded p-1 transition-colors ${
                          isFav ? 'text-blue-600' : 'text-slate-300 hover:text-slate-600'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateTemplate(tpl)}
                        title="Duplicate as custom template"
                        className="rounded p-1 text-slate-400 hover:text-slate-700"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {tpl.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTemplate(tpl.id)}
                          title="Delete custom template"
                          className="rounded p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplyTemplate(tpl)}
                    className="flex w-full items-center justify-center rounded-md border border-slate-100 bg-slate-50/80 p-2.5 transition-colors group-hover:bg-blue-50/30"
                  >
                    <TemplateMiniPreview template={tpl} />
                  </button>

                  <div className="mt-2.5">
                    <h3 className="truncate font-display text-xs font-bold text-slate-900">
                      {tpl.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl)}
                  className="mt-3 w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 text-[11px] font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                >
                  Apply Template
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
