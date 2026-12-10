import jsQR from 'jsqr';
import type { QRDesignConfig, QRMatrixData, QRValidationResult } from '../types/qr';
import { getContrastRatio } from './qrMatrix';
import { buildQRSvgString } from './qrSvgBuilder';

const EXPERIMENTAL_BODY_SHAPES = new Set(['star', 'triangle', 'heart', 'ring', 'plus']);
const EXPERIMENTAL_EDGE_SHAPES = new Set(['dotted-frame', 'brackets', 'crosshair', 'shield', 'diamond']);

export async function validateRenderedQR(
  matrix: QRMatrixData,
  design: QRDesignConfig,
  expectedPayload: string
): Promise<QRValidationResult> {
  const contrastRatio = getContrastRatio(
    design.fgColor,
    design.bgType === 'transparent' ? '#FFFFFF' : design.quietZoneColor || design.bgColor
  );

  const quietZoneOk = (design.quietZoneModules ?? 4) >= 4 && design.bgType !== 'transparent';
  const hasLogo =
    design.logoId !== 'none' &&
    (design.logoId !== 'custom' || Boolean(design.customLogoDataUrl));
  const logoCoveragePercent = hasLogo ? Math.round(design.logoScale * design.logoScale * 100) : 0;
  const experimentalShapes =
    EXPERIMENTAL_BODY_SHAPES.has(design.bodyShape) ||
    EXPERIMENTAL_EDGE_SHAPES.has(design.edgeShape);

  const warnings: string[] = [];
  if (contrastRatio < 4.5) {
    warnings.push(`Low contrast (${contrastRatio}:1). Aim for 4.5:1 or higher for reliable camera scanning.`);
  }
  if (design.bgType === 'transparent') {
    warnings.push('Transparent background relies on the surface behind the QR code for contrast.');
  }
  if (hasLogo && design.errorCorrection !== 'H') {
    warnings.push('Level H (30%) error correction is strongly recommended whenever a center logo is active.');
  }
  if (hasLogo && design.logoScale > 0.26) {
    warnings.push('Logo covers a large portion of the data area. Consider reducing logo size below 26%.');
  }
  if (experimentalShapes) {
    warnings.push('Experimental module or finder shape active — test with a physical smartphone camera before printing.');
  }

  if (matrix.error) {
    return {
      decoded: false,
      decodedText: null,
      matchesPayload: false,
      contrastRatio,
      quietZoneOk,
      logoCoveragePercent,
      experimentalShapes,
      warnings: [matrix.error, ...warnings],
      checkedAt: Date.now(),
    };
  }

  try {
    const svgMarkup = buildQRSvgString(matrix, design);
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
    const svgEl = doc.documentElement;
    const vb = svgEl.getAttribute('viewBox') || '0 0 240 240';
    const parts = vb.split(/\s+/).map(Number);
    const vbW = parts[2] || 240;
    const vbH = parts[3] || 240;

    const targetW = 420;
    const targetH = Math.round((vbH / vbW) * targetW);
    svgEl.setAttribute('width', String(targetW));
    svgEl.setAttribute('height', String(targetH));
    const serialized = new XMLSerializer().serializeToString(svgEl);

    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = (e) => reject(e);
        image.src = url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('2D context unavailable');

      // Paint white backing so transparent backgrounds can still be tested cleanly
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const imageData = ctx.getImageData(0, 0, targetW, targetH);
      const result = jsQR(imageData.data, targetW, targetH, {
        inversionAttempts: 'attemptBoth',
      });

      const decoded = Boolean(result && result.data);
      const decodedText = result?.data ?? null;
      const matchesPayload = decoded && decodedText === expectedPayload;

      if (!decoded) {
        warnings.unshift('Software decoder could not read the rendered QR image. Increase contrast, reduce logo size, or simplify module shapes.');
      } else if (!matchesPayload) {
        warnings.unshift('Decoded text differs slightly from input payload — verify encoding.');
      }

      return {
        decoded,
        decodedText,
        matchesPayload,
        contrastRatio,
        quietZoneOk,
        logoCoveragePercent,
        experimentalShapes,
        warnings,
        checkedAt: Date.now(),
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return {
      decoded: false,
      decodedText: null,
      matchesPayload: false,
      contrastRatio,
      quietZoneOk,
      logoCoveragePercent,
      experimentalShapes,
      warnings: ['Could not rasterize QR for scan validation.', ...warnings],
      checkedAt: Date.now(),
    };
  }
}
