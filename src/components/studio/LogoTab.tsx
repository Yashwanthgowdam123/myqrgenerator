import {
  Ban,
  Calendar,
  Code2,
  CreditCard,
  Globe,
  Heart,
  IndianRupee,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Music,
  Percent,
  Phone,
  Play,
  RotateCcw,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Upload,
  UserSquare2,
  Wallet,
  Wifi,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { DEFAULT_DESIGN } from '../../data/defaultDesign';
import type { LogoPresetId, LogoShape, QRDesignConfig } from '../../types/qr';
import { sanitizeSvgToDataUrl } from '../../utils/colorUtils';
import { ColorInputControl } from './ColorInputControl';

interface LogoTabProps {
  design: QRDesignConfig;
  recentColors: string[];
  onChange: (next: QRDesignConfig) => void;
  onTrackRecentColor: (hex: string) => void;
}

const LOGO_PRESETS: Array<{ id: LogoPresetId; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'scan-brackets', label: 'Scan Frame' },
  { id: 'scan-bold', label: 'Scan Badge' },
  { id: 'scan-circle', label: 'Scan Ring' },
  { id: 'rupee', label: 'UPI ₹ Pay' },
  { id: 'card', label: 'Pay Card' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'bank', label: 'Bank' },
  { id: 'globe', label: 'Website' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'mail', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'location', label: 'Location' },
  { id: 'calendar', label: 'Event' },
  { id: 'contact', label: 'Contact' },
  { id: 'store', label: 'Storefront' },
  { id: 'verified', label: 'Verified' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'pdf', label: 'PDF' },
  { id: 'percent', label: 'Offer %' },
  { id: 'music', label: 'Audio' },
  { id: 'video', label: 'Video' },
  { id: 'share', label: 'Share' },
  { id: 'social-x', label: 'X' },
  { id: 'social-insta', label: 'Instagram' },
  { id: 'social-linkedin', label: 'LinkedIn' },
  { id: 'social-youtube', label: 'YouTube' },
  { id: 'social-chat', label: 'Chat' },
  { id: 'social-code', label: 'Code' },
];

function LogoPresetThumb({ id }: { id: LogoPresetId }) {
  switch (id) {
    case 'none':
      return <Ban className="h-4 w-4 text-slate-400" />;
    case 'scan-brackets':
      return <span className="font-display text-[9px] font-extrabold">[SCAN]</span>;
    case 'scan-bold':
      return <span className="rounded bg-slate-900 px-1 py-0.5 font-display text-[8px] font-extrabold text-white">SCAN</span>;
    case 'scan-circle':
      return <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-current text-[7px] font-extrabold">QR</span>;
    case 'rupee':
      return <IndianRupee className="h-4 w-4" />;
    case 'card':
      return <CreditCard className="h-4 w-4" />;
    case 'wallet':
      return <Wallet className="h-4 w-4" />;
    case 'bank':
      return <Landmark className="h-4 w-4" />;
    case 'globe':
      return <Globe className="h-4 w-4" />;
    case 'wifi':
      return <Wifi className="h-4 w-4" />;
    case 'mail':
      return <Mail className="h-4 w-4" />;
    case 'phone':
      return <Phone className="h-4 w-4" />;
    case 'location':
      return <MapPin className="h-4 w-4" />;
    case 'calendar':
      return <Calendar className="h-4 w-4" />;
    case 'contact':
      return <UserSquare2 className="h-4 w-4" />;
    case 'store':
      return <Store className="h-4 w-4" />;
    case 'verified':
      return <ShieldCheck className="h-4 w-4" />;
    case 'star':
      return <Star className="h-4 w-4" />;
    case 'heart':
      return <Heart className="h-4 w-4" />;
    case 'pdf':
      return <span className="font-display text-[10px] font-extrabold">PDF</span>;
    case 'percent':
      return <Percent className="h-4 w-4" />;
    case 'music':
      return <Music className="h-4 w-4" />;
    case 'video':
    case 'social-youtube':
      return <Play className="h-4 w-4" />;
    case 'share':
      return <Share2 className="h-4 w-4" />;
    case 'social-x':
      return <span className="font-display text-xs font-extrabold">𝕏</span>;
    case 'social-insta':
      return <span className="font-display text-[10px] font-extrabold">IG</span>;
    case 'social-linkedin':
      return <span className="font-display text-[10px] font-extrabold">in</span>;
    case 'social-chat':
      return <MessageCircle className="h-4 w-4" />;
    case 'social-code':
      return <Code2 className="h-4 w-4" />;
    default:
      return null;
  }
}

export function LogoTab({ design, recentColors, onChange, onTrackRecentColor }: LogoTabProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasLogo =
    design.logoId !== 'none' &&
    (design.logoId !== 'custom' || Boolean(design.customLogoDataUrl));

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);

    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

    if (!allowed.includes(file.type) && !isSvg) {
      setUploadError('Please upload a PNG, JPG, WebP, or SVG file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Logo file must be under 5 MB.');
      return;
    }

    if (isSvg) {
      const raw = await file.text();
      const sanitized = sanitizeSvgToDataUrl(raw);
      if (!sanitized) {
        setUploadError('Could not parse SVG file safely.');
        return;
      }
      onChange({
        ...design,
        logoId: 'custom',
        customLogoDataUrl: sanitized,
        errorCorrection: 'H',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          ...design,
          logoId: 'custom',
          customLogoDataUrl: reader.result,
          errorCorrection: 'H',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const resetLogo = () => {
    onChange({
      ...design,
      logoId: DEFAULT_DESIGN.logoId,
      customLogoDataUrl: null,
      logoScale: DEFAULT_DESIGN.logoScale,
      logoPadding: DEFAULT_DESIGN.logoPadding,
      logoBgColor: DEFAULT_DESIGN.logoBgColor,
      logoTransparentBg: DEFAULT_DESIGN.logoTransparentBg,
      logoBorderRadius: DEFAULT_DESIGN.logoBorderRadius,
      logoShape: DEFAULT_DESIGN.logoShape,
      excavateLogo: DEFAULT_DESIGN.excavateLogo,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Center Icon Library
          </span>
          <p className="text-[11px] text-slate-500">
            Select a built-in brand icon or upload your own PNG, JPG, WebP, or sanitized SVG
          </p>
        </div>
        <button
          type="button"
          onClick={resetLogo}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Logo
        </button>
      </div>

      {/* Auto Error Correction Notice */}
      {hasLogo && design.errorCorrection !== 'H' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
          <span>Error Correction Level H (30%) is recommended when a center logo is active.</span>
          <button
            type="button"
            onClick={() => onChange({ ...design, errorCorrection: 'H' })}
            className="rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
          >
            Switch to Level H
          </button>
        </div>
      )}

      {/* Built-in Icon Grid */}
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {LOGO_PRESETS.map((item) => {
          const selected = design.logoId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onChange({
                  ...design,
                  logoId: item.id,
                  errorCorrection: item.id === 'none' ? design.errorCorrection : 'H',
                })
              }
              className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-colors ${
                selected
                  ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <LogoPresetThumb id={item.id} />
              <span className="w-full truncate text-center text-[10px] font-medium">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFileUpload(e.dataTransfer.files[0]);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-4 text-center transition-colors ${
          dragActive
            ? 'border-blue-600 bg-blue-50/60'
            : 'border-slate-300 hover:border-blue-500 hover:bg-slate-50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFileUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {design.customLogoDataUrl ? (
          <div className="flex items-center gap-3">
            <img
              src={design.customLogoDataUrl}
              alt="Custom logo preview"
              className="h-10 w-10 rounded-md border border-slate-200 bg-white object-contain p-0.5"
            />
            <div className="text-left">
              <p className="text-xs font-semibold text-slate-900">Custom Logo Loaded</p>
              <p className="text-[11px] text-slate-500">Click or drop another PNG, JPG, WebP, or SVG</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange({
                  ...design,
                  customLogoDataUrl: null,
                  logoId: design.logoId === 'custom' ? 'none' : design.logoId,
                });
              }}
              title="Remove uploaded logo"
              className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <Upload className="h-5 w-5 text-blue-600" />
            <p className="text-xs font-semibold text-slate-700">
              Drag &amp; drop or click to upload logo
            </p>
            <p className="text-[11px] text-slate-500">
              PNG, JPG, WebP, or SVG (auto-sanitized) · Max 5 MB
            </p>
          </div>
        )}
      </div>

      {uploadError && (
        <p className="text-xs font-medium text-red-600">{uploadError}</p>
      )}

      {/* Logo Geometry & Backdrop Controls */}
      {hasLogo && (
        <div className="space-y-4 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Logo Size</span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {Math.round(design.logoScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.12}
                max={0.3}
                step={0.01}
                value={design.logoScale}
                onChange={(e) => onChange({ ...design, logoScale: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Padding</span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {design.logoPadding ?? 4}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={1}
                value={design.logoPadding ?? 4}
                onChange={(e) => onChange({ ...design, logoPadding: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Badge Radius</span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {design.logoBorderRadius ?? 22}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={2}
                value={design.logoBorderRadius ?? 22}
                onChange={(e) => onChange({ ...design, logoBorderRadius: Number(e.target.value) })}
                className="w-full accent-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <span className="block text-xs font-semibold text-slate-700">Logo Badge Shape</span>
              <div className="grid grid-cols-4 gap-1 rounded-md bg-white p-1 border border-slate-200 text-[11px] font-semibold">
                {(['square', 'rounded', 'circle', 'squircle'] as LogoShape[]).map((sh) => (
                  <button
                    key={sh}
                    type="button"
                    onClick={() => onChange({ ...design, logoShape: sh })}
                    className={`rounded py-1 capitalize transition-colors ${
                      (design.logoShape ?? 'rounded') === sh
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {sh}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium text-slate-700">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={design.excavateLogo}
                    onChange={(e) => onChange({ ...design, excavateLogo: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Clear Modules Behind Logo
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={design.logoTransparentBg ?? false}
                    onChange={(e) => onChange({ ...design, logoTransparentBg: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  Transparent Backdrop
                </label>
              </div>
            </div>

            {!design.logoTransparentBg && (
              <ColorInputControl
                label="Logo Backdrop Color"
                value={design.logoBgColor || '#FFFFFF'}
                recentColors={recentColors}
                onChange={(hex) => {
                  onTrackRecentColor(hex);
                  onChange({ ...design, logoBgColor: hex });
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
