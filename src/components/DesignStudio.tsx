import { useState } from 'react';
import type { QRDesignConfig, QRTemplate, StickerCategory } from '../types/qr';
import { AdvancedTab } from './studio/AdvancedTab';
import { BackgroundTab } from './studio/BackgroundTab';
import { ColorsTab } from './studio/ColorsTab';
import { EyesTab } from './studio/EyesTab';
import { LogoTab } from './studio/LogoTab';
import { ShapesTab } from './studio/ShapesTab';
import { StickersTab } from './studio/StickersTab';
import { TemplatesTab } from './studio/TemplatesTab';

export type DesignTab =
  | 'templates'
  | 'stickers'
  | 'colors'
  | 'shapes'
  | 'eyes'
  | 'logo'
  | 'background'
  | 'advanced';

interface DesignStudioProps {
  design: QRDesignConfig;
  customTemplates: QRTemplate[];
  favoriteStickerIds: string[];
  favoriteTemplateIds: string[];
  recentColors: string[];
  recentTemplateIds: string[];
  onChange: (next: QRDesignConfig) => void;
  onApplyTemplate: (template: QRTemplate) => void;
  onSaveCustomTemplate: (
    name: string,
    category: Exclude<StickerCategory, 'All'>,
    description: string
  ) => void;
  onDuplicateTemplate: (template: QRTemplate) => void;
  onDeleteCustomTemplate: (id: string) => void;
  onToggleFavoriteSticker: (stickerId: string) => void;
  onToggleFavoriteTemplate: (templateId: string) => void;
  onTrackRecentColor: (hex: string) => void;
  onImportDesign: (imported: Partial<QRDesignConfig>) => void;
}

const STUDIO_TABS: Array<{ id: DesignTab; label: string }> = [
  { id: 'templates', label: 'Templates' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'colors', label: 'Colors' },
  { id: 'shapes', label: 'Shapes' },
  { id: 'eyes', label: 'Eyes' },
  { id: 'logo', label: 'Logo' },
  { id: 'background', label: 'Background' },
  { id: 'advanced', label: 'Advanced' },
];

export function DesignStudio({
  design,
  customTemplates,
  favoriteStickerIds,
  favoriteTemplateIds,
  recentColors,
  recentTemplateIds,
  onChange,
  onApplyTemplate,
  onSaveCustomTemplate,
  onDuplicateTemplate,
  onDeleteCustomTemplate,
  onToggleFavoriteSticker,
  onToggleFavoriteTemplate,
  onTrackRecentColor,
  onImportDesign,
}: DesignStudioProps) {
  const [activeTab, setActiveTab] = useState<DesignTab>('stickers');

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 font-display text-xs font-bold text-white tabular-nums">
            2
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Design QR Code
            </h2>
            <p className="text-xs text-slate-500">
              Object-shaped stickers, module &amp; finder geometry, multi-stop colors, and center branding
            </p>
          </div>
        </div>
      </div>

      {/* 8-Tab Navigation Bar */}
      <div className="studio-scroll mt-5 flex overflow-x-auto border-b border-slate-200">
        {STUDIO_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 whitespace-nowrap px-3.5 py-2.5 text-xs font-bold tracking-wide uppercase transition-colors ${
                isActive
                  ? 'text-blue-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-blue-600" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        {activeTab === 'templates' && (
          <TemplatesTab
            design={design}
            customTemplates={customTemplates}
            favoriteTemplateIds={favoriteTemplateIds}
            recentTemplateIds={recentTemplateIds}
            onApplyTemplate={onApplyTemplate}
            onSaveCustomTemplate={onSaveCustomTemplate}
            onDuplicateTemplate={onDuplicateTemplate}
            onDeleteCustomTemplate={onDeleteCustomTemplate}
            onToggleFavoriteTemplate={onToggleFavoriteTemplate}
            onImportDesign={onImportDesign}
          />
        )}

        {activeTab === 'stickers' && (
          <StickersTab
            design={design}
            favoriteStickerIds={favoriteStickerIds}
            onChange={onChange}
            onToggleFavorite={onToggleFavoriteSticker}
          />
        )}

        {activeTab === 'colors' && (
          <ColorsTab
            design={design}
            recentColors={recentColors}
            onChange={onChange}
            onTrackRecentColor={onTrackRecentColor}
          />
        )}

        {activeTab === 'shapes' && (
          <ShapesTab design={design} onChange={onChange} />
        )}

        {activeTab === 'eyes' && (
          <EyesTab
            design={design}
            recentColors={recentColors}
            onChange={onChange}
            onTrackRecentColor={onTrackRecentColor}
          />
        )}

        {activeTab === 'logo' && (
          <LogoTab
            design={design}
            recentColors={recentColors}
            onChange={onChange}
            onTrackRecentColor={onTrackRecentColor}
          />
        )}

        {activeTab === 'background' && (
          <BackgroundTab
            design={design}
            recentColors={recentColors}
            onChange={onChange}
            onTrackRecentColor={onTrackRecentColor}
          />
        )}

        {activeTab === 'advanced' && (
          <AdvancedTab design={design} onChange={onChange} />
        )}
      </div>
    </section>
  );
}
