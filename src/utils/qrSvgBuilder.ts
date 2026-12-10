import type {
  BodyShape,
  EdgeShape,
  InnerEyeShape,
  LogoPresetId,
  QRDesignConfig,
  QRMatrixData,
} from '../types/qr';
import { isFinderModule, isInLogoCutout } from './qrMatrix';
import { escapeXml, renderStickerFrame } from './stickerRenderer';

function renderDataModule(
  x: number,
  y: number,
  m: number,
  shape: BodyShape,
  fill: string,
  row: number,
  col: number,
  modules: boolean[][],
  scale: number,
  roundness: number,
  spacing: number
): string {
  const size = modules.length;
  const effectiveFactor = Math.max(0.55, Math.min(1, scale * (1 - spacing)));
  const inset = (m * (1 - effectiveFactor)) / 2;
  const mx = x + inset;
  const my = y + inset;
  const mw = m * effectiveFactor;
  const cx = x + m / 2;
  const cy = y + m / 2;

  switch (shape) {
    case 'square': {
      const rx = mw * roundness * 0.45;
      const overlap = spacing === 0 && scale >= 0.98 ? 0.04 : 0;
      return `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${(mw + overlap).toFixed(2)}" height="${(mw + overlap).toFixed(2)}"${rx > 0.05 ? ` rx="${rx.toFixed(2)}"` : ''} fill="${fill}" />`;
    }
    case 'rounded': {
      const rx = mw * Math.max(0.18, Math.min(0.48, roundness || 0.34));
      return `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${mw.toFixed(2)}" height="${mw.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fill}" />`;
    }
    case 'soft-square': {
      const rx = mw * 0.2;
      return `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${mw.toFixed(2)}" height="${mw.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fill}" />`;
    }
    case 'squircle': {
      const c = mw * 0.14;
      const d = `M ${(mx + mw / 2).toFixed(2)} ${my.toFixed(2)} C ${(mx + mw - c).toFixed(2)} ${my.toFixed(2)} ${(mx + mw).toFixed(2)} ${(my + c).toFixed(2)} ${(mx + mw).toFixed(2)} ${(my + mw / 2).toFixed(2)} C ${(mx + mw).toFixed(2)} ${(my + mw - c).toFixed(2)} ${(mx + mw - c).toFixed(2)} ${(my + mw).toFixed(2)} ${(mx + mw / 2).toFixed(2)} ${(my + mw).toFixed(2)} C ${(mx + c).toFixed(2)} ${(my + mw).toFixed(2)} ${mx.toFixed(2)} ${(my + mw - c).toFixed(2)} ${mx.toFixed(2)} ${(my + mw / 2).toFixed(2)} C ${mx.toFixed(2)} ${(my + c).toFixed(2)} ${(mx + c).toFixed(2)} ${my.toFixed(2)} ${(mx + mw / 2).toFixed(2)} ${my.toFixed(2)} Z`;
      return `<path d="${d}" fill="${fill}" />`;
    }
    case 'dots': {
      const r = mw * 0.45;
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${fill}" />`;
    }
    case 'ring': {
      const rOuter = mw * 0.44;
      const stroke = Math.max(0.5, mw * 0.24);
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(rOuter - stroke / 2).toFixed(2)}" fill="none" stroke="${fill}" stroke-width="${stroke.toFixed(2)}" />`;
    }
    case 'diamond': {
      const r = mw * 0.49;
      const pts = `${cx.toFixed(2)},${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)},${cy.toFixed(2)}`;
      return `<polygon points="${pts}" fill="${fill}" />`;
    }
    case 'hexagon': {
      const r = mw * 0.49;
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" />`;
    }
    case 'star': {
      const outer = mw * 0.5;
      const inner = mw * 0.22;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? outer : inner;
        pts.push(`${(cx + Math.cos(angle) * rad).toFixed(2)},${(cy + Math.sin(angle) * rad).toFixed(2)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" />`;
    }
    case 'triangle': {
      const pts = `${cx.toFixed(2)},${my.toFixed(2)} ${(mx + mw).toFixed(2)},${(my + mw).toFixed(2)} ${mx.toFixed(2)},${(my + mw).toFixed(2)}`;
      return `<polygon points="${pts}" fill="${fill}" />`;
    }
    case 'leaf': {
      const d = `M ${mx.toFixed(2)} ${(my + mw * 0.5).toFixed(2)} Q ${mx.toFixed(2)} ${my.toFixed(2)} ${(mx + mw).toFixed(2)} ${my.toFixed(2)} Q ${(mx + mw).toFixed(2)} ${(my + mw).toFixed(2)} ${mx.toFixed(2)} ${(my + mw).toFixed(2)} Z`;
      return `<path d="${d}" fill="${fill}" />`;
    }
    case 'heart': {
      const s = mw * 0.46;
      const d = `M ${cx.toFixed(2)} ${(cy + s * 0.85).toFixed(2)} C ${(cx - s * 1.15).toFixed(2)} ${(cy + s * 0.15).toFixed(2)} ${(cx - s * 1.05).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} ${(cx - s * 0.42).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} C ${(cx - s * 0.14).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} ${cx.toFixed(2)} ${(cy - s * 0.48).toFixed(2)} ${cx.toFixed(2)} ${(cy - s * 0.34).toFixed(2)} C ${cx.toFixed(2)} ${(cy - s * 0.48).toFixed(2)} ${(cx + s * 0.14).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} ${(cx + s * 0.42).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} C ${(cx + s * 1.05).toFixed(2)} ${(cy - s * 0.78).toFixed(2)} ${(cx + s * 1.15).toFixed(2)} ${(cy + s * 0.15).toFixed(2)} ${cx.toFixed(2)} ${(cy + s * 0.85).toFixed(2)} Z`;
      return `<path d="${d}" fill="${fill}" />`;
    }
    case 'plus': {
      const thick = mw * 0.38;
      const rx = thick * 0.25;
      return `<rect x="${mx.toFixed(2)}" y="${(cy - thick / 2).toFixed(2)}" width="${mw.toFixed(2)}" height="${thick.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fill}" /><rect x="${(cx - thick / 2).toFixed(2)}" y="${my.toFixed(2)}" width="${thick.toFixed(2)}" height="${mw.toFixed(2)}" rx="${rx.toFixed(2)}" fill="${fill}" />`;
    }
    case 'bars-h': {
      const left = col > 0 && modules[row][col - 1] && !isFinderModule(row, col - 1, size);
      const right = col < size - 1 && modules[row][col + 1] && !isFinderModule(row, col + 1, size);
      const h = mw * 0.82;
      const yTop = cy - h / 2;
      const rad = h / 2;
      const xStart = left ? x - 0.04 : mx;
      const xEnd = right ? x + m + 0.04 : mx + mw;
      const w = xEnd - xStart;
      if (left && right) {
        return `<rect x="${xStart.toFixed(2)}" y="${yTop.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${fill}" />`;
      }
      if (!left && !right) {
        return `<rect x="${xStart.toFixed(2)}" y="${yTop.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rad.toFixed(2)}" fill="${fill}" />`;
      }
      const capX = left ? x + m * 0.4 : xStart;
      return `<rect x="${xStart.toFixed(2)}" y="${yTop.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rad.toFixed(2)}" fill="${fill}" /><rect x="${capX.toFixed(2)}" y="${yTop.toFixed(2)}" width="${(w * 0.55).toFixed(2)}" height="${h.toFixed(2)}" fill="${fill}" />`;
    }
    case 'bars-v': {
      const up = row > 0 && modules[row - 1][col] && !isFinderModule(row - 1, col, size);
      const down = row < size - 1 && modules[row + 1][col] && !isFinderModule(row + 1, col, size);
      const w = mw * 0.82;
      const xLeft = cx - w / 2;
      const rad = w / 2;
      const yStart = up ? y - 0.04 : my;
      const yEnd = down ? y + m + 0.04 : my + mw;
      const h = yEnd - yStart;
      if (up && down) {
        return `<rect x="${xLeft.toFixed(2)}" y="${yStart.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${fill}" />`;
      }
      if (!up && !down) {
        return `<rect x="${xLeft.toFixed(2)}" y="${yStart.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rad.toFixed(2)}" fill="${fill}" />`;
      }
      const capY = up ? y + m * 0.4 : yStart;
      return `<rect x="${xLeft.toFixed(2)}" y="${yStart.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rad.toFixed(2)}" fill="${fill}" /><rect x="${xLeft.toFixed(2)}" y="${capY.toFixed(2)}" width="${w.toFixed(2)}" height="${(h * 0.55).toFixed(2)}" fill="${fill}" />`;
    }
    case 'connected-dots': {
      const r = mw * 0.42;
      const parts = [`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${fill}" />`];
      const bridge = mw * 0.36;
      if (col < size - 1 && modules[row][col + 1] && !isFinderModule(row, col + 1, size)) {
        parts.push(`<rect x="${cx.toFixed(2)}" y="${(cy - bridge / 2).toFixed(2)}" width="${m.toFixed(2)}" height="${bridge.toFixed(2)}" fill="${fill}" />`);
      }
      if (row < size - 1 && modules[row + 1][col] && !isFinderModule(row + 1, col, size)) {
        parts.push(`<rect x="${(cx - bridge / 2).toFixed(2)}" y="${cy.toFixed(2)}" width="${bridge.toFixed(2)}" height="${m.toFixed(2)}" fill="${fill}" />`);
      }
      return parts.join('');
    }
    case 'liquid':
    case 'classy': {
      const up = row > 0 && modules[row - 1][col];
      const down = row < size - 1 && modules[row + 1][col];
      const left = col > 0 && modules[row][col - 1];
      const right = col < size - 1 && modules[row][col + 1];
      const r = m * (shape === 'liquid' ? 0.46 : 0.36);
      const tl = !up && !left ? r : 0;
      const tr = !up && !right ? r : 0;
      const br = !down && !right ? r : 0;
      const bl = !down && !left ? r : 0;
      const w = m + 0.04;
      const h = m + 0.04;
      const d = [
        `M ${(x + tl).toFixed(2)} ${y.toFixed(2)}`,
        `L ${(x + w - tr).toFixed(2)} ${y.toFixed(2)}`,
        tr ? `Q ${(x + w).toFixed(2)} ${y.toFixed(2)} ${(x + w).toFixed(2)} ${(y + tr).toFixed(2)}` : `L ${(x + w).toFixed(2)} ${y.toFixed(2)}`,
        `L ${(x + w).toFixed(2)} ${(y + h - br).toFixed(2)}`,
        br ? `Q ${(x + w).toFixed(2)} ${(y + h).toFixed(2)} ${(x + w - br).toFixed(2)} ${(y + h).toFixed(2)}` : `L ${(x + w).toFixed(2)} ${(y + h).toFixed(2)}`,
        `L ${(x + bl).toFixed(2)} ${(y + h).toFixed(2)}`,
        bl ? `Q ${x.toFixed(2)} ${(y + h).toFixed(2)} ${x.toFixed(2)} ${(y + h - bl).toFixed(2)}` : `L ${x.toFixed(2)} ${(y + h).toFixed(2)}`,
        `L ${x.toFixed(2)} ${(y + tl).toFixed(2)}`,
        tl ? `Q ${x.toFixed(2)} ${y.toFixed(2)} ${(x + tl).toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`,
        'Z',
      ].join(' ');
      return `<path d="${d}" fill="${fill}" />`;
    }
    case 'mosaic': {
      // Alternating chamfered & square tiles based on checkerboard parity
      const parity = (row + col) % 2 === 0;
      if (parity) {
        return `<rect x="${mx.toFixed(2)}" y="${my.toFixed(2)}" width="${mw.toFixed(2)}" height="${mw.toFixed(2)}" rx="${(mw * 0.26).toFixed(2)}" fill="${fill}" />`;
      }
      const r = mw * 0.47;
      return `<polygon points="${cx.toFixed(2)},${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)},${cy.toFixed(2)}" fill="${fill}" />`;
    }
  }
}

function drawCustomCornerRect(
  x: number,
  y: number,
  w: number,
  h: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number,
  color: string
): string {
  const d = [
    `M ${(x + rTL).toFixed(2)} ${y.toFixed(2)}`,
    `L ${(x + w - rTR).toFixed(2)} ${y.toFixed(2)}`,
    rTR ? `Q ${(x + w).toFixed(2)} ${y.toFixed(2)} ${(x + w).toFixed(2)} ${(y + rTR).toFixed(2)}` : `L ${(x + w).toFixed(2)} ${y.toFixed(2)}`,
    `L ${(x + w).toFixed(2)} ${(y + h - rBR).toFixed(2)}`,
    rBR ? `Q ${(x + w).toFixed(2)} ${(y + h).toFixed(2)} ${(x + w - rBR).toFixed(2)} ${(y + h).toFixed(2)}` : `L ${(x + w).toFixed(2)} ${(y + h).toFixed(2)}`,
    `L ${(x + rBL).toFixed(2)} ${(y + h).toFixed(2)}`,
    rBL ? `Q ${x.toFixed(2)} ${(y + h).toFixed(2)} ${x.toFixed(2)} ${(y + h - rBL).toFixed(2)}` : `L ${x.toFixed(2)} ${(y + h).toFixed(2)}`,
    `L ${x.toFixed(2)} ${(y + rTL).toFixed(2)}`,
    rTL ? `Q ${x.toFixed(2)} ${y.toFixed(2)} ${(x + rTL).toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`,
    'Z',
  ].join(' ');
  return `<path d="${d}" fill="${color}" />`;
}

function renderInnerEye(
  ix: number,
  iy: number,
  innerSize: number,
  m: number,
  innerShape: InnerEyeShape,
  outerShape: EdgeShape,
  fill: string,
  bgColor: string
): string {
  const cx = ix + innerSize / 2;
  const cy = iy + innerSize / 2;

  const resolved: Exclude<InnerEyeShape, 'auto'> =
    innerShape !== 'auto'
      ? innerShape
      : outerShape === 'circle' || outerShape === 'double-ring' || outerShape === 'teardrop' || outerShape === 'target'
        ? 'circle'
        : outerShape === 'rounded' || outerShape === 'soft-square'
          ? 'rounded'
          : outerShape === 'diamond'
            ? 'diamond'
            : outerShape === 'leaf-tl' || outerShape === 'leaf-sym'
              ? 'leaf'
              : outerShape === 'studded-square' || outerShape === 'dotted-frame'
                ? 'dots-3x3'
                : 'square';

  switch (resolved) {
    case 'square':
      return `<rect x="${ix.toFixed(2)}" y="${iy.toFixed(2)}" width="${innerSize.toFixed(2)}" height="${innerSize.toFixed(2)}" fill="${fill}" />`;
    case 'rounded':
      return `<rect x="${ix.toFixed(2)}" y="${iy.toFixed(2)}" width="${innerSize.toFixed(2)}" height="${innerSize.toFixed(2)}" rx="${(m * 0.78).toFixed(2)}" fill="${fill}" />`;
    case 'circle':
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize / 2).toFixed(2)}" fill="${fill}" />`;
    case 'diamond': {
      const r = innerSize / 2;
      return `<polygon points="${cx.toFixed(2)},${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)},${cy.toFixed(2)} ${cx.toFixed(2)},${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)},${cy.toFixed(2)}" fill="${fill}" />`;
    }
    case 'star': {
      const outer = innerSize * 0.54;
      const inner = innerSize * 0.24;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? outer : inner;
        pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" />`;
    }
    case 'leaf':
      return drawCustomCornerRect(ix, iy, innerSize, innerSize, m * 0.2, m * 1.1, m * 0.2, m * 1.1, fill);
    case 'ring':
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize * 0.4).toFixed(2)}" fill="none" stroke="${fill}" stroke-width="${(m * 0.7).toFixed(2)}" /><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(m * 0.45).toFixed(2)}" fill="${fill}" />`;
    case 'target':
      return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize * 0.46).toFixed(2)}" fill="${fill}" /><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize * 0.22).toFixed(2)}" fill="${bgColor}" /><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize * 0.1).toFixed(2)}" fill="${fill}" />`;
    case 'plus': {
      const thick = innerSize * 0.44;
      return `<rect x="${ix.toFixed(2)}" y="${(cy - thick / 2).toFixed(2)}" width="${innerSize.toFixed(2)}" height="${thick.toFixed(2)}" rx="${(m * 0.2).toFixed(2)}" fill="${fill}" /><rect x="${(cx - thick / 2).toFixed(2)}" y="${iy.toFixed(2)}" width="${thick.toFixed(2)}" height="${innerSize.toFixed(2)}" rx="${(m * 0.2).toFixed(2)}" fill="${fill}" />`;
    }
    case 'dots-3x3': {
      const dots: string[] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const dcx = ix + c * m + m / 2;
          const dcy = iy + r * m + m / 2;
          dots.push(`<circle cx="${dcx.toFixed(2)}" cy="${dcy.toFixed(2)}" r="${(m * 0.42).toFixed(2)}" fill="${fill}" />`);
        }
      }
      return dots.join('');
    }
  }
}

function renderFinderEye(
  ox: number,
  oy: number,
  m: number,
  outerShape: EdgeShape,
  innerShape: InnerEyeShape,
  outerFill: string,
  innerFill: string,
  bgColor: string
): string {
  const outerSize = m * 7;
  const strokeW = m;
  const innerSize = m * 3;
  const innerOffset = m * 2;
  const cx = ox + outerSize / 2;
  const cy = oy + outerSize / 2;

  let outerMarkup = '';
  const holeFill = bgColor === 'none' ? '#FFFFFF' : bgColor;

  switch (outerShape) {
    case 'square':
    case 'studded-square':
      outerMarkup = `<rect x="${(ox + strokeW / 2).toFixed(2)}" y="${(oy + strokeW / 2).toFixed(2)}" width="${(outerSize - strokeW).toFixed(2)}" height="${(outerSize - strokeW).toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${strokeW.toFixed(2)}" />`;
      break;
    case 'rounded':
      outerMarkup = `<rect x="${(ox + strokeW / 2).toFixed(2)}" y="${(oy + strokeW / 2).toFixed(2)}" width="${(outerSize - strokeW).toFixed(2)}" height="${(outerSize - strokeW).toFixed(2)}" rx="${(m * 1.4).toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${strokeW.toFixed(2)}" />`;
      break;
    case 'soft-square':
      outerMarkup = `<rect x="${(ox + strokeW / 2).toFixed(2)}" y="${(oy + strokeW / 2).toFixed(2)}" width="${(outerSize - strokeW).toFixed(2)}" height="${(outerSize - strokeW).toFixed(2)}" rx="${(m * 0.85).toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${strokeW.toFixed(2)}" />`;
      break;
    case 'circle': {
      const rOuter = (outerSize - strokeW) / 2;
      outerMarkup = `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rOuter.toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${strokeW.toFixed(2)}" />`;
      break;
    }
    case 'diamond': {
      const r = (outerSize - strokeW * 0.7) / 2;
      const hr = (m * 5) / 2;
      outerMarkup = `<polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}" fill="${outerFill}" /><polygon points="${cx},${cy - hr} ${cx + hr},${cy} ${cx},${cy + hr} ${cx - hr},${cy}" fill="${holeFill}" />`;
      break;
    }
    case 'octagon':
    case 'cut-corner': {
      const c = m * 1.6;
      const x1 = ox;
      const y1 = oy;
      const x2 = ox + outerSize;
      const y2 = oy + outerSize;
      const outerPoly = `${x1 + c},${y1} ${x2 - c},${y1} ${x2},${y1 + c} ${x2},${y2 - c} ${x2 - c},${y2} ${x1 + c},${y2} ${x1},${y2 - c} ${x1},${y1 + c}`;
      const hx1 = ox + m;
      const hy1 = oy + m;
      const hx2 = ox + m * 6;
      const hy2 = oy + m * 6;
      const hc = m * 1.05;
      const holePoly = `${hx1 + hc},${hy1} ${hx2 - hc},${hy1} ${hx2},${hy1 + hc} ${hx2},${hy2 - hc} ${hx2 - hc},${hy2} ${hx1 + hc},${hy2} ${hx1},${hy2 - hc} ${hx1},${hy1 + hc}`;
      outerMarkup = `<polygon points="${outerPoly}" fill="${outerFill}" /><polygon points="${holePoly}" fill="${holeFill}" />`;
      break;
    }
    case 'leaf-tl':
      outerMarkup =
        drawCustomCornerRect(ox, oy, outerSize, outerSize, m * 2.2, m * 2.2, m * 0.4, m * 2.2, outerFill) +
        drawCustomCornerRect(ox + m, oy + m, m * 5, m * 5, m * 1.4, m * 1.4, m * 0.3, m * 1.4, holeFill);
      break;
    case 'leaf-sym':
      outerMarkup =
        drawCustomCornerRect(ox, oy, outerSize, outerSize, m * 0.35, m * 2.4, m * 0.35, m * 2.4, outerFill) +
        drawCustomCornerRect(ox + m, oy + m, m * 5, m * 5, m * 0.2, m * 1.5, m * 0.2, m * 1.5, holeFill);
      break;
    case 'asymmetric':
      outerMarkup =
        drawCustomCornerRect(ox, oy, outerSize, outerSize, m * 2.6, m * 0.3, m * 1.2, m * 2.6, outerFill) +
        drawCustomCornerRect(ox + m, oy + m, m * 5, m * 5, m * 1.7, m * 0.2, m * 0.7, m * 1.7, holeFill);
      break;
    case 'teardrop':
      outerMarkup =
        drawCustomCornerRect(ox, oy, outerSize, outerSize, m * 2.5, m * 2.5, m * 2.5, 0, outerFill) +
        drawCustomCornerRect(ox + m, oy + m, m * 5, m * 5, m * 1.6, m * 1.6, m * 1.6, 0, holeFill);
      break;
    case 'shield': {
      const dOuter = `M ${ox.toFixed(2)} ${(oy + m * 1.4).toFixed(2)} Q ${ox.toFixed(2)} ${oy.toFixed(2)} ${(ox + m * 1.4).toFixed(2)} ${oy.toFixed(2)} L ${(ox + outerSize - m * 1.4).toFixed(2)} ${oy.toFixed(2)} Q ${(ox + outerSize).toFixed(2)} ${oy.toFixed(2)} ${(ox + outerSize).toFixed(2)} ${(oy + m * 1.4).toFixed(2)} L ${(ox + outerSize).toFixed(2)} ${(oy + m * 4.2).toFixed(2)} Q ${(ox + outerSize).toFixed(2)} ${(oy + outerSize * 0.85).toFixed(2)} ${cx.toFixed(2)} ${(oy + outerSize).toFixed(2)} Q ${ox.toFixed(2)} ${(oy + outerSize * 0.85).toFixed(2)} ${ox.toFixed(2)} ${(oy + m * 4.2).toFixed(2)} Z`;
      const hx = ox + m;
      const hy = oy + m;
      const hw = m * 5;
      const dHole = `M ${hx.toFixed(2)} ${(hy + m * 0.8).toFixed(2)} Q ${hx.toFixed(2)} ${hy.toFixed(2)} ${(hx + m * 0.8).toFixed(2)} ${hy.toFixed(2)} L ${(hx + hw - m * 0.8).toFixed(2)} ${hy.toFixed(2)} Q ${(hx + hw).toFixed(2)} ${hy.toFixed(2)} ${(hx + hw).toFixed(2)} ${(hy + m * 0.8).toFixed(2)} L ${(hx + hw).toFixed(2)} ${(hy + m * 3.0).toFixed(2)} Q ${(hx + hw).toFixed(2)} ${(hy + hw * 0.84).toFixed(2)} ${cx.toFixed(2)} ${(hy + hw).toFixed(2)} Q ${hx.toFixed(2)} ${(hy + hw * 0.84).toFixed(2)} ${hx.toFixed(2)} ${(hy + m * 3.0).toFixed(2)} Z`;
      outerMarkup = `<path d="${dOuter}" fill="${outerFill}" /><path d="${dHole}" fill="${holeFill}" />`;
      break;
    }
    case 'brackets':
    case 'crosshair': {
      const seg = m * 2.2;
      const x1 = ox + strokeW / 2;
      const y1 = oy + strokeW / 2;
      const x2 = ox + outerSize - strokeW / 2;
      const y2 = oy + outerSize - strokeW / 2;
      const corners = [
        `M ${x1.toFixed(2)} ${(y1 + seg).toFixed(2)} V ${y1.toFixed(2)} H ${(x1 + seg).toFixed(2)}`,
        `M ${(x2 - seg).toFixed(2)} ${y1.toFixed(2)} H ${x2.toFixed(2)} V ${(y1 + seg).toFixed(2)}`,
        `M ${x1.toFixed(2)} ${(y2 - seg).toFixed(2)} V ${y2.toFixed(2)} H ${(x1 + seg).toFixed(2)}`,
        `M ${(x2 - seg).toFixed(2)} ${y2.toFixed(2)} H ${x2.toFixed(2)} V ${(y2 - seg).toFixed(2)}`,
      ].join(' ');
      outerMarkup = `<path d="${corners}" fill="none" stroke="${outerFill}" stroke-width="${strokeW.toFixed(2)}" stroke-linecap="square" />`;
      break;
    }
    case 'dotted-frame': {
      const dots: string[] = [];
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (r === 0 || r === 6 || c === 0 || c === 6) {
            const dcx = ox + c * m + m / 2;
            const dcy = oy + r * m + m / 2;
            dots.push(`<circle cx="${dcx.toFixed(2)}" cy="${dcy.toFixed(2)}" r="${(m * 0.44).toFixed(2)}" fill="${outerFill}" />`);
          }
        }
      }
      outerMarkup = dots.join('');
      break;
    }
    case 'double-ring':
    case 'target': {
      const rOuter = (outerSize - m * 0.6) / 2;
      const rMid = (outerSize - m * 2.2) / 2;
      outerMarkup = [
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rOuter.toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${(m * 0.6).toFixed(2)}" />`,
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rMid.toFixed(2)}" fill="none" stroke="${outerFill}" stroke-width="${(m * 0.5).toFixed(2)}" />`,
      ].join('');
      break;
    }
  }

  const innerMarkup = renderInnerEye(
    ox + innerOffset,
    oy + innerOffset,
    innerSize,
    m,
    innerShape,
    outerShape,
    innerFill,
    holeFill
  );

  return `${outerMarkup}${innerMarkup}`;
}

function renderPresetLogo(
  logoId: LogoPresetId,
  cx: number,
  cy: number,
  boxSize: number,
  fgColor: string,
  design: QRDesignConfig
): string {
  if (logoId === 'none') return '';

  const half = boxSize / 2;
  const x = cx - half;
  const y = cy - half;
  const pad = (boxSize * (design.logoPadding ?? 4)) / 40;
  const bgFill = design.logoTransparentBg ? 'none' : design.logoBgColor || '#FFFFFF';

  const rxVal =
    design.logoShape === 'circle'
      ? boxSize / 2
      : design.logoShape === 'square'
        ? 0
        : design.logoShape === 'squircle'
          ? boxSize * 0.34
          : (boxSize * (design.logoBorderRadius ?? 22)) / 100;

  const backdrop =
    bgFill !== 'none'
      ? `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${boxSize.toFixed(2)}" height="${boxSize.toFixed(2)}" rx="${rxVal.toFixed(2)}" fill="${bgFill}" />`
      : '';

  if (logoId === 'custom' && design.customLogoDataUrl) {
    const imgSize = Math.max(8, boxSize - pad * 2);
    const clipId = 'qr-custom-logo-clip';
    return [
      backdrop,
      `<defs><clipPath id="${clipId}"><rect x="${(x + pad).toFixed(2)}" y="${(y + pad).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" rx="${Math.max(0, rxVal - pad).toFixed(2)}" /></clipPath></defs>`,
      `<image href="${escapeXml(design.customLogoDataUrl)}" x="${(x + pad).toFixed(2)}" y="${(y + pad).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})" />`,
    ].join('');
  }

  const s = Math.max(10, boxSize - pad * 1.4);
  const k = s / 24;
  const iconStart = `<g transform="translate(${(cx - 12 * k * 0.72).toFixed(2)}, ${(cy - 12 * k * 0.72).toFixed(2)}) scale(${(k * 0.72).toFixed(3)})" fill="none" stroke="${fgColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
  const textBg = bgFill === 'none' ? '#FFFFFF' : bgFill;

  switch (logoId) {
    case 'scan-brackets':
      return `${backdrop}
        <path d="M${cx - s * 0.34} ${cy - s * 0.14} V${cy - s * 0.34} H${cx - s * 0.14} M${cx + s * 0.14} ${cy - s * 0.34} H${cx + s * 0.34} V${cy - s * 0.14} M${cx - s * 0.34} ${cy + s * 0.14} V${cy + s * 0.34} H${cx - s * 0.14} M${cx + s * 0.14} ${cy + s * 0.34} H${cx + s * 0.34} V${cy + s * 0.14}" fill="none" stroke="${fgColor}" stroke-width="${(s * 0.055).toFixed(2)}" stroke-linecap="round" />
        <text x="${cx}" y="${cy - s * 0.05}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.2).toFixed(1)}" fill="${fgColor}">SCAN</text>
        <text x="${cx}" y="${cy + s * 0.16}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.2).toFixed(1)}" fill="${fgColor}">ME</text>`;
    case 'scan-bold':
      return `${backdrop}
        <rect x="${(cx - s * 0.42).toFixed(2)}" y="${(cy - s * 0.42).toFixed(2)}" width="${(s * 0.84).toFixed(2)}" height="${(s * 0.84).toFixed(2)}" rx="${(s * 0.16).toFixed(2)}" fill="${fgColor}" />
        <text x="${cx}" y="${cy - s * 0.11}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="700" font-size="${(s * 0.17).toFixed(1)}" fill="${textBg}">SCAN</text>
        <text x="${cx}" y="${cy + s * 0.12}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.28).toFixed(1)}" fill="${textBg}">ME</text>`;
    case 'scan-circle':
      return `${backdrop}
        <circle cx="${cx}" cy="${cy}" r="${(s * 0.42).toFixed(2)}" fill="none" stroke="${fgColor}" stroke-width="${(s * 0.055).toFixed(2)}" />
        <text x="${cx}" y="${cy - s * 0.07}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.17).toFixed(1)}" fill="${fgColor}">SCAN</text>
        <text x="${cx}" y="${cy + s * 0.12}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.17).toFixed(1)}" fill="${fgColor}">ME</text>`;
    case 'rupee':
      return `${backdrop}
        <rect x="${(cx - s * 0.42).toFixed(2)}" y="${(cy - s * 0.42).toFixed(2)}" width="${(s * 0.84).toFixed(2)}" height="${(s * 0.84).toFixed(2)}" rx="${(s * 0.18).toFixed(2)}" fill="${fgColor}" />
        <text x="${cx}" y="${cy - s * 0.06}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.34).toFixed(1)}" fill="${textBg}">₹</text>
        <text x="${cx}" y="${cy + s * 0.22}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.13).toFixed(1)}" fill="${textBg}">UPI PAY</text>`;
    case 'card':
      return `${backdrop}${iconStart}<rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/></g>`;
    case 'wallet':
      return `${backdrop}${iconStart}<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></g>`;
    case 'bank':
      return `${backdrop}${iconStart}<polygon points="3 9 12 4 21 9 3 9"/><line x1="6" y1="12" x2="6" y2="18"/><line x1="12" y1="12" x2="12" y2="18"/><line x1="18" y1="12" x2="18" y2="18"/><line x1="3" y1="20" x2="21" y2="20"/></g>`;
    case 'star':
      return `${backdrop}${iconStart}<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="${fgColor}"/></g>`;
    case 'heart':
      return `${backdrop}${iconStart}<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="${fgColor}"/></g>`;
    case 'verified':
      return `${backdrop}${iconStart}<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></g>`;
    case 'store':
      return `${backdrop}${iconStart}<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M9 20v-5h6v5"/></g>`;
    case 'contact':
      return `${backdrop}${iconStart}<rect x="2" y="4" width="20" height="16" rx="2.5"/><circle cx="8.5" cy="10.5" r="2.2"/><path d="M5 16c.8-1.8 2.2-2.5 3.5-2.5s2.7.7 3.5 2.5"/><line x1="15" y1="9" x2="19" y2="9"/><line x1="15" y1="13" x2="19" y2="13"/></g>`;
    case 'pdf':
      return `${backdrop}
        <rect x="${(cx - s * 0.42).toFixed(2)}" y="${(cy - s * 0.42).toFixed(2)}" width="${(s * 0.84).toFixed(2)}" height="${(s * 0.84).toFixed(2)}" rx="${(s * 0.16).toFixed(2)}" fill="none" stroke="${fgColor}" stroke-width="${(s * 0.06).toFixed(2)}" />
        <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.28).toFixed(1)}" fill="${fgColor}">PDF</text>`;
    case 'percent':
      return `${backdrop}${iconStart}<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></g>`;
    case 'globe':
      return `${backdrop}${iconStart}<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><line x1="2" y1="12" x2="22" y2="12"/></g>`;
    case 'wifi':
      return `${backdrop}${iconStart}<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16.5a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r="1.2" fill="${fgColor}"/></g>`;
    case 'mail':
      return `${backdrop}${iconStart}<rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m2 6 10 7 10-7"/></g>`;
    case 'phone':
      return `${backdrop}${iconStart}<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></g>`;
    case 'location':
      return `${backdrop}${iconStart}<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></g>`;
    case 'calendar':
      return `${backdrop}${iconStart}<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></g>`;
    case 'music':
      return `${backdrop}${iconStart}<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></g>`;
    case 'video':
    case 'social-youtube':
      return `${backdrop}
        <rect x="${(cx - s * 0.42).toFixed(2)}" y="${(cy - s * 0.32).toFixed(2)}" width="${(s * 0.84).toFixed(2)}" height="${(s * 0.64).toFixed(2)}" rx="${(s * 0.16).toFixed(2)}" fill="${fgColor}" />
        <polygon points="${(cx - s * 0.1).toFixed(2)},${(cy - s * 0.14).toFixed(2)} ${(cx + s * 0.16).toFixed(2)},${cy.toFixed(2)} ${(cx - s * 0.1).toFixed(2)},${(cy + s * 0.14).toFixed(2)}" fill="${textBg}" />`;
    case 'share':
      return `${backdrop}${iconStart}<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></g>`;
    case 'social-x':
      return `${backdrop}
        <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.56).toFixed(1)}" fill="${fgColor}">𝕏</text>`;
    case 'social-insta':
      return `${backdrop}${iconStart}<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></g>`;
    case 'social-linkedin':
      return `${backdrop}
        <rect x="${(cx - s * 0.42).toFixed(2)}" y="${(cy - s * 0.42).toFixed(2)}" width="${(s * 0.84).toFixed(2)}" height="${(s * 0.84).toFixed(2)}" rx="${(s * 0.16).toFixed(2)}" fill="${fgColor}" />
        <text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="800" font-size="${(s * 0.42).toFixed(1)}" fill="${textBg}">in</text>`;
    case 'social-chat':
      return `${backdrop}${iconStart}<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></g>`;
    case 'social-code':
      return `${backdrop}${iconStart}<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></g>`;
    default:
      return '';
  }
}

export function buildQRSvgString(matrix: QRMatrixData, design: QRDesignConfig): string {
  const N = matrix.size;
  const qrCanvasSize = 240;
  // Minimum 4-module quiet zone strictly enforced
  const qzModules = Math.max(4, design.quietZoneModules ?? 4);
  const m = qrCanvasSize / (N + qzModules * 2);
  const quiet = qzModules * m;
  const innerSize = N * m;

  const hasLogo =
    design.logoId !== 'none' &&
    (design.logoId !== 'custom' || Boolean(design.customLogoDataUrl));

  // Build foreground gradient if enabled
  const fillType = design.fgFillType !== 'solid' ? design.fgFillType : design.useGradient ? 'linear' : 'solid';
  let fgDefs = '';
  let mainFill = design.fgColor;

  if (fillType !== 'solid') {
    const stops =
      design.fgGradientStops && design.fgGradientStops.length >= 2
        ? design.fgGradientStops
        : [
            { offset: 0, color: design.fgColor },
            { offset: 100, color: design.gradientEndColor || '#2563EB' },
          ];
    const stopTags = stops
      .map((s) => `<stop offset="${s.offset}%" stop-color="${s.color}" />`)
      .join('');

    if (fillType === 'radial') {
      fgDefs = `<radialGradient id="qr-main-gradient" cx="50%" cy="50%" r="60%">${stopTags}</radialGradient>`;
    } else {
      const angle = design.fgGradientAngle ?? design.gradientAngle ?? 135;
      const rad = (angle * Math.PI) / 180;
      const x1 = 50 - Math.cos(rad) * 50;
      const y1 = 50 - Math.sin(rad) * 50;
      const x2 = 50 + Math.cos(rad) * 50;
      const y2 = 50 + Math.sin(rad) * 50;
      fgDefs = `<linearGradient id="qr-main-gradient" x1="${x1.toFixed(0)}%" y1="${y1.toFixed(0)}%" x2="${x2.toFixed(0)}%" y2="${y2.toFixed(0)}%">${stopTags}</linearGradient>`;
    }
    mainFill = 'url(#qr-main-gradient)';
  }

  // Resolve independent finder pattern colors (TL, TR, BL)
  const syncAll = design.syncAllFinders ?? true;
  const syncOuterInner = design.syncOuterInnerEyeColor ?? false;

  const outerTL = design.syncEyeColor ? mainFill : syncAll ? design.eyeColor : design.eyeColorTL;
  const outerTR = design.syncEyeColor ? mainFill : syncAll ? design.eyeColor : design.eyeColorTR;
  const outerBL = design.syncEyeColor ? mainFill : syncAll ? design.eyeColor : design.eyeColorBL;

  const innerTL = design.syncEyeColor
    ? mainFill
    : syncOuterInner
      ? outerTL
      : syncAll
        ? design.innerEyeColor || design.eyeColor
        : design.innerEyeColorTL;
  const innerTR = design.syncEyeColor
    ? mainFill
    : syncOuterInner
      ? outerTR
      : syncAll
        ? design.innerEyeColor || design.eyeColor
        : design.innerEyeColorTR;
  const innerBL = design.syncEyeColor
    ? mainFill
    : syncOuterInner
      ? outerBL
      : syncAll
        ? design.innerEyeColor || design.eyeColor
        : design.innerEyeColorBL;

  const stickerLayout = renderStickerFrame(design, qrCanvasSize);
  const qzBg = design.bgType === 'transparent' ? 'none' : design.quietZoneColor || design.bgColor || '#FFFFFF';

  const scale = design.moduleScale ?? 0.94;
  const roundness = design.moduleRoundness ?? 0.34;
  const spacing = design.moduleSpacing ?? 0.04;

  const moduleElements: string[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!matrix.modules[r][c]) continue;
      if (isFinderModule(r, c, N)) continue;
      if (isInLogoCutout(r, c, N, design.logoScale, hasLogo, design.excavateLogo)) continue;

      const x = quiet + c * m;
      const y = quiet + r * m;
      moduleElements.push(
        renderDataModule(x, y, m, design.bodyShape, mainFill, r, c, matrix.modules, scale, roundness, spacing)
      );
    }
  }

  const tlEye = renderFinderEye(
    quiet,
    quiet,
    m,
    design.edgeShape,
    design.innerEyeShape ?? 'auto',
    outerTL,
    innerTL,
    qzBg
  );
  const trEye = renderFinderEye(
    quiet + (N - 7) * m,
    quiet,
    m,
    design.edgeShape,
    design.innerEyeShape ?? 'auto',
    outerTR,
    innerTR,
    qzBg
  );
  const blEye = renderFinderEye(
    quiet,
    quiet + (N - 7) * m,
    m,
    design.edgeShape,
    design.innerEyeShape ?? 'auto',
    outerBL,
    innerBL,
    qzBg
  );

  const logoBoxSize = innerSize * design.logoScale;
  const logoMarkup = hasLogo
    ? renderPresetLogo(
        design.logoId,
        qrCanvasSize / 2,
        qrCanvasSize / 2,
        logoBoxSize,
        design.fgColor,
        design,
      )
    : '';

  const qrContent = [
    moduleElements.join(''),
    tlEye,
    trEye,
    blEye,
    logoMarkup,
  ].join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${stickerLayout.viewBox}" width="100%" height="100%" role="img" aria-label="Generated QR Code">
    <defs>${fgDefs}${stickerLayout.defs}</defs>
    ${stickerLayout.under}
    <g transform="translate(${stickerLayout.qrOffsetX}, ${stickerLayout.qrOffsetY})">
      ${qrContent}
    </g>
    ${stickerLayout.over}
  </svg>`;
}
