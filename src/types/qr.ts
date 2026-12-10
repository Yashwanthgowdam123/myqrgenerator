export type InputMode =
  | 'text'
  | 'url'
  | 'upi'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'phone'
  | 'sms'
  | 'geo'
  | 'event';

export type BodyShape =
  | 'square'
  | 'rounded'
  | 'soft-square'
  | 'squircle'
  | 'dots'
  | 'diamond'
  | 'bars-h'
  | 'bars-v'
  | 'hexagon'
  | 'star'
  | 'plus'
  | 'leaf'
  | 'ring'
  | 'triangle'
  | 'connected-dots'
  | 'liquid'
  | 'mosaic'
  | 'classy'
  | 'heart';

export type EdgeShape =
  | 'square'
  | 'rounded'
  | 'circle'
  | 'soft-square'
  | 'diamond'
  | 'shield'
  | 'leaf-tl'
  | 'leaf-sym'
  | 'brackets'
  | 'double-ring'
  | 'octagon'
  | 'asymmetric'
  | 'target'
  | 'teardrop'
  | 'cut-corner'
  | 'crosshair'
  | 'studded-square'
  | 'dotted-frame';

export type InnerEyeShape =
  | 'auto'
  | 'square'
  | 'rounded'
  | 'circle'
  | 'diamond'
  | 'star'
  | 'leaf'
  | 'ring'
  | 'target'
  | 'plus'
  | 'dots-3x3';

export type StickerCategory =
  | 'All'
  | 'Food & Beverages'
  | 'Location & Travel'
  | 'Shopping & Business'
  | 'Electronics'
  | 'General & Creative'
  | 'Classic Frames';

export type StickerId = string;

export type LogoPresetId =
  | 'none'
  | 'scan-brackets'
  | 'scan-bold'
  | 'scan-circle'
  | 'rupee'
  | 'card'
  | 'wallet'
  | 'bank'
  | 'star'
  | 'heart'
  | 'verified'
  | 'store'
  | 'contact'
  | 'pdf'
  | 'percent'
  | 'globe'
  | 'wifi'
  | 'mail'
  | 'phone'
  | 'location'
  | 'calendar'
  | 'music'
  | 'video'
  | 'share'
  | 'social-x'
  | 'social-insta'
  | 'social-linkedin'
  | 'social-youtube'
  | 'social-chat'
  | 'social-code'
  | 'custom';

export type LogoShape = 'square' | 'rounded' | 'circle' | 'squircle';

export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export type GradientType = 'solid' | 'linear' | 'radial';

export interface GradientStop {
  offset: number; // 0 to 100
  color: string;
}

export type BackgroundType =
  | 'solid'
  | 'linear'
  | 'radial'
  | 'transparent'
  | 'pattern'
  | 'image';

export type BackgroundPattern =
  | 'dots'
  | 'grid'
  | 'diagonal'
  | 'marble'
  | 'paper'
  | 'waves'
  | 'hex';

export type CtaPosition = 'auto' | 'top' | 'bottom' | 'left' | 'right';
export type CtaAlign = 'left' | 'center' | 'right';
export type CtaFontFamily = 'Manrope' | 'Inter' | 'Georgia' | 'JetBrains Mono' | 'Oswald';
export type FrameShadow = 'none' | 'soft' | 'medium' | 'hard';
export type CtaIcon = 'none' | 'scan' | 'arrow' | 'spark' | 'card' | 'wifi' | 'heart' | 'star' | 'pin';

export interface UpiInput {
  payeeAddress: string;
  payeeName: string;
  amount: string;
  currency: string;
  note: string;
  transactionRef: string;
}

export interface WifiInput {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardInput {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
}

export interface EmailInput {
  to: string;
  subject: string;
  body: string;
}

export interface SmsInput {
  phone: string;
  message: string;
}

export interface GeoInput {
  latitude: string;
  longitude: string;
  label: string;
}

export interface EventInput {
  title: string;
  location: string;
  start: string;
  end: string;
  notes: string;
}

export interface InputState {
  mode: InputMode;
  text: string;
  url: string;
  upi: UpiInput;
  wifi: WifiInput;
  vcard: VCardInput;
  email: EmailInput;
  phone: string;
  sms: SmsInput;
  geo: GeoInput;
  event: EventInput;
}

export interface QRDesignConfig {
  // Frame & Typography
  stickerId: StickerId;
  stickerLabel: string;
  stickerSubtitle: string;
  stickerColor: string;
  stickerSecondaryColor: string;
  frameThickness: number; // 1 to 10
  frameBorderRadius: number; // 0 to 36
  framePadding: number; // 8 to 32
  frameShadow: FrameShadow;
  ctaFontFamily: CtaFontFamily;
  ctaFontSize: number; // 12 to 28
  ctaFontWeight: 600 | 700 | 800;
  ctaLetterSpacing: number; // 0 to 4
  ctaAlign: CtaAlign;
  ctaPosition: CtaPosition;
  ctaIcon: CtaIcon;

  // Color Engine (Data Modules)
  fgColor: string;
  fgFillType: GradientType;
  fgGradientStops: GradientStop[];
  fgGradientAngle: number;
  // Legacy aliases kept synced for compatibility
  useGradient: boolean;
  gradientEndColor: string;
  gradientAngle: number;

  // Finder Eye Customization & Colors
  edgeShape: EdgeShape;
  innerEyeShape: InnerEyeShape;
  syncEyeColor: boolean;
  syncAllFinders: boolean;
  eyeColor: string;
  innerEyeColor: string;
  syncOuterInnerEyeColor: boolean;
  eyeColorTL: string;
  eyeColorTR: string;
  eyeColorBL: string;
  innerEyeColorTL: string;
  innerEyeColorTR: string;
  innerEyeColorBL: string;

  // Module Shapes & Geometry
  bodyShape: BodyShape;
  moduleScale: number; // 0.65 to 1.0
  moduleRoundness: number; // 0 to 1
  moduleSpacing: number; // 0 to 0.25

  // Logo & Branding
  logoId: LogoPresetId;
  customLogoDataUrl: string | null;
  logoScale: number; // 0.12 to 0.30
  logoPadding: number; // 0 to 12
  logoBgColor: string;
  logoTransparentBg: boolean;
  logoBorderRadius: number; // 0 to 50 (%)
  logoShape: LogoShape;
  excavateLogo: boolean;

  // Background
  bgType: BackgroundType;
  bgColor: string;
  bgGradientEnd: string;
  bgGradientAngle: number;
  bgPattern: BackgroundPattern;
  bgPatternColor: string;
  bgImageDataUrl: string | null;
  quietZoneColor: string;

  // Error Correction & Quiet Zone
  errorCorrection: ErrorCorrection;
  quietZoneModules: number; // minimum 4
}

export interface QRMatrixData {
  size: number;
  modules: boolean[][];
  byteLength: number;
  totalModules: number;
  darkModules: number;
  densityPercent: number;
  version: number;
  error: string | null;
}

export interface QRTemplate {
  id: string;
  name: string;
  category: StickerCategory;
  description: string;
  isCustom?: boolean;
  design: Partial<QRDesignConfig>;
}

export interface QRValidationResult {
  decoded: boolean;
  decodedText: string | null;
  matchesPayload: boolean;
  contrastRatio: number;
  quietZoneOk: boolean;
  logoCoveragePercent: number;
  experimentalShapes: boolean;
  warnings: string[];
  checkedAt: number;
}

export interface SavedQRRecord {
  id: string;
  createdAt: string;
  label: string;
  mode: InputMode;
  payload: string;
  inputSnapshot: InputState;
  design: QRDesignConfig;
  matrixSize: number;
  byteLength: number;
  densityPercent: number;
}
