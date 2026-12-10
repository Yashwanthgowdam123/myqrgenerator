import { Ban, Heart, Search } from 'lucide-react';
import { memo, useMemo, useState } from 'react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import { STICKER_CATEGORIES, STICKER_LIBRARY, type StickerDefinition } from '../../data/stickerLibrary';
import type { QRDesignConfig, StickerCategory } from '../../types/qr';
import { buildStickerThumbnailSvg } from '../../utils/stickerRenderer';

interface StickersTabProps {
  design: QRDesignConfig;
  favoriteStickerIds: string[];
  onChange: (next: QRDesignConfig) => void;
  onToggleFavorite: (stickerId: string) => void;
}

const StickerSvgCard = memo(function StickerSvgCard({
  item,
  selected,
  isFav,
  onSelect,
  onToggleFav,
}: {
  item: StickerDefinition;
  selected: boolean;
  isFav: boolean;
  onSelect: () => void;
  onToggleFav: () => void;
}) {
  const thumbUri = useMemo(() => {
    if (item.id === 'none') return '';
    const svg = buildStickerThumbnailSvg(item.id, DEFAULT_DESIGN);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [item.id]);

  return (
    <div
      className={`relative flex flex-col items-center justify-between rounded-lg border p-2.5 transition-colors ${
        selected
          ? 'border-blue-600 bg-blue-50/70 text-blue-700'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFav();
        }}
        title={isFav ? 'Remove from favorites' : 'Save frame to favorites'}
        className={`absolute top-1.5 right-1.5 rounded p-0.5 transition-colors ${
          isFav ? 'text-blue-600' : 'text-slate-300 hover:text-slate-600'
        }`}
      >
        <Heart className={`h-3 w-3 ${isFav ? 'fill-current' : ''}`} />
      </button>

      <button
        type="button"
        onClick={onSelect}
        title={`${item.name} (${item.category})`}
        className="flex w-full flex-col items-center gap-1.5 pt-1"
      >
        <div className="flex h-14 w-full items-center justify-center">
          {item.id === 'none' ? (
            <Ban className="h-7 w-7 text-slate-400" />
          ) : (
            <img
              src={thumbUri}
              alt={item.name}
              className="h-14 w-auto max-w-full object-contain"
              loading="lazy"
            />
          )}
        </div>
        <span className="w-full truncate text-center text-[11px] font-semibold">
          {item.name}
        </span>
      </button>
    </div>
  );
});

export function StickersTab({
  design,
  favoriteStickerIds,
  onChange,
  onToggleFavorite,
}: StickersTabProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<StickerCategory | 'Favorites'>('All');

  const filteredStickers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STICKER_LIBRARY.filter((item) => {
      if (category === 'Favorites' && !favoriteStickerIds.includes(item.id)) return false;
      if (category !== 'All' && category !== 'Favorites' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.includes(q))
      );
    });
  }, [category, favoriteStickerIds, search]);

  return (
    <div className="space-y-4">
      {/* Search + Category Dropdown + Count */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stickers (e.g. coffee cup, map pin, laptop, gift box, airplane)..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as StickerCategory | 'Favorites')}
          aria-label="Filter frame category"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="All">All Categories ({STICKER_LIBRARY.length})</option>
          <option value="Favorites">Favorites ({favoriteStickerIds.length})</option>
          {STICKER_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Grid of real SVG frame thumbnails */}
      {filteredStickers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
          No frames match &ldquo;{search || category}&rdquo;.
        </div>
      ) : (
        <div className="studio-scroll grid max-h-[380px] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-5">
          {filteredStickers.map((item) => (
            <StickerSvgCard
              key={item.id}
              item={item}
              selected={design.stickerId === item.id}
              isFav={favoriteStickerIds.includes(item.id)}
              onSelect={() =>
                onChange({
                  ...design,
                  stickerId: item.id,
                  stickerLabel:
                    item.id === 'none'
                      ? ''
                      : item.defaultCta || design.stickerLabel || 'SCAN ME',
                })
              }
              onToggleFav={() => onToggleFavorite(item.id)}
            />
          ))}
        </div>
      )}

      {/* Quick Frame CTA & Colors */}
      {design.stickerId !== 'none' && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sticker-cta-input"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Call-to-Action Text
            </label>
            <input
              id="sticker-cta-input"
              type="text"
              maxLength={22}
              value={design.stickerLabel}
              onChange={(e) => onChange({ ...design, stickerLabel: e.target.value })}
              placeholder="SCAN ME"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="sticker-subtitle-input"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Optional Subtitle
            </label>
            <input
              id="sticker-subtitle-input"
              type="text"
              maxLength={28}
              value={design.stickerSubtitle}
              onChange={(e) => onChange({ ...design, stickerSubtitle: e.target.value })}
              placeholder="e.g. ANY UPI APP ACCEPTED"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
