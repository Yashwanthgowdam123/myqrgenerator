import type {
  BackgroundPattern,
  CtaIcon,
  FrameShadow,
  QRDesignConfig,
} from '../types/qr';

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface StickerLayoutResult {
  viewBox: string;
  width: number;
  height: number;
  qrOffsetX: number;
  qrOffsetY: number;
  qrBoxSize: number;
  defs: string;
  under: string;
  over: string;
}

function renderBgPatternDef(pattern: BackgroundPattern, bg: string, stroke: string): string {
  switch (pattern) {
    case 'dots':
      return `<pattern id="qr-bg-pat" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${bg}" /><circle cx="8" cy="8" r="2" fill="${stroke}" opacity="0.6" /></pattern>`;
    case 'grid':
      return `<pattern id="qr-bg-pat" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="${bg}" /><path d="M 20 0 L 0 0 0 20" fill="none" stroke="${stroke}" stroke-width="1" opacity="0.7" /></pattern>`;
    case 'diagonal':
      return `<pattern id="qr-bg-pat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${bg}" /><line x1="0" y1="0" x2="0" y2="14" stroke="${stroke}" stroke-width="3" opacity="0.45" /></pattern>`;
    case 'marble':
      return `<pattern id="qr-bg-pat" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="${bg}" /><path d="M0 24 Q 35 8 70 28 T 120 18 M0 68 Q 42 88 84 62 T 120 76 M14 120 Q 52 92 98 112" fill="none" stroke="${stroke}" stroke-width="1.6" opacity="0.55" /><path d="M0 98 Q 30 82 65 96 T 120 92" fill="none" stroke="${stroke}" stroke-width="0.9" opacity="0.4" /></pattern>`;
    case 'paper':
      return `<pattern id="qr-bg-pat" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${bg}" /><circle cx="7" cy="9" r="0.8" fill="${stroke}" opacity="0.55" /><circle cx="23" cy="17" r="0.7" fill="${stroke}" opacity="0.45" /><circle cx="34" cy="6" r="0.9" fill="${stroke}" opacity="0.4" /><circle cx="15" cy="31" r="0.7" fill="${stroke}" opacity="0.5" /><circle cx="31" cy="29" r="0.8" fill="${stroke}" opacity="0.45" /></pattern>`;
    case 'waves':
      return `<pattern id="qr-bg-pat" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="${bg}" /><path d="M0 10 Q 10 2 20 10 T 40 10" fill="none" stroke="${stroke}" stroke-width="1.4" opacity="0.5" /></pattern>`;
    case 'hex':
      return `<pattern id="qr-bg-pat" width="28" height="48" patternUnits="userSpaceOnUse"><rect width="28" height="48" fill="${bg}" /><path d="M14 0 L28 8 L28 24 L14 32 L0 24 L0 8 Z M14 32 L28 40 L28 48 M14 32 L0 40 L0 48" fill="none" stroke="${stroke}" stroke-width="1.1" opacity="0.55" /></pattern>`;
  }
}

function renderShadowFilter(shadow: FrameShadow): string {
  switch (shadow) {
    case 'soft':
      return `<filter id="qr-frame-shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0A1628" flood-opacity="0.14" /></filter>`;
    case 'medium':
      return `<filter id="qr-frame-shadow" x="-12%" y="-12%" width="124%" height="124%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#0A1628" flood-opacity="0.22" /></filter>`;
    case 'hard':
      return `<filter id="qr-frame-shadow" x="-10%" y="-10%" width="124%" height="124%"><feDropShadow dx="5" dy="6" stdDeviation="0" flood-color="#0A1628" flood-opacity="0.32" /></filter>`;
    default:
      return '';
  }
}

function renderCtaIconSvg(icon: CtaIcon, x: number, y: number, size: number, color: string): string {
  if (icon === 'none') return '';
  const k = size / 24;
  const gStart = `<g transform="translate(${(x - size / 2).toFixed(1)}, ${(y - size / 2).toFixed(1)}) scale(${k.toFixed(3)})" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
  switch (icon) {
    case 'scan':
      return `${gStart}<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10"/></g>`;
    case 'arrow':
      return `${gStart}<path d="M5 12h14M13 5l7 7-7 7"/></g>`;
    case 'spark':
      return `${gStart}<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/></g>`;
    case 'card':
      return `${gStart}<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></g>`;
    case 'wifi':
      return `${gStart}<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01"/></g>`;
    case 'heart':
      return `${gStart}<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></g>`;
    case 'star':
      return `${gStart}<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></g>`;
    case 'pin':
      return `${gStart}<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></g>`;
    default:
      return '';
  }
}

function renderTypographyBlock(
  design: QRDesignConfig,
  cx: number,
  cy: number,
  boxW: number,
  textColor: string,
  fontScale = 1
): string {
  const label = escapeXml((design.stickerLabel || 'SCAN ME').slice(0, 22));
  const sub = design.stickerSubtitle ? escapeXml(design.stickerSubtitle.slice(0, 28)) : '';
  const font = escapeXml(design.ctaFontFamily || 'Manrope');
  const fontSize = Math.round((design.ctaFontSize || 19) * fontScale);
  const weight = design.ctaFontWeight || 800;
  const spacing = design.ctaLetterSpacing ?? 1.5;

  let anchor = 'middle';
  let tx = cx;
  if (design.ctaAlign === 'left') {
    anchor = 'start';
    tx = cx - boxW / 2 + 12;
  } else if (design.ctaAlign === 'right') {
    anchor = 'end';
    tx = cx + boxW / 2 - 12;
  }

  const iconSize = Math.min(18, fontSize * 0.92);
  const iconOffset = design.ctaIcon !== 'none' && design.ctaAlign === 'center' ? iconSize * 0.65 : 0;
  const iconMarkup =
    design.ctaIcon !== 'none'
      ? renderCtaIconSvg(
          design.ctaIcon,
          design.ctaAlign === 'left'
            ? tx + 8
            : design.ctaAlign === 'right'
              ? tx - 8
              : cx - Math.min(boxW * 0.34, label.length * fontSize * 0.28 + 14),
          sub ? cy - 6 : cy,
          iconSize,
          textColor
        )
      : '';

  const mainY = sub ? cy - 6 : cy;
  const subY = cy + fontSize * 0.68;

  return `${iconMarkup}
    <text x="${(tx + iconOffset).toFixed(1)}" y="${mainY.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="central" font-family="${font}, system-ui, sans-serif" font-weight="${weight}" font-size="${fontSize}" letter-spacing="${spacing}" fill="${textColor}">${label}</text>
    ${
      sub
        ? `<text x="${tx.toFixed(1)}" y="${subY.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="central" font-family="${font}, system-ui, sans-serif" font-weight="600" font-size="${Math.max(9, Math.round(fontSize * 0.52))}" letter-spacing="1.1" fill="${textColor}" opacity="0.88">${sub}</text>`
        : ''
    }`;
}

export function renderStickerFrame(design: QRDesignConfig, qrBoxSize = 240): StickerLayoutResult {
  const id = design.stickerId || 'none';
  const c = design.stickerColor || '#0A1628';
  const c2 = design.stickerSecondaryColor || '#2563EB';
  const pad = Math.max(8, Math.min(32, design.framePadding ?? 16));
  const sw = Math.max(2, Math.min(10, design.frameThickness ?? 4));
  const rad = Math.max(0, Math.min(36, design.frameBorderRadius ?? 16));
  const shadowAttr = design.frameShadow !== 'none' ? ' filter="url(#qr-frame-shadow)"' : '';

  let defs = renderShadowFilter(design.frameShadow);
  let outerFill = design.bgType === 'transparent' ? 'none' : design.bgColor;
  let outerImageLayer = '';

  if (design.bgType === 'linear') {
    const a = ((design.bgGradientAngle ?? 135) * Math.PI) / 180;
    const x1 = 50 - Math.cos(a) * 50;
    const y1 = 50 - Math.sin(a) * 50;
    const x2 = 50 + Math.cos(a) * 50;
    const y2 = 50 + Math.sin(a) * 50;
    defs += `<linearGradient id="qr-outer-bg" x1="${x1.toFixed(0)}%" y1="${y1.toFixed(0)}%" x2="${x2.toFixed(0)}%" y2="${y2.toFixed(0)}%"><stop offset="0%" stop-color="${design.bgColor}" /><stop offset="100%" stop-color="${design.bgGradientEnd}" /></linearGradient>`;
    outerFill = 'url(#qr-outer-bg)';
  } else if (design.bgType === 'radial') {
    defs += `<radialGradient id="qr-outer-bg" cx="50%" cy="50%" r="68%"><stop offset="0%" stop-color="${design.bgColor}" /><stop offset="100%" stop-color="${design.bgGradientEnd}" /></radialGradient>`;
    outerFill = 'url(#qr-outer-bg)';
  } else if (design.bgType === 'pattern') {
    defs += renderBgPatternDef(design.bgPattern, design.bgColor, design.bgPatternColor);
    outerFill = 'url(#qr-bg-pat)';
  } else if (design.bgType === 'image' && design.bgImageDataUrl) {
    outerFill = design.bgColor;
    outerImageLayer = `<image href="${escapeXml(design.bgImageDataUrl)}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" opacity="0.92" />`;
  }

  // Interior fill for die-cut object silhouettes stays crisp white/quietZoneColor for reliable scanning
  const bodyFill = design.quietZoneColor || '#FFFFFF';
  const qzColor = design.bgType === 'transparent' ? 'none' : bodyFill;
  const contrastText = '#FFFFFF';

  if (id === 'none') {
    if (design.bgType === 'pattern' || design.bgType === 'image') {
      const total = qrBoxSize + pad * 2;
      const bgRect = `<rect width="${total}" height="${total}" rx="${rad}" fill="${outerFill}" ${shadowAttr} />${outerImageLayer}`;
      const innerQz =
        qzColor !== 'none'
          ? `<rect x="${pad}" y="${pad}" width="${qrBoxSize}" height="${qrBoxSize}" rx="${Math.max(4, rad - 4)}" fill="${qzColor}" />`
          : '';
      return {
        viewBox: `0 0 ${total} ${total}`,
        width: total,
        height: total,
        qrOffsetX: pad,
        qrOffsetY: pad,
        qrBoxSize,
        defs,
        under: `${bgRect}${innerQz}`,
        over: '',
      };
    }

    return {
      viewBox: `0 0 ${qrBoxSize} ${qrBoxSize}`,
      width: qrBoxSize,
      height: qrBoxSize,
      qrOffsetX: 0,
      qrOffsetY: 0,
      qrBoxSize,
      defs,
      under:
        outerFill !== 'none'
          ? `<rect width="${qrBoxSize}" height="${qrBoxSize}" rx="${rad}" fill="${outerFill}" />${outerImageLayer}`
          : '',
      over: '',
    };
  }

  // Explicit Left or Right side-CTA layout override
  if (design.ctaPosition === 'left' || design.ctaPosition === 'right') {
    const sideW = 148;
    const totalW = qrBoxSize + pad * 2 + sideW;
    const totalH = qrBoxSize + pad * 2;
    const qrX = design.ctaPosition === 'left' ? sideW + pad : pad;
    const qrY = pad;
    const ctaCx =
      design.ctaPosition === 'left' ? sideW / 2 + 8 : qrBoxSize + pad * 2 + sideW / 2 - 8;
    const ctaCy = totalH / 2;

    const bgRect =
      outerFill !== 'none'
        ? `<rect width="${totalW}" height="${totalH}" rx="${rad}" fill="${outerFill}" ${shadowAttr} />${outerImageLayer}`
        : '';
    const borderRect = `<rect x="${sw / 2}" y="${sw / 2}" width="${totalW - sw}" height="${totalH - sw}" rx="${Math.max(2, rad - 2)}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />`;
    const bannerX = design.ctaPosition === 'left' ? 12 : qrBoxSize + pad * 2;
    const banner = `<rect x="${bannerX}" y="${pad}" width="${sideW - 12}" height="${qrBoxSize}" rx="${Math.max(6, rad - 6)}" fill="${c}" />`;
    const qrBackdrop = `<rect x="${qrX}" y="${qrY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="10" fill="${bodyFill}" />`;

    return {
      viewBox: `0 0 ${totalW} ${totalH}`,
      width: totalW,
      height: totalH,
      qrOffsetX: qrX,
      qrOffsetY: qrY,
      qrBoxSize,
      defs,
      under: `${bgRect}${borderRect}${banner}${renderTypographyBlock(design, ctaCx, ctaCy, sideW - 20, contrastText)}${qrBackdrop}`,
      over: '',
    };
  }

  // Helper to wrap custom object canvas cleanly with optional background (solid/gradient/pattern/image) or transparent die-cut
  const makeResult = (
    w: number,
    h: number,
    qrX: number,
    qrY: number,
    art: string,
    ctaX: number,
    ctaY: number,
    ctaW: number,
    ctaTextColor = contrastText,
    ctaScale = 1
  ): StickerLayoutResult => {
    const bgCanvas =
      outerFill !== 'none'
        ? `<rect width="${w}" height="${h}" rx="${rad}" fill="${outerFill}" ${shadowAttr} />${outerImageLayer}`
        : '';
    const qzRect = `<rect x="${qrX}" y="${qrY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="6" fill="${bodyFill}" />`;
    const typo = renderTypographyBlock(design, ctaX, ctaY, ctaW, ctaTextColor, ctaScale);
    return {
      viewBox: `0 0 ${w} ${h}`,
      width: w,
      height: h,
      qrOffsetX: qrX,
      qrOffsetY: qrY,
      qrBoxSize,
      defs,
      under: `${bgCanvas}<g ${outerFill === 'none' ? shadowAttr : ''}>${art}</g>${qzRect}${typo}`,
      over: '',
    };
  };

  const hasSub = Boolean(design.stickerSubtitle?.trim());

  // ============================================================================
  // 1. FOOD & BEVERAGES (6 OBJECT-SHAPED STICKERS)
  // ============================================================================

  if (id === 'coffee-cup') {
    const w = 360;
    const h = 424;
    const qrX = 60;
    const qrY = 78;
    const art = `
      <rect x="84" y="10" width="192" height="22" rx="7" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M52 32 H308 L296 52 H64 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="34" y="48" width="292" height="18" rx="6" fill="${c}" />
      <path d="M24 66 H336 L300 408 Q298 416 288 416 H72 Q62 416 60 408 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M50 328 H310 L300 408 Q298 416 288 416 H72 Q62 416 60 408 Z" fill="${c}" />
      <line x1="66" y1="336" x2="294" y2="336" stroke="${c2}" stroke-width="2.5" opacity="0.7" />
    `;
    return makeResult(w, h, qrX, qrY, art, 180, 372, 224);
  }

  if (id === 'coffee-mug-steam') {
    const w = 384;
    const h = 424;
    const qrX = 52;
    const qrY = 82;
    const art = `
      <path d="M126 56 Q114 40 128 28 Q140 16 126 6" fill="none" stroke="${c2}" stroke-width="${sw}" stroke-linecap="round" />
      <path d="M172 54 Q160 36 174 24 Q186 12 172 4" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" />
      <path d="M218 56 Q206 40 220 28 Q232 16 218 6" fill="none" stroke="${c2}" stroke-width="${sw}" stroke-linecap="round" />
      <path d="M312 114 H340 C370 114 374 142 374 188 C374 234 370 264 340 264 H312" fill="none" stroke="${c}" stroke-width="${sw + 8}" stroke-linecap="round" />
      <path d="M312 114 H340 C364 114 366 142 366 188 C366 234 364 264 340 264 H312" fill="none" stroke="${bodyFill}" stroke-width="${sw + 1}" stroke-linecap="round" />
      <path d="M32 66 H312 V312 Q312 372 254 372 H90 Q32 372 32 312 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M20 390 H324 Q306 414 276 414 H68 Q38 414 20 390 Z" fill="${c}" />
      <rect x="52" y="330" width="240" height="44" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 352, 220);
  }

  if (id === 'beer-mug') {
    const w = 384;
    const h = 424;
    const qrX = 52;
    const qrY = 98;
    const art = `
      <path d="M312 132 H342 C368 132 372 156 372 212 C372 268 368 290 342 290 H312" fill="none" stroke="${c}" stroke-width="${sw + 9}" stroke-linecap="round" />
      <path d="M312 132 H342 C362 132 364 156 364 212 C364 268 362 290 342 290 H312" fill="none" stroke="${bodyFill}" stroke-width="${sw + 1}" stroke-linecap="round" />
      <path d="M32 82 H312 V388 Q312 406 294 406 H50 Q32 406 32 388 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M24 82 C16 62 32 42 54 44 C64 20 96 14 120 26 C140 6 184 6 206 24 C230 12 268 18 278 42 C304 38 326 60 318 82 C312 94 294 94 282 86 C268 96 244 96 232 86 C214 98 186 98 172 86 C154 98 128 98 112 86 C96 98 72 96 60 86 L56 122 Q56 132 46 132 Q36 132 36 122 V88 C30 88 26 86 24 82 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="96" cy="48" r="6" fill="none" stroke="${c2}" stroke-width="2.2" />
      <circle cx="234" cy="46" r="5" fill="none" stroke="${c2}" stroke-width="2.2" />
      <path d="M32 344 H312 V388 Q312 406 294 406 H50 Q32 406 32 388 Z" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 375, 240);
  }

  if (id === 'juice-glass') {
    const w = 368;
    const h = 434;
    const qrX = 56;
    const qrY = 94;
    const art = `
      <circle cx="304" cy="80" r="36" fill="${bodyFill}" stroke="${c2}" stroke-width="${sw}" />
      <circle cx="304" cy="80" r="24" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="6 5" />
      <path d="M226 84 L258 14 L318 24" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M226 84 L258 14 L318 24" fill="none" stroke="${bodyFill}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M26 82 H326 L296 410 Q294 420 284 420 H68 Q58 420 56 410 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M36 94 H316" stroke="${c2}" stroke-width="2.5" opacity="0.55" />
      <path d="M46 342 H306 L296 410 Q294 420 284 420 H68 Q58 420 56 410 Z" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 176, 381, 220);
  }

  if (id === 'water-bottle') {
    const w = 328;
    const h = 454;
    const qrX = 44;
    const qrY = 122;
    const art = `
      <rect x="122" y="10" width="84" height="30" rx="6" fill="${c}" />
      <line x1="138" y1="14" x2="138" y2="36" stroke="${bodyFill}" stroke-width="2" opacity="0.6" />
      <line x1="164" y1="14" x2="164" y2="36" stroke="${bodyFill}" stroke-width="2" opacity="0.6" />
      <line x1="190" y1="14" x2="190" y2="36" stroke="${bodyFill}" stroke-width="2" opacity="0.6" />
      <rect x="114" y="40" width="100" height="14" rx="5" fill="${c2}" />
      <path d="M122 54 H206 C214 78 298 86 298 124 V414 Q298 440 272 440 H56 Q30 440 30 414 V124 C30 86 114 78 122 54 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M58 92 Q164 82 270 92" fill="none" stroke="${c2}" stroke-width="2.5" opacity="0.45" />
      <rect x="30" y="370" width="268" height="52" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 164, 396, 240);
  }

  if (id === 'popcorn-bucket') {
    const w = 368;
    const h = 434;
    const qrX = 64;
    const qrY = 100;
    const art = `
      <path d="M34 86 C18 66 36 42 64 46 C72 18 112 10 138 30 C158 6 210 6 230 30 C256 10 296 18 304 46 C332 42 350 66 334 86 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="110" cy="48" r="10" fill="none" stroke="${c2}" stroke-width="2.4" />
      <circle cx="184" cy="40" r="12" fill="none" stroke="${c2}" stroke-width="2.4" />
      <circle cx="258" cy="48" r="10" fill="none" stroke="${c2}" stroke-width="2.4" />
      <path d="M22 86 H346 L310 418 H58 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M22 86 H346 L343 102 H25 Z" fill="${c2}" />
      <path d="M51 348 H317 L310 418 H58 Z" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 184, 383, 224);
  }

  // ============================================================================
  // 2. LOCATION & TRAVEL (8 OBJECT-SHAPED STICKERS)
  // ============================================================================

  if (id === 'map-pin') {
    const w = 400;
    const h = 468;
    const qrX = 80;
    const qrY = 76;
    const art = `
      <path d="M200 10 C96 10 14 92 14 196 C14 278 52 332 108 380 L200 458 L292 380 C348 332 386 278 386 196 C386 92 304 10 200 10 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="200" cy="196" r="176" fill="none" stroke="${c2}" stroke-width="2" opacity="0.35" />
      <rect x="108" y="330" width="184" height="46" rx="22" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 200, 353, 168, contrastText, 0.9);
  }

  if (id === 'folded-map') {
    const w = 396;
    const h = 408;
    const qrX = 78;
    const qrY = 56;
    const art = `
      <path d="M16 32 L134 12 L262 32 L380 12 V366 L262 386 L134 366 L16 386 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <line x1="134" y1="12" x2="134" y2="52" stroke="${c2}" stroke-width="2.5" stroke-dasharray="5 5" />
      <line x1="262" y1="32" x2="262" y2="52" stroke="${c2}" stroke-width="2.5" stroke-dasharray="5 5" />
      <line x1="134" y1="306" x2="134" y2="366" stroke="${c2}" stroke-width="2.5" stroke-dasharray="5 5" />
      <line x1="262" y1="306" x2="262" y2="386" stroke="${c2}" stroke-width="2.5" stroke-dasharray="5 5" />
      <path d="M36 108 Q54 78 66 112" fill="none" stroke="${c2}" stroke-width="3" stroke-dasharray="4 4" />
      <circle cx="348" cy="76" r="9" fill="${c2}" />
      <rect x="64" y="314" width="268" height="48" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 198, 338, 240);
  }

  if (id === 'suitcase') {
    const w = 356;
    const h = 444;
    const qrX = 58;
    const qrY = 82;
    const art = `
      <path d="M126 62 V24 Q126 12 138 12 H218 Q230 12 230 24 V62" fill="none" stroke="${c}" stroke-width="${sw + 4}" stroke-linecap="round" />
      <rect x="114" y="10" width="128" height="16" rx="8" fill="${c}" />
      <rect x="68" y="388" width="44" height="36" rx="14" fill="${c}" />
      <rect x="244" y="388" width="44" height="36" rx="14" fill="${c}" />
      <rect x="26" y="62" width="304" height="332" rx="28" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M26 98 Q26 62 62 62 H74 Q50 86 26 110 Z" fill="${c2}" opacity="0.8" />
      <path d="M330 98 Q330 62 294 62 H282 Q306 86 330 110 Z" fill="${c2}" opacity="0.8" />
      <rect x="46" y="334" width="264" height="46" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 178, 357, 240);
  }

  if (id === 'passport') {
    const w = 344;
    const h = 434;
    const qrX = 56;
    const qrY = 92;
    const art = `
      <rect x="18" y="14" width="308" height="406" rx="20" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M18 34 A20 20 0 0 1 38 14 H46 V420 H38 A20 20 0 0 1 18 400 Z" fill="${c}" />
      <circle cx="182" cy="52" r="22" fill="none" stroke="${c2}" stroke-width="2.5" />
      <ellipse cx="182" cy="52" rx="10" ry="22" fill="none" stroke="${c2}" stroke-width="2" />
      <line x1="160" y1="52" x2="204" y2="52" stroke="${c2}" stroke-width="2" />
      <rect x="60" y="348" width="244" height="48" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 182, 372, 224);
  }

  if (id === 'airplane') {
    const w = 440;
    const h = 436;
    const qrX = 100;
    const qrY = 72;
    const art = `
      <path d="M220 12 C252 12 272 52 272 96 L424 196 L424 246 L272 214 V334 L334 382 V418 L220 392 L106 418 V382 L168 334 V214 L16 246 V196 L168 96 C168 52 188 12 220 12 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M196 42 H244" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <rect x="82" y="58" width="276" height="270" rx="34" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="116" y="334" width="208" height="46" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 220, 357, 192, contrastText, 0.92);
  }

  if (id === 'bus') {
    const w = 392;
    const h = 438;
    const qrX = 76;
    const qrY = 72;
    const art = `
      <rect x="10" y="114" width="24" height="72" rx="8" fill="${c}" />
      <rect x="358" y="114" width="24" height="72" rx="8" fill="${c}" />
      <rect x="56" y="384" width="54" height="40" rx="12" fill="${c}" />
      <rect x="282" y="384" width="54" height="40" rx="12" fill="${c}" />
      <rect x="34" y="16" width="324" height="372" rx="32" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="100" y="28" width="192" height="24" rx="8" fill="${c2}" />
      <rect x="56" y="60" width="280" height="264" rx="16" fill="${bodyFill}" stroke="${c}" stroke-width="2.5" />
      <circle cx="68" cy="356" r="14" fill="${c2}" />
      <circle cx="324" cy="356" r="14" fill="${c2}" />
      <rect x="96" y="332" width="200" height="44" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 196, 354, 184, contrastText, 0.92);
  }

  if (id === 'car') {
    const w = 408;
    const h = 424;
    const qrX = 84;
    const qrY = 58;
    const art = `
      <rect x="12" y="128" width="32" height="36" rx="10" fill="${c}" />
      <rect x="364" y="128" width="32" height="36" rx="10" fill="${c}" />
      <rect x="54" y="366" width="56" height="44" rx="12" fill="${c}" />
      <rect x="298" y="366" width="56" height="44" rx="12" fill="${c}" />
      <path d="M84 18 H324 L360 132 H48 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="34" y="124" width="340" height="246" rx="34" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="66" y="42" width="276" height="268" rx="20" fill="${bodyFill}" stroke="${c}" stroke-width="2.5" />
      <circle cx="68" cy="340" r="16" fill="${c2}" />
      <circle cx="340" cy="340" r="16" fill="${c2}" />
      <rect x="104" y="316" width="200" height="44" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 204, 338, 184, contrastText, 0.92);
  }

  if (id === 'train') {
    const w = 376;
    const h = 446;
    const qrX = 68;
    const qrY = 74;
    const art = `
      <path d="M148 34 L188 12 L228 34 M124 12 H252" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M84 396 L48 434 M292 396 L328 434 M66 416 H310" stroke="${c}" stroke-width="6" stroke-linecap="round" />
      <path d="M62 36 Q188 22 314 36 L340 112 V356 Q340 396 300 396 H76 Q36 396 36 356 V112 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="52" y="60" width="272" height="266" rx="22" fill="${bodyFill}" stroke="${c}" stroke-width="2.5" />
      <circle cx="66" cy="358" r="13" fill="${c2}" />
      <circle cx="310" cy="358" r="13" fill="${c2}" />
      <rect x="92" y="334" width="192" height="46" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 357, 176, contrastText, 0.92);
  }

  // ============================================================================
  // 3. SHOPPING & BUSINESS (8 OBJECT-SHAPED STICKERS)
  // ============================================================================

  if (id === 'shopping-bag') {
    const w = 356;
    const h = 434;
    const qrX = 58;
    const qrY = 92;
    const art = `
      <path d="M124 72 V38 A54 54 0 0 1 232 38 V72" fill="none" stroke="${c}" stroke-width="${sw + 3}" stroke-linecap="round" />
      <path d="M36 72 H320 L336 418 H20 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="124" cy="90" r="4" fill="${c2}" />
      <circle cx="232" cy="90" r="4" fill="${c2}" />
      <path d="M25 344 H331 L336 418 H20 Z" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 178, 381, 240);
  }

  if (id === 'shopping-cart') {
    const w = 412;
    const h = 438;
    const qrX = 104;
    const qrY = 82;
    const art = `
      <path d="M16 28 H62 L92 84" fill="none" stroke="${c}" stroke-width="${sw + 5}" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="128" cy="404" r="22" fill="${c}" />
      <circle cx="128" cy="404" r="8" fill="${bodyFill}" />
      <circle cx="322" cy="404" r="22" fill="${c}" />
      <circle cx="322" cy="404" r="8" fill="${bodyFill}" />
      <path d="M68 74 H392 L368 338 H92 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <line x1="74" y1="106" x2="90" y2="106" stroke="${c2}" stroke-width="3" />
      <line x1="364" y1="106" x2="386" y2="106" stroke="${c2}" stroke-width="3" />
      <path d="M92 338 L104 378 H346" fill="none" stroke="${c}" stroke-width="${sw + 2}" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="96" y="336" width="260" height="46" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 226, 359, 240);
  }

  if (id === 'gift-box') {
    const w = 356;
    const h = 436;
    const qrX = 58;
    const qrY = 108;
    const art = `
      <path d="M178 52 C142 12 88 18 106 52 Z" fill="none" stroke="${c2}" stroke-width="${sw + 2}" stroke-linejoin="round" />
      <path d="M178 52 C214 12 268 18 250 52 Z" fill="none" stroke="${c2}" stroke-width="${sw + 2}" stroke-linejoin="round" />
      <circle cx="178" cy="52" r="10" fill="${c}" />
      <rect x="18" y="54" width="320" height="36" rx="8" fill="${c}" />
      <rect x="36" y="90" width="284" height="332" rx="10" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="164" y="54" width="28" height="36" fill="${c2}" />
      <rect x="36" y="358" width="284" height="64" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 178, 390, 240);
  }

  if (id === 'storefront') {
    const w = 376;
    const h = 436;
    const qrX = 68;
    const qrY = 98;
    const art = `
      <rect x="32" y="76" width="312" height="344" rx="10" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M12 72 L38 14 H338 L364 72 Z" fill="${c}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <polygon points="82,14 122,14 106,72 64,72" fill="${bodyFill}" />
      <polygon points="168,14 208,14 208,72 168,72" fill="${bodyFill}" />
      <polygon points="254,14 294,14 312,72 270,72" fill="${bodyFill}" />
      <path d="M12 72 Q36 92 60 72 Q84 92 108 72 Q132 92 156 72 Q180 92 204 72 Q228 92 252 72 Q276 92 300 72 Q324 92 364 72" fill="none" stroke="${c2}" stroke-width="4" />
      <rect x="32" y="350" width="312" height="70" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 385, 240);
  }

  if (id === 'tag-hang') {
    const w = 344;
    const h = 446;
    const qrX = 52;
    const qrY = 104;
    const art = `
      <path d="M172 34 C172 10 198 6 206 20" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round" />
      <path d="M104 34 H240 L318 102 V428 H26 V102 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="172" cy="64" r="13" fill="${bodyFill}" stroke="${c2}" stroke-width="4" />
      <rect x="26" y="358" width="292" height="70" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 393, 240);
  }

  if (id === 'wallet') {
    const w = 382;
    const h = 408;
    const qrX = 52;
    const qrY = 58;
    const art = `
      <rect x="16" y="20" width="330" height="372" rx="30" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="28" y="32" width="306" height="348" rx="22" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="6 5" />
      <path d="M306 146 H356 A18 18 0 0 1 374 164 V212 A18 18 0 0 1 356 230 H306 A18 18 0 0 1 288 212 V164 A18 18 0 0 1 306 146 Z" fill="${c}" />
      <circle cx="320" cy="188" r="10" fill="${bodyFill}" />
      <rect x="44" y="316" width="256" height="50" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 341, 232);
  }

  if (id === 'credit-card') {
    const w = 376;
    const h = 414;
    const qrX = 68;
    const qrY = 84;
    const art = `
      <rect x="16" y="16" width="344" height="382" rx="24" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="38" y="32" width="44" height="32" rx="6" fill="${c2}" />
      <line x1="38" y1="48" x2="82" y2="48" stroke="${bodyFill}" stroke-width="2" />
      <line x1="60" y1="32" x2="60" y2="64" stroke="${bodyFill}" stroke-width="2" />
      <circle cx="304" cy="48" r="14" fill="${c}" opacity="0.85" />
      <circle cx="322" cy="48" r="14" fill="${c2}" opacity="0.85" />
      <rect x="16" y="336" width="344" height="50" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 361, 240);
  }

  if (id === 'package-box') {
    const w = 368;
    const h = 434;
    const qrX = 64;
    const qrY = 90;
    const art = `
      <path d="M32 68 L64 16 H304 L336 68 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="158" y="16" width="52" height="52" fill="${c2}" />
      <rect x="32" y="68" width="304" height="350" rx="8" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="158" y="68" width="52" height="14" fill="${c2}" />
      <rect x="52" y="346" width="264" height="54" rx="6" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 184, 373, 240);
  }

  // ============================================================================
  // 4. ELECTRONICS (7 OBJECT-SHAPED STICKERS)
  // ============================================================================

  if (id === 'phone') {
    const w = 336;
    const h = 440;
    const qrX = 48;
    const qrY = 68;
    const art = `
      <rect x="10" y="114" width="10" height="36" rx="4" fill="${c}" />
      <rect x="10" y="164" width="10" height="48" rx="4" fill="${c}" />
      <rect x="316" y="134" width="10" height="54" rx="4" fill="${c}" />
      <rect x="20" y="14" width="296" height="412" rx="36" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 1}" />
      <rect x="128" y="30" width="80" height="10" rx="5" fill="${c}" />
      <rect x="36" y="328" width="264" height="56" rx="14" fill="${c}" />
      <rect x="122" y="402" width="92" height="7" rx="3.5" fill="${c2}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 168, 356, 232);
  }

  if (id === 'laptop') {
    const w = 416;
    const h = 418;
    const qrX = 88;
    const qrY = 54;
    const art = `
      <rect x="48" y="16" width="320" height="298" rx="18" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <circle cx="208" cy="30" r="4" fill="${c2}" />
      <rect x="64" y="42" width="288" height="260" rx="8" fill="${bodyFill}" stroke="${c}" stroke-width="2" />
      <path d="M48 314 H368 L402 388 Q406 402 390 402 H26 Q10 402 14 388 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="86" y="330" width="244" height="52" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 208, 356, 224);
  }

  if (id === 'desktop-monitor') {
    const w = 376;
    const h = 442;
    const qrX = 68;
    const qrY = 40;
    const art = `
      <path d="M158 348 H218 L230 406 H146 Z" fill="${c2}" />
      <rect x="92" y="406" width="192" height="20" rx="8" fill="${c}" />
      <rect x="20" y="16" width="336" height="332" rx="18" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="20" y="294" width="336" height="54" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 321, 240);
  }

  if (id === 'television') {
    const w = 404;
    const h = 432;
    const qrX = 54;
    const qrY = 74;
    const art = `
      <path d="M158 50 L110 12 M246 50 L294 12" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" />
      <circle cx="110" cy="12" r="7" fill="${c2}" />
      <circle cx="294" cy="12" r="7" fill="${c2}" />
      <path d="M76 376 L54 418 M328 376 L350 418" stroke="${c}" stroke-width="${sw + 3}" stroke-linecap="round" />
      <rect x="22" y="50" width="360" height="328" rx="26" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="40" y="64" width="268" height="260" rx="22" fill="${bodyFill}" stroke="${c}" stroke-width="2.5" />
      <circle cx="344" cy="120" r="16" fill="${c2}" />
      <circle cx="344" cy="176" r="16" fill="${c}" />
      <line x1="326" y1="226" x2="362" y2="226" stroke="${c}" stroke-width="4" stroke-linecap="round" />
      <line x1="326" y1="244" x2="362" y2="244" stroke="${c}" stroke-width="4" stroke-linecap="round" />
      <line x1="326" y1="262" x2="362" y2="262" stroke="${c}" stroke-width="4" stroke-linecap="round" />
      <rect x="48" y="328" width="252" height="40" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 174, 348, 224);
  }

  if (id === 'camera') {
    const w = 396;
    const h = 424;
    const qrX = 78;
    const qrY = 74;
    const art = `
      <rect x="48" y="34" width="42" height="16" rx="5" fill="${c2}" />
      <path d="M126 50 L152 14 H244 L270 50 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="18" y="50" width="360" height="348" rx="24" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="306" y="68" width="44" height="26" rx="6" fill="${c2}" />
      <circle cx="48" cy="198" r="10" fill="${c2}" />
      <rect x="64" y="64" width="268" height="264" rx="34" fill="none" stroke="${c}" stroke-width="2.5" />
      <rect x="58" y="336" width="280" height="48" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 198, 360, 240);
  }

  if (id === 'smartwatch') {
    const w = 348;
    const h = 456;
    const qrX = 54;
    const qrY = 92;
    const art = `
      <path d="M104 72 L116 14 H232 L244 72 Z" fill="${c}" />
      <path d="M104 362 L116 442 H232 L244 362 Z" fill="${c}" />
      <rect x="314" y="138" width="20" height="44" rx="7" fill="${c2}" />
      <rect x="314" y="200" width="14" height="40" rx="5" fill="${c}" />
      <rect x="28" y="68" width="292" height="296" rx="52" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 1}" />
      <rect x="64" y="352" width="220" height="48" rx="14" fill="${c}" stroke="${bodyFill}" stroke-width="2" />
    `;
    return makeResult(w, h, qrX, qrY, art, 174, 376, 200);
  }

  if (id === 'robot') {
    const w = 400;
    const h = 446;
    const qrX = 80;
    const qrY = 96;
    const art = `
      <line x1="200" y1="36" x2="200" y2="18" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" />
      <circle cx="200" cy="14" r="9" fill="${c2}" />
      <rect x="116" y="34" width="168" height="48" rx="18" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <circle cx="164" cy="56" r="8" fill="${c2}" />
      <circle cx="236" cy="56" r="8" fill="${c2}" />
      <rect x="14" y="148" width="28" height="106" rx="12" fill="${c2}" />
      <rect x="358" y="148" width="28" height="106" rx="12" fill="${c2}" />
      <rect x="42" y="82" width="316" height="332" rx="28" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="64" y="348" width="272" height="50" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 200, 373, 240);
  }

  // ============================================================================
  // 5. GENERAL & CREATIVE (16 OBJECT-SHAPED STICKERS)
  // ============================================================================

  if (id === 'house') {
    const w = 388;
    const h = 442;
    const qrX = 74;
    const qrY = 114;
    const art = `
      <rect x="278" y="30" width="38" height="62" rx="4" fill="${c2}" />
      <path d="M44 108 H344 V420 H44 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M12 118 L194 16 L376 118 L352 134 L194 46 L36 134 Z" fill="${c}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="44" y="362" width="300" height="58" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 194, 391, 240);
  }

  if (id === 'envelope') {
    const w = 376;
    const h = 428;
    const qrX = 68;
    const qrY = 92;
    const art = `
      <path d="M22 86 L188 14 L354 86 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <circle cx="188" cy="54" r="14" fill="${c2}" />
      <rect x="22" y="86" width="332" height="324" rx="12" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <line x1="22" y1="334" x2="64" y2="294" stroke="${c2}" stroke-width="2.5" opacity="0.5" />
      <line x1="354" y1="334" x2="312" y2="294" stroke="${c2}" stroke-width="2.5" opacity="0.5" />
      <rect x="22" y="346" width="332" height="64" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 378, 240);
  }

  if (id === 'heart') {
    const w = 440;
    const h = 450;
    const qrX = 100;
    const qrY = 92;
    const art = `
      <path d="M220 72 C188 18 86 12 38 72 C4 114 10 236 62 338 C94 378 158 408 220 438 C282 408 346 378 378 338 C430 236 436 114 402 72 C354 12 252 18 220 72 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="120" y="346" width="200" height="44" rx="22" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 220, 368, 180, contrastText, 0.9);
  }

  if (id === 'shield') {
    const w = 376;
    const h = 442;
    const qrX = 68;
    const qrY = 66;
    const art = `
      <path d="M22 36 Q22 18 40 18 H336 Q354 18 354 36 V300 Q354 388 188 430 Q22 388 22 300 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M36 36 H340 V296 Q340 374 188 414 Q36 374 36 296 Z" fill="none" stroke="${c2}" stroke-width="2" opacity="0.45" />
      <rect x="74" y="324" width="228" height="46" rx="14" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 188, 347, 210);
  }

  if (id === 'cloud') {
    const w = 440;
    const h = 404;
    const qrX = 100;
    const qrY = 86;
    const art = `
      <path d="M90 342 C38 342 12 302 18 256 C24 214 54 188 86 182 C92 106 154 62 214 66 C252 24 334 32 358 102 C406 116 426 164 416 226 C432 276 404 342 346 342 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="112" y="336" width="216" height="48" rx="24" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 220, 360, 196);
  }

  if (id === 'clipboard') {
    const w = 344;
    const h = 434;
    const qrX = 52;
    const qrY = 74;
    const art = `
      <rect x="20" y="38" width="304" height="382" rx="18" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="108" y="14" width="128" height="38" rx="10" fill="${c}" />
      <circle cx="172" cy="28" r="7" fill="${bodyFill}" />
      <rect x="34" y="60" width="276" height="344" rx="8" fill="none" stroke="${c2}" stroke-width="2" opacity="0.45" />
      <rect x="34" y="340" width="276" height="62" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 371, 240);
  }

  if (id === 'calendar') {
    const w = 344;
    const h = 434;
    const qrX = 52;
    const qrY = 88;
    const art = `
      <rect x="20" y="30" width="304" height="390" rx="16" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M20 46 A16 16 0 0 1 36 30 H308 A16 16 0 0 1 324 46 V78 H20 Z" fill="${c}" />
      <rect x="64" y="12" width="16" height="34" rx="8" fill="${c2}" stroke="${bodyFill}" stroke-width="2" />
      <rect x="124" y="12" width="16" height="34" rx="8" fill="${c2}" stroke="${bodyFill}" stroke-width="2" />
      <rect x="204" y="12" width="16" height="34" rx="8" fill="${c2}" stroke="${bodyFill}" stroke-width="2" />
      <rect x="264" y="12" width="16" height="34" rx="8" fill="${c2}" stroke="${bodyFill}" stroke-width="2" />
      <rect x="20" y="352" width="304" height="68" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 386, 240);
  }

  if (id === 'newspaper') {
    const w = 368;
    const h = 434;
    const qrX = 56;
    const qrY = 84;
    const art = `
      <rect x="34" y="30" width="318" height="388" rx="8" fill="${c2}" opacity="0.25" stroke="${c}" stroke-width="2.5" />
      <rect x="16" y="16" width="320" height="396" rx="8" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="34" y="30" width="284" height="24" rx="3" fill="${c}" />
      <line x1="34" y1="64" x2="210" y2="64" stroke="${c2}" stroke-width="4" />
      <line x1="224" y1="64" x2="318" y2="64" stroke="${c}" stroke-width="4" />
      <rect x="34" y="344" width="284" height="52" rx="4" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 176, 370, 240);
  }

  if (id === 'tshirt') {
    const w = 428;
    const h = 424;
    const qrX = 94;
    const qrY = 82;
    const art = `
      <path d="M158 18 Q214 58 270 18 L342 36 L414 114 L364 190 L344 172 V408 H84 V172 L64 190 L14 114 L86 36 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M152 24 Q214 70 276 24" fill="none" stroke="${c2}" stroke-width="3.5" />
      <rect x="84" y="344" width="260" height="64" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 214, 376, 232);
  }

  if (id === 'lightbulb') {
    const w = 408;
    const h = 468;
    const qrX = 84;
    const qrY = 92;
    const art = `
      <line x1="204" y1="6" x2="204" y2="24" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <line x1="88" y1="36" x2="102" y2="52" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <line x1="320" y1="36" x2="306" y2="52" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <line x1="22" y1="124" x2="40" y2="134" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <line x1="386" y1="124" x2="368" y2="134" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <path d="M204 34 C104 34 22 114 22 212 C22 284 64 338 118 368 L130 426 H278 L290 368 C344 338 386 284 386 212 C386 114 304 34 204 34 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <path d="M148 426 H260 L246 452 Q242 458 232 458 H176 Q166 458 162 452 Z" fill="${c2}" />
      <rect x="106" y="342" width="196" height="46" rx="14" fill="${c}" />
      <line x1="136" y1="404" x2="272" y2="404" stroke="${c}" stroke-width="4" />
    `;
    return makeResult(w, h, qrX, qrY, art, 204, 365, 180, contrastText, 0.92);
  }

  if (id === 'book-menu') {
    const w = 356;
    const h = 440;
    const qrX = 72;
    const qrY = 64;
    const art = `
      <polygon points="246,404 282,404 282,434 264,420 246,434" fill="${c2}" />
      <rect x="20" y="14" width="316" height="394" rx="12" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M20 26 A12 12 0 0 1 32 14 H56 V408 H32 A12 12 0 0 1 20 396 Z" fill="${c}" />
      <rect x="56" y="334" width="280" height="74" rx="6" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 196, 371, 240);
  }

  if (id === 'medal') {
    const w = 408;
    const h = 472;
    const qrX = 84;
    const qrY = 144;
    const art = `
      <polygon points="108,12 178,12 204,78 144,78" fill="${c}" />
      <polygon points="300,12 230,12 204,78 264,78" fill="${c2}" />
      <circle cx="204" cy="264" r="188" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 2}" />
      <circle cx="204" cy="264" r="176" fill="none" stroke="${c2}" stroke-width="2.5" stroke-dasharray="10 6" />
      <rect x="86" y="396" width="236" height="50" rx="14" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 204, 421, 212);
  }

  if (id === 'certificate') {
    const w = 392;
    const h = 424;
    const qrX = 76;
    const qrY = 74;
    const art = `
      <rect x="14" y="14" width="364" height="396" rx="10" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="26" y="26" width="340" height="372" rx="4" fill="none" stroke="${c2}" stroke-width="2" />
      <path d="M26 56 H56 V26 M336 26 V56 H366 M26 368 H56 V398 M336 398 V368 H366" fill="none" stroke="${c}" stroke-width="3.5" />
      <line x1="108" y1="48" x2="284" y2="48" stroke="${c}" stroke-width="5" stroke-linecap="round" />
      <rect x="48" y="334" width="242" height="50" rx="8" fill="${c}" />
      <polygon points="326,356 312,394 326,384 340,394" fill="${c}" />
      <circle cx="326" cy="348" r="22" fill="${c2}" stroke="${bodyFill}" stroke-width="3" />
    `;
    return makeResult(w, h, qrX, qrY, art, 169, 359, 224);
  }

  if (id === 'signboard') {
    const w = 368;
    const h = 442;
    const qrX = 64;
    const qrY = 82;
    const art = `
      <rect x="26" y="12" width="316" height="16" rx="8" fill="${c}" />
      <line x1="94" y1="28" x2="94" y2="62" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <line x1="274" y1="28" x2="274" y2="62" stroke="${c2}" stroke-width="5" stroke-linecap="round" />
      <path d="M44 62 H324 L340 78 V402 L324 418 H44 L28 402 V78 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="44" y="346" width="280" height="54" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 184, 373, 240);
  }

  if (id === 'arrow-down') {
    const w = 356;
    const h = 424;
    const qrX = 58;
    const qrY = 30;
    const art = `
      <rect x="38" y="14" width="280" height="278" rx="14" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <polygon points="18,294 338,294 178,412" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round" />
    `;
    return makeResult(w, h, qrX, qrY, art, 178, 336, 172, contrastText, 0.9);
  }

  // ============================================================================
  // 6. RETAINED CLASSIC FRAMES (brackets, speech bubbles, ribbon, seals, etc.)
  // ============================================================================

  if (id === 'badge-circle' || id === 'circle-stamp') {
    const w = 396;
    const h = 444;
    const qrX = 78;
    const qrY = 78;
    const art =
      id === 'circle-stamp'
        ? `<circle cx="198" cy="198" r="186" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 5}" />
           <circle cx="198" cy="198" r="175" fill="none" stroke="${c2}" stroke-width="2" />
           <rect x="86" y="382" width="224" height="48" rx="24" fill="${c}" />`
        : `<circle cx="198" cy="198" r="186" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 1}" />
           <circle cx="198" cy="198" r="176" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="6 5" />
           <rect x="86" y="382" width="224" height="48" rx="24" fill="${c}" />`;
    return makeResult(w, h, qrX, qrY, art, 198, 406, 200);
  }

  if (id === 'bubble-bottom') {
    const w = 324;
    const h = 398;
    const qrX = 42;
    const qrY = 30;
    const art = `
      <path d="M36 16 H288 A18 18 0 0 1 306 34 V288 A18 18 0 0 1 288 306 H184 L162 332 L140 306 H36 A18 18 0 0 1 18 288 V34 A18 18 0 0 1 36 16 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="44" y="340" width="236" height="44" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 162, 362, 216);
  }

  if (id === 'bubble-top') {
    const w = 324;
    const h = 396;
    const qrX = 42;
    const qrY = 104;
    const art = `
      <path d="M44 16 H280 A14 14 0 0 1 294 30 V68 A14 14 0 0 1 280 82 H176 L162 96 L148 82 H44 A14 14 0 0 1 30 68 V30 A14 14 0 0 1 44 16 Z" fill="${c}" />
      <rect x="20" y="94" width="284" height="284" rx="16" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 162, 49, 232);
  }

  if (id === 'brackets') {
    const w = 304;
    const h = 370;
    const qrX = 32;
    const qrY = 26;
    const art = `
      <path d="M22 68 V18 H72 M232 18 H282 V68 M22 232 V276 H72 M232 276 H282 V232" fill="none" stroke="${c}" stroke-width="${sw + 2}" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="34" y="294" width="236" height="${hasSub ? 60 : 50}" rx="${Math.min(14, rad)}" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 152, hasSub ? 324 : 319, 220);
  }

  if (id === 'ribbon') {
    const w = 340;
    const h = 392;
    const qrX = 50;
    const qrY = 26;
    const art = `
      <rect x="30" y="14" width="280" height="278" rx="${rad}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <polygon points="12,316 56,316 44,342 56,368 12,368 24,342" fill="${c2}" />
      <polygon points="328,316 284,316 296,342 284,368 328,368 316,342" fill="${c2}" />
      <rect x="44" y="308" width="252" height="58" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 170, 337, 232);
  }

  if (id === 'card-top') {
    const w = 312;
    const h = 380;
    const qrX = 36;
    const qrY = 96;
    const art = `
      <rect x="14" y="14" width="284" height="352" rx="${rad}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <path d="M14 ${14 + rad} A${rad} ${rad} 0 0 1 ${14 + rad} 14 H${298 - rad} A${rad} ${rad} 0 0 1 298 ${14 + rad} V80 H14 Z" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 156, 47, 240);
  }

  if (id === 'crown-card') {
    const w = 328;
    const h = 420;
    const qrX = 44;
    const qrY = 74;
    const art = `
      <polygon points="116,50 128,16 150,34 164,10 178,34 200,16 212,50" fill="${c2}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" />
      <rect x="20" y="54" width="288" height="350" rx="${rad}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="20" y="336" width="288" height="68" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 164, 370, 240);
  }

  if (id === 'ticket') {
    const w = 336;
    const h = 404;
    const qrX = 48;
    const qrY = 30;
    const art = `
      <path d="M32 14 H304 A16 16 0 0 1 320 30 V284 A18 18 0 0 0 320 320 V374 A16 16 0 0 1 304 390 H32 A16 16 0 0 1 16 374 V320 A18 18 0 0 0 16 284 V30 A16 16 0 0 1 32 14 Z" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <line x1="36" y1="302" x2="300" y2="302" stroke="${c2}" stroke-width="2.5" stroke-dasharray="6 5" />
      <rect x="34" y="320" width="268" height="52" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 168, 346, 240);
  }

  if (id === 'receipt') {
    const w = 328;
    const h = 412;
    const qrX = 44;
    const qrY = 32;
    const zig: string[] = [`M20 14 H308 V384`];
    for (let x = 308; x > 20; x -= 18) {
      zig.push(`L${x - 9} 398 L${Math.max(20, x - 18)} 384`);
    }
    zig.push('Z');
    const art = `
      <path d="${zig.join(' ')}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" />
      <rect x="20" y="314" width="288" height="54" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 164, 341, 240);
  }

  if (id === 'tablet-stand') {
    const w = 340;
    const h = 428;
    const qrX = 50;
    const qrY = 32;
    const art = `
      <rect x="148" y="354" width="44" height="44" fill="${c2}" />
      <rect x="92" y="394" width="156" height="18" rx="8" fill="${c}" />
      <rect x="24" y="14" width="292" height="344" rx="20" fill="${bodyFill}" stroke="${c}" stroke-width="${sw + 1}" />
      <rect x="24" y="294" width="292" height="64" rx="10" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 170, 326, 240);
  }

  if (id === 'thumbs-badge') {
    const w = 340;
    const h = 398;
    const qrX = 50;
    const qrY = 34;
    const art = `
      <rect x="22" y="18" width="296" height="364" rx="${rad}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <circle cx="308" cy="36" r="22" fill="${c2}" stroke="${bodyFill}" stroke-width="3" />
      <path d="M299 42 V33 H305 L308 26 Q312 26 312 31 H318 Q321 31 320 35 L318 42 Z" fill="${bodyFill}" />
      <rect x="38" y="308" width="264" height="56" rx="12" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 170, 336, 232);
  }

  if (id === 'clapper') {
    const w = 344;
    const h = 424;
    const qrX = 52;
    const qrY = 76;
    const art = `
      <rect x="20" y="16" width="304" height="42" rx="6" fill="${c}" />
      <polygon points="48,16 80,16 62,58 30,58" fill="${bodyFill}" opacity="0.9" />
      <polygon points="118,16 150,16 132,58 100,58" fill="${bodyFill}" opacity="0.9" />
      <polygon points="188,16 220,16 202,58 170,58" fill="${bodyFill}" opacity="0.9" />
      <polygon points="258,16 290,16 272,58 240,58" fill="${bodyFill}" opacity="0.9" />
      <rect x="20" y="58" width="304" height="350" rx="10" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
      <rect x="20" y="338" width="304" height="70" rx="8" fill="${c}" />
    `;
    return makeResult(w, h, qrX, qrY, art, 172, 373, 240);
  }

  // Default fallback ('card-bottom' and any legacy saved record IDs)
  const w = 312;
  const h = 384;
  const qrX = 36;
  const qrY = 30;
  const art = `
    <rect x="14" y="14" width="284" height="356" rx="${rad}" fill="${bodyFill}" stroke="${c}" stroke-width="${sw}" />
    <path d="M14 294 H298 V${370 - rad} A${rad} ${rad} 0 0 1 ${298 - rad} 370 H${14 + rad} A${rad} ${rad} 0 0 1 14 ${370 - rad} Z" fill="${c}" />
  `;
  return makeResult(w, h, qrX, qrY, art, 156, 332, 240);
}

export function buildStickerThumbnailSvg(stickerId: string, baseDesign: QRDesignConfig): string {
  const thumbDesign: QRDesignConfig = {
    ...baseDesign,
    stickerId,
    stickerLabel: 'SCAN ME',
    stickerSubtitle: '',
    frameThickness: 5,
    frameShadow: 'none',
    bgType: 'transparent',
    bgColor: '#FFFFFF',
    quietZoneColor: '#FFFFFF',
    stickerColor: '#0A1628',
    stickerSecondaryColor: '#2563EB',
    ctaPosition: 'auto',
  };
  const layout = renderStickerFrame(thumbDesign, 240);
  const qx = layout.qrOffsetX + 20;
  const qy = layout.qrOffsetY + 20;
  const miniQR = `<g transform="translate(${qx}, ${qy})" fill="#0A1628" opacity="0.86">
    <rect x="0" y="0" width="52" height="52" rx="6" fill="none" stroke="#0A1628" stroke-width="10" />
    <rect x="16" y="16" width="20" height="20" rx="3" />
    <rect x="148" y="0" width="52" height="52" rx="6" fill="none" stroke="#0A1628" stroke-width="10" />
    <rect x="164" y="16" width="20" height="20" rx="3" />
    <rect x="0" y="148" width="52" height="52" rx="6" fill="none" stroke="#0A1628" stroke-width="10" />
    <rect x="16" y="164" width="20" height="20" rx="3" />
    <rect x="76" y="14" width="20" height="20" rx="4" />
    <rect x="108" y="14" width="20" height="20" rx="4" />
    <rect x="76" y="76" width="24" height="24" rx="5" fill="#2563EB" />
    <rect x="112" y="76" width="24" height="24" rx="5" />
    <rect x="76" y="112" width="24" height="24" rx="5" />
    <rect x="148" y="148" width="24" height="24" rx="5" />
    <rect x="176" y="176" width="24" height="24" rx="5" fill="#2563EB" />
  </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${layout.viewBox}" width="100%" height="100%">
    ${layout.defs}
    ${layout.under}
    ${miniQR}
    ${layout.over}
  </svg>`;
}
