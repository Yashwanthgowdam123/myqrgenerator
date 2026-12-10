import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DesignStudio } from './components/DesignStudio';
import { HistoryTable } from './components/HistoryTable';
import { InputBuilder } from './components/InputBuilder';
import { LivePreviewPanel } from './components/LivePreviewPanel';
import { DEFAULT_DESIGN } from './data/defaultDesign';
import type {
  InputState,
  QRDesignConfig,
  QRTemplate,
  SavedQRRecord,
  StickerCategory,
} from './types/qr';
import {
  buildPayloadFromInput,
  generateQRMatrix,
  getSummaryLabel,
} from './utils/qrMatrix';

const STORAGE_KEY_HISTORY = 'qrcraft_saved_history_v1';
const STORAGE_KEY_TEMPLATES = 'qrcraft_custom_templates_v1';
const STORAGE_KEY_FAV_STICKERS = 'qrcraft_fav_stickers_v1';
const STORAGE_KEY_FAV_TEMPLATES = 'qrcraft_fav_templates_v1';
const STORAGE_KEY_RECENT_COLORS = 'qrcraft_recent_colors_v1';
const STORAGE_KEY_RECENT_TEMPLATES = 'qrcraft_recent_templates_v1';

const DEFAULT_INPUT: InputState = {
  mode: 'text',
  text: 'https://myqr.studio',
  url: 'https://myqr.studio',
  upi: {
    payeeAddress: '',
    payeeName: '',
    amount: '',
    currency: 'INR',
    note: '',
    transactionRef: '',
  },
  wifi: {
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  },
  vcard: {
    firstName: '',
    lastName: '',
    organization: '',
    title: '',
    phone: '',
    email: '',
    website: '',
    address: '',
  },
  email: {
    to: '',
    subject: '',
    body: '',
  },
  phone: '',
  sms: {
    phone: '',
    message: '',
  },
  geo: {
    latitude: '37.7749',
    longitude: '-122.4194',
    label: '',
  },
  event: {
    title: '',
    location: '',
    start: '',
    end: '',
    notes: '',
  },
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [input, setInput] = useState<InputState>(DEFAULT_INPUT);
  const [design, setDesignState] = useState<QRDesignConfig>(DEFAULT_DESIGN);
  const [past, setPast] = useState<QRDesignConfig[]>([]);
  const [future, setFuture] = useState<QRDesignConfig[]>([]);

  const [history, setHistory] = useState<SavedQRRecord[]>(() =>
    readLocalJson<SavedQRRecord[]>(STORAGE_KEY_HISTORY, [])
  );
  const [customTemplates, setCustomTemplates] = useState<QRTemplate[]>(() =>
    readLocalJson<QRTemplate[]>(STORAGE_KEY_TEMPLATES, [])
  );
  const [favoriteStickerIds, setFavoriteStickerIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEY_FAV_STICKERS, ['brackets', 'coffee-cup', 'map-pin', 'shopping-bag'])
  );
  const [favoriteTemplateIds, setFavoriteTemplateIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEY_FAV_TEMPLATES, ['tpl-swiss-navy', 'tpl-coffee-cup'])
  );
  const [recentColors, setRecentColors] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEY_RECENT_COLORS, ['#0A1628', '#2563EB', '#0F172A', '#B48327'])
  );
  const [recentTemplateIds, setRecentTemplateIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEY_RECENT_TEMPLATES, [])
  );

  const studioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(customTemplates));
    } catch {
      // ignore
    }
  }, [customTemplates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FAV_STICKERS, JSON.stringify(favoriteStickerIds));
    } catch {
      // ignore
    }
  }, [favoriteStickerIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FAV_TEMPLATES, JSON.stringify(favoriteTemplateIds));
    } catch {
      // ignore
    }
  }, [favoriteTemplateIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECENT_COLORS, JSON.stringify(recentColors));
    } catch {
      // ignore
    }
  }, [recentColors]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECENT_TEMPLATES, JSON.stringify(recentTemplateIds));
    } catch {
      // ignore
    }
  }, [recentTemplateIds]);

  const updateDesign = useCallback((next: QRDesignConfig) => {
    setDesignState((prev) => {
      if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
      setPast((p) => [...p.slice(-39), prev]);
      setFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setDesignState((curr) => {
        setFuture((f) => [curr, ...f.slice(0, 39)]);
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setDesignState((curr) => {
        setPast((p) => [...p.slice(-39), curr]);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const encodedPayload = useMemo(() => buildPayloadFromInput(input), [input]);
  const matrix = useMemo(
    () => generateQRMatrix(encodedPayload, design.errorCorrection),
    [encodedPayload, design.errorCorrection]
  );

  const handleSaveToHistory = () => {
    const record: SavedQRRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      label: getSummaryLabel(input),
      mode: input.mode,
      payload: encodedPayload,
      inputSnapshot: structuredClone(input),
      design: structuredClone(design),
      matrixSize: matrix.size,
      byteLength: matrix.byteLength,
      densityPercent: matrix.densityPercent,
    };
    setHistory((prev) => [record, ...prev].slice(0, 30));
  };

  const handleLoadRecord = (record: SavedQRRecord) => {
    setInput(structuredClone(record.inputSnapshot));
    updateDesign({ ...DEFAULT_DESIGN, ...structuredClone(record.design) });
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApplyTemplate = (template: QRTemplate) => {
    const merged: QRDesignConfig = {
      ...DEFAULT_DESIGN,
      ...template.design,
      // Keep user's custom uploaded logo only if template uses 'custom'
      customLogoDataUrl:
        template.design.logoId === 'custom'
          ? template.design.customLogoDataUrl ?? design.customLogoDataUrl
          : null,
    };
    updateDesign(merged);
    setRecentTemplateIds((prev) => [template.id, ...prev.filter((id) => id !== template.id)].slice(0, 8));
  };

  const handleSaveCustomTemplate = (
    name: string,
    category: Exclude<StickerCategory, 'All'>,
    description: string
  ) => {
    const newTpl: QRTemplate = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category,
      description,
      isCustom: true,
      design: structuredClone(design),
    };
    setCustomTemplates((prev) => [newTpl, ...prev]);
  };

  const handleDuplicateTemplate = (template: QRTemplate) => {
    const copy: QRTemplate = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${template.name} Copy`,
      category: template.category,
      description: template.description,
      isCustom: true,
      design: structuredClone(template.design),
    };
    setCustomTemplates((prev) => [copy, ...prev]);
  };

  const handleDeleteCustomTemplate = (id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleFavoriteSticker = (stickerId: string) => {
    setFavoriteStickerIds((prev) =>
      prev.includes(stickerId) ? prev.filter((id) => id !== stickerId) : [...prev, stickerId]
    );
  };

  const handleToggleFavoriteTemplate = (templateId: string) => {
    setFavoriteTemplateIds((prev) =>
      prev.includes(templateId) ? prev.filter((id) => id !== templateId) : [...prev, templateId]
    );
  };

  const handleTrackRecentColor = (hex: string) => {
    const upper = hex.toUpperCase();
    setRecentColors((prev) => [upper, ...prev.filter((c) => c !== upper)].slice(0, 12));
  };

  const handleImportDesign = (imported: Partial<QRDesignConfig>) => {
    updateDesign({ ...DEFAULT_DESIGN, ...imported });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main id="top">
        <div
          ref={studioRef}
          className="mx-auto max-w-[1280px] space-y-6 px-6 py-6"
        >
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Column: Independent Scroller for Step 1 (Input) & Step 2 (Design Studio) */}
            <div className="studio-scroll space-y-6 lg:col-span-7 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-2.5 lg:pb-1">
              <div id="studio-input">
                <InputBuilder
                  input={input}
                  encodedPayload={encodedPayload}
                  byteLength={matrix.byteLength}
                  onChange={setInput}
                  onResetInput={() => setInput(DEFAULT_INPUT)}
                />
              </div>

              <div id="studio-design">
                <DesignStudio
                  design={design}
                  customTemplates={customTemplates}
                  favoriteStickerIds={favoriteStickerIds}
                  favoriteTemplateIds={favoriteTemplateIds}
                  recentColors={recentColors}
                  recentTemplateIds={recentTemplateIds}
                  onChange={updateDesign}
                  onApplyTemplate={handleApplyTemplate}
                  onSaveCustomTemplate={handleSaveCustomTemplate}
                  onDuplicateTemplate={handleDuplicateTemplate}
                  onDeleteCustomTemplate={handleDeleteCustomTemplate}
                  onToggleFavoriteSticker={handleToggleFavoriteSticker}
                  onToggleFavoriteTemplate={handleToggleFavoriteTemplate}
                  onTrackRecentColor={handleTrackRecentColor}
                  onImportDesign={handleImportDesign}
                />
              </div>
            </div>

            {/* Right Column: Live Preview, Scan Validation & Export Engine kept in place */}
            <div className="lg:col-span-5 lg:sticky lg:top-6">
              <LivePreviewPanel
                matrix={matrix}
                encodedPayload={encodedPayload}
                design={design}
                canUndo={past.length > 0}
                canRedo={future.length > 0}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onDesignChange={updateDesign}
                onSaveToHistory={handleSaveToHistory}
                onResetDesign={() => updateDesign(DEFAULT_DESIGN)}
              />
            </div>
          </div>

          {/* Saved History Table */}
          <HistoryTable
            records={history}
            onLoadRecord={handleLoadRecord}
            onDeleteRecord={handleDeleteRecord}
            onClearAll={() => setHistory([])}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6">
          <span>MyQR Studio · Client-side vector QR design studio</span>
          <span>SVG, PNG, JPG, WebP &amp; Print PDF · No data leaves your browser</span>
        </div>
      </footer>
    </div>
  );
}
