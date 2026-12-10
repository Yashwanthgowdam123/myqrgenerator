import QRCode from 'qrcode';
import type { ErrorCorrection, InputState, QRMatrixData } from '../types/qr';

function escapeWifiValue(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

function formatIcsDate(localDateTime: string): string {
  if (!localDateTime) return '';
  const cleaned = localDateTime.replace(/[-:]/g, '');
  return cleaned.length === 13 ? `${cleaned}00` : cleaned;
}

export function buildPayloadFromInput(input: InputState): string {
  switch (input.mode) {
    case 'text':
      return input.text.trim() || 'https://myqr.studio';
    case 'url': {
      const raw = input.url.trim();
      if (!raw) return 'https://myqr.studio';
      if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(raw)) return raw;
      return `https://${raw}`;
    }
    case 'upi': {
      const u = input.upi;
      const pa = u.payeeAddress.trim() || 'merchant@upi';
      const params: string[] = [`pa=${encodeURIComponent(pa)}`];
      if (u.payeeName.trim()) {
        params.push(`pn=${encodeURIComponent(u.payeeName.trim())}`);
      }
      if (u.amount.trim()) {
        params.push(`am=${encodeURIComponent(u.amount.trim())}`);
      }
      params.push(`cu=${encodeURIComponent(u.currency.trim() || 'INR')}`);
      if (u.note.trim()) {
        params.push(`tn=${encodeURIComponent(u.note.trim())}`);
      }
      if (u.transactionRef.trim()) {
        params.push(`tr=${encodeURIComponent(u.transactionRef.trim())}`);
      }
      return `upi://pay?${params.join('&')}`;
    }
    case 'wifi': {
      const ssid = escapeWifiValue(input.wifi.ssid.trim() || 'GuestNetwork');
      const enc = input.wifi.encryption;
      const pass = enc === 'nopass' ? '' : escapeWifiValue(input.wifi.password);
      const hidden = input.wifi.hidden ? 'true' : 'false';
      return `WIFI:T:${enc};S:${ssid};P:${pass};H:${hidden};;`;
    }
    case 'vcard': {
      const v = input.vcard;
      const fullName = [v.firstName.trim(), v.lastName.trim()].filter(Boolean).join(' ') || 'Alex Mercer';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${v.lastName.trim()};${v.firstName.trim()};;;`,
        `FN:${fullName}`,
      ];
      if (v.organization.trim()) lines.push(`ORG:${v.organization.trim()}`);
      if (v.title.trim()) lines.push(`TITLE:${v.title.trim()}`);
      if (v.phone.trim()) lines.push(`TEL;TYPE=CELL:${v.phone.trim()}`);
      if (v.email.trim()) lines.push(`EMAIL:${v.email.trim()}`);
      if (v.website.trim()) lines.push(`URL:${v.website.trim()}`);
      if (v.address.trim()) lines.push(`ADR:;;${v.address.trim()};;;;`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'email': {
      const to = input.email.to.trim() || 'hello@example.com';
      const params = new URLSearchParams();
      if (input.email.subject.trim()) params.set('subject', input.email.subject.trim());
      if (input.email.body.trim()) params.set('body', input.email.body.trim());
      const qs = params.toString();
      return qs ? `mailto:${to}?${qs}` : `mailto:${to}`;
    }
    case 'phone': {
      const num = input.phone.trim() || '+15550199';
      return `tel:${num}`;
    }
    case 'sms': {
      const num = input.sms.phone.trim() || '+15550199';
      const msg = input.sms.message.trim();
      return msg ? `smsto:${num}:${msg}` : `smsto:${num}`;
    }
    case 'geo': {
      const lat = input.geo.latitude.trim() || '37.7749';
      const lng = input.geo.longitude.trim() || '-122.4194';
      const q = input.geo.label.trim() ? `?q=${encodeURIComponent(input.geo.label.trim())}` : '';
      return `geo:${lat},${lng}${q}`;
    }
    case 'event': {
      const e = input.event;
      const lines = [
        'BEGIN:VEVENT',
        `SUMMARY:${e.title.trim() || 'Design Review'}`,
      ];
      if (e.location.trim()) lines.push(`LOCATION:${e.location.trim()}`);
      if (e.start) lines.push(`DTSTART:${formatIcsDate(e.start)}`);
      if (e.end) lines.push(`DTEND:${formatIcsDate(e.end)}`);
      if (e.notes.trim()) lines.push(`DESCRIPTION:${e.notes.trim()}`);
      lines.push('END:VEVENT');
      return lines.join('\n');
    }
  }
}

export function getSummaryLabel(input: InputState): string {
  switch (input.mode) {
    case 'text':
      return input.text.trim().slice(0, 48) || 'Custom Text QR';
    case 'url':
      return input.url.trim() || 'https://myqr.studio';
    case 'upi': {
      const pa = input.upi.payeeAddress.trim() || 'merchant@upi';
      const amt = input.upi.amount.trim();
      return amt ? `UPI: ${pa} · ₹${amt}` : `UPI: ${pa}`;
    }
    case 'wifi':
      return `Wi-Fi: ${input.wifi.ssid.trim() || 'GuestNetwork'}`;
    case 'vcard': {
      const name = [input.vcard.firstName, input.vcard.lastName].filter(Boolean).join(' ').trim();
      return name ? `Contact: ${name}` : 'Contact vCard';
    }
    case 'email':
      return `Email: ${input.email.to.trim() || 'hello@example.com'}`;
    case 'phone':
      return `Call: ${input.phone.trim() || '+15550199'}`;
    case 'sms':
      return `SMS: ${input.sms.phone.trim() || '+15550199'}`;
    case 'geo':
      return input.geo.label.trim() || `${input.geo.latitude}, ${input.geo.longitude}`;
    case 'event':
      return `Event: ${input.event.title.trim() || 'Meeting'}`;
  }
}

export function generateQRMatrix(
  payload: string,
  errorCorrectionLevel: ErrorCorrection
): QRMatrixData {
  try {
    const safePayload = payload.length > 0 ? payload : 'https://myqr.studio';
    const qr = QRCode.create(safePayload, {
      errorCorrectionLevel,
    });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const modules: boolean[][] = [];
    let darkModules = 0;

    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        const isDark = Boolean(data[r * size + c]);
        if (isDark) darkModules++;
        row.push(isDark);
      }
      modules.push(row);
    }

    const totalModules = size * size;
    const byteLength = new TextEncoder().encode(safePayload).length;

    return {
      size,
      modules,
      byteLength,
      totalModules,
      darkModules,
      densityPercent: Math.round((darkModules / totalModules) * 100),
      version: qr.version,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payload exceeds QR capacity';
    return {
      size: 21,
      modules: Array.from({ length: 21 }, () => Array(21).fill(false)),
      byteLength: new TextEncoder().encode(payload).length,
      totalModules: 441,
      darkModules: 0,
      densityPercent: 0,
      version: 1,
      error: message,
    };
  }
}

export function isFinderModule(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

export function isInLogoCutout(
  row: number,
  col: number,
  size: number,
  logoScale: number,
  hasLogo: boolean,
  excavate: boolean
): boolean {
  if (!hasLogo || !excavate) return false;
  // Never excavate finder patterns
  if (isFinderModule(row, col, size)) return false;

  const cutoutModules = size * logoScale + 1.4;
  const half = cutoutModules / 2;
  const center = size / 2;
  const rx = col + 0.5;
  const ry = row + 0.5;

  return (
    rx >= center - half &&
    rx <= center + half &&
    ry >= center - half &&
    ry <= center + half
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(1));
}
