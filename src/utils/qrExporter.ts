import { jsPDF } from 'jspdf';

export type RasterFormat = 'png' | 'jpeg' | 'webp';
export type PrintSizePreset = '50x50' | '80x80' | '100x100' | 'a4' | 'letter' | 'custom';

export interface PdfPrintOptions {
  preset: PrintSizePreset;
  customWidthMm: number;
  customHeightMm: number;
  dpi: 150 | 300 | 600;
}

export function getSvgAspectRatio(svgMarkup: string): { width: number; height: number; aspect: number } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svgEl = doc.documentElement;
  const vb = svgEl.getAttribute('viewBox') || '0 0 240 240';
  const parts = vb.split(/\s+/).map(Number);
  const width = parts[2] || 240;
  const height = parts[3] || 240;
  return { width, height, aspect: height / width };
}

export async function renderSvgToRasterBlob(
  svgMarkup: string,
  targetWidth: number,
  format: RasterFormat,
  transparentBg: boolean
): Promise<{ blob: Blob; actualWidth: number; actualHeight: number }> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svgEl = doc.documentElement;
  const vb = svgEl.getAttribute('viewBox') || '0 0 240 240';
  const parts = vb.split(/\s+/).map(Number);
  const vbWidth = parts[2] || 240;
  const vbHeight = parts[3] || 240;
  const aspect = vbHeight / vbWidth;

  // Browser canvas safety cap for 8192px if aspect > 1
  const maxDim = 8192;
  let safeW = targetWidth;
  let safeH = Math.round(safeW * aspect);
  if (safeH > maxDim) {
    safeH = maxDim;
    safeW = Math.round(safeH / aspect);
  }

  svgEl.setAttribute('width', String(safeW));
  svgEl.setAttribute('height', String(safeH));
  const serialized = new XMLSerializer().serializeToString(svgEl);

  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = safeW;
    canvas.height = safeH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    // JPEG does not support alpha transparency; fill white background
    if (format === 'jpeg' || !transparentBg) {
      if (format === 'jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, safeW, safeH);
      }
    }
    ctx.drawImage(img, 0, 0, safeW, safeH);

    const mime =
      format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error(`Failed to encode ${format.toUpperCase()}`));
        },
        mime,
        0.96
      );
    });

    return { blob, actualWidth: safeW, actualHeight: safeH };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportPrintPdf(
  svgMarkup: string,
  options: PdfPrintOptions,
  transparentBg: boolean
): Promise<void> {
  const { aspect } = getSvgAspectRatio(svgMarkup);

  let pageW = 100;
  let pageH = 100;
  let margin = 6;

  switch (options.preset) {
    case '50x50':
      pageW = 50;
      pageH = Math.round(50 * aspect);
      margin = 3;
      break;
    case '80x80':
      pageW = 80;
      pageH = Math.round(80 * aspect);
      margin = 4;
      break;
    case '100x100':
      pageW = 100;
      pageH = Math.round(100 * aspect);
      margin = 5;
      break;
    case 'a4':
      pageW = 210;
      pageH = 297;
      margin = 35;
      break;
    case 'letter':
      pageW = 215.9;
      pageH = 279.4;
      margin = 35;
      break;
    case 'custom':
      pageW = Math.max(25, Math.min(500, options.customWidthMm || 80));
      pageH = Math.max(25, Math.min(500, options.customHeightMm || 80));
      margin = Math.min(10, pageW * 0.08);
      break;
  }

  const availW = pageW - margin * 2;
  const availH = pageH - margin * 2;
  let drawW = availW;
  let drawH = drawW * aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH / aspect;
  }

  const x = (pageW - drawW) / 2;
  const y = (pageH - drawH) / 2;

  // Compute exact pixel width for requested DPI (1 inch = 25.4 mm), capped safely at 6144px
  const targetPx = Math.min(6144, Math.max(512, Math.round((drawW / 25.4) * options.dpi)));
  const { blob } = await renderSvgToRasterBlob(svgMarkup, targetPx, 'png', transparentBg);
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

  const orientation = pageW > pageH ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [pageW, pageH],
  });

  pdf.addImage(dataUrl, 'PNG', x, y, drawW, drawH, undefined, 'FAST');
  pdf.save(`myqr-${options.dpi}dpi-${Date.now()}.pdf`);
}
