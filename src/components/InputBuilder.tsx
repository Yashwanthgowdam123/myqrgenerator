import {
  Calendar,
  Contact,
  FileText,
  IndianRupee,
  Link2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import type { InputMode, InputState } from '../types/qr';

interface InputBuilderProps {
  input: InputState;
  encodedPayload: string;
  byteLength: number;
  onChange: (next: InputState) => void;
  onResetInput: () => void;
}

const MODE_OPTIONS: Array<{ id: InputMode; label: string; icon: typeof FileText }> = [
  { id: 'text', label: 'Any Text', icon: FileText },
  { id: 'url', label: 'URL', icon: Link2 },
  { id: 'upi', label: 'UPI Pay', icon: IndianRupee },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'vcard', label: 'vCard', icon: Contact },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'geo', label: 'Location', icon: MapPin },
  { id: 'event', label: 'Event', icon: Calendar },
];

export function InputBuilder({
  input,
  encodedPayload,
  byteLength,
  onChange,
  onResetInput,
}: InputBuilderProps) {
  const [showRawPayload, setShowRawPayload] = useState(false);

  const setMode = (mode: InputMode) => {
    onChange({ ...input, mode });
  };

  const loadSampleForMode = () => {
    switch (input.mode) {
      case 'text':
        onChange({
          ...input,
          text: 'Welcome to the Maritime Innovation Summit 2026 — Room 402B · Passcode: NAVY-24',
        });
        break;
      case 'url':
        onChange({ ...input, url: 'https://studio.example.com/launch-deck' });
        break;
      case 'upi':
        onChange({
          ...input,
          upi: {
            payeeAddress: 'northstar.cafe@okaxis',
            payeeName: 'Northstar Roasters',
            amount: '250.00',
            currency: 'INR',
            note: 'Order #418',
            transactionRef: 'TXN20260418',
          },
        });
        break;
      case 'wifi':
        onChange({
          ...input,
          wifi: {
            ssid: 'Studio_Guest_5G',
            password: 'NavySlate2026!',
            encryption: 'WPA',
            hidden: false,
          },
        });
        break;
      case 'vcard':
        onChange({
          ...input,
          vcard: {
            firstName: 'Claire',
            lastName: 'Vance',
            organization: 'Northstar Systems',
            title: 'Principal Designer',
            phone: '+1 415 890 4421',
            email: 'claire@northstar.example',
            website: 'https://northstar.example',
            address: '420 Harbor Way, Seattle, WA',
          },
        });
        break;
      case 'email':
        onChange({
          ...input,
          email: {
            to: 'hello@northstar.example',
            subject: 'Project Inquiry',
            body: 'Hi team, scanning from your print card to schedule an intro call.',
          },
        });
        break;
      case 'phone':
        onChange({ ...input, phone: '+1 415 555 0148' });
        break;
      case 'sms':
        onChange({
          ...input,
          sms: {
            phone: '+1 415 555 0148',
            message: 'RSVP: Confirming 2 seats for the evening briefing.',
          },
        });
        break;
      case 'geo':
        onChange({
          ...input,
          geo: {
            latitude: '47.6062',
            longitude: '-122.3321',
            label: 'Seattle Waterfront Pier 66',
          },
        });
        break;
      case 'event':
        onChange({
          ...input,
          event: {
            title: 'Annual Design Systems Briefing',
            location: 'Harbor Pavilion, Hall B',
            start: '2026-12-18T10:00',
            end: '2026-12-18T11:30',
            notes: 'Bring badge for express check-in.',
          },
        });
        break;
    }
  };

  const fieldCls =
    'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 dark:border-slate-700/80 dark:bg-[#0B1628] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-500';
  const labelCls = 'mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300';

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0F1B2E]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 font-display text-xs font-bold text-white tabular-nums">
            1
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Enter Content
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Type or paste anything — updates your QR matrix in real time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSampleForMode}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            Sample
          </button>
          <button
            type="button"
            onClick={onResetInput}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Mode Selector Bar */}
      <div className="mt-5 flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1.5 dark:bg-[#081222]">
        {MODE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = input.mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-[#162540] dark:text-blue-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Mode-Specific Inputs */}
      <div className="mt-5">
        {input.mode === 'text' && (
          <div>
            <label htmlFor="qr-text-input" className={labelCls}>
              Any Text, Link, Note, or Code
            </label>
            <textarea
              id="qr-text-input"
              rows={3}
              value={input.text}
              onChange={(e) => onChange({ ...input, text: e.target.value })}
              placeholder="Paste a URL, message, JSON snippet, serial number, or anything else..."
              className={fieldCls}
            />
          </div>
        )}

        {input.mode === 'url' && (
          <div>
            <label htmlFor="qr-url-input" className={labelCls}>
              Website or Destination URL
            </label>
            <input
              id="qr-url-input"
              type="url"
              value={input.url}
              onChange={(e) => onChange({ ...input, url: e.target.value })}
              placeholder="https://yourdomain.com/path"
              className={fieldCls}
            />
          </div>
        )}

        {input.mode === 'upi' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="upi-pa" className={labelCls}>
                UPI ID (VPA)
              </label>
              <input
                id="upi-pa"
                type="text"
                value={input.upi.payeeAddress}
                onChange={(e) =>
                  onChange({ ...input, upi: { ...input.upi, payeeAddress: e.target.value } })
                }
                placeholder="name@okaxis or merchant@upi"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="upi-pn" className={labelCls}>
                Payee Name
              </label>
              <input
                id="upi-pn"
                type="text"
                value={input.upi.payeeName}
                onChange={(e) =>
                  onChange({ ...input, upi: { ...input.upi, payeeName: e.target.value } })
                }
                placeholder="Merchant or Recipient Name"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="upi-am" className={labelCls}>
                Amount (INR, Optional)
              </label>
              <input
                id="upi-am"
                type="number"
                min="0"
                step="0.01"
                value={input.upi.amount}
                onChange={(e) =>
                  onChange({ ...input, upi: { ...input.upi, amount: e.target.value } })
                }
                placeholder="Leave blank for open amount"
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="upi-tr" className={labelCls}>
                Reference ID (Optional)
              </label>
              <input
                id="upi-tr"
                type="text"
                value={input.upi.transactionRef}
                onChange={(e) =>
                  onChange({ ...input, upi: { ...input.upi, transactionRef: e.target.value } })
                }
                placeholder="INV-2026-001"
                className={fieldCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="upi-tn" className={labelCls}>
                Transaction Note (Optional)
              </label>
              <input
                id="upi-tn"
                type="text"
                value={input.upi.note}
                onChange={(e) =>
                  onChange({ ...input, upi: { ...input.upi, note: e.target.value } })
                }
                placeholder="Payment description shown in UPI app"
                className={fieldCls}
              />
            </div>
          </div>
        )}

        {input.mode === 'wifi' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wifi-ssid" className={labelCls}>
                Network Name (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                value={input.wifi.ssid}
                onChange={(e) =>
                  onChange({ ...input, wifi: { ...input.wifi, ssid: e.target.value } })
                }
                placeholder="Office_WiFi"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="wifi-enc" className={labelCls}>
                Security Protocol
              </label>
              <select
                id="wifi-enc"
                value={input.wifi.encryption}
                onChange={(e) =>
                  onChange({
                    ...input,
                    wifi: {
                      ...input.wifi,
                      encryption: e.target.value as 'WPA' | 'WEP' | 'nopass',
                    },
                  })
                }
                className={fieldCls}
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
            {input.wifi.encryption !== 'nopass' && (
              <div>
                <label htmlFor="wifi-pass" className={labelCls}>
                  Password
                </label>
                <input
                  id="wifi-pass"
                  type="text"
                  value={input.wifi.password}
                  onChange={(e) =>
                    onChange({ ...input, wifi: { ...input.wifi, password: e.target.value } })
                  }
                  placeholder="Enter network password"
                  className={fieldCls}
                />
              </div>
            )}
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={input.wifi.hidden}
                  onChange={(e) =>
                    onChange({ ...input, wifi: { ...input.wifi, hidden: e.target.checked } })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Hidden SSID broadcast
              </label>
            </div>
          </div>
        )}

        {input.mode === 'vcard' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="vc-first" className={labelCls}>
                First Name
              </label>
              <input
                id="vc-first"
                type="text"
                value={input.vcard.firstName}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, firstName: e.target.value } })
                }
                placeholder="Alex"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-last" className={labelCls}>
                Last Name
              </label>
              <input
                id="vc-last"
                type="text"
                value={input.vcard.lastName}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, lastName: e.target.value } })
                }
                placeholder="Mercer"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-org" className={labelCls}>
                Organization
              </label>
              <input
                id="vc-org"
                type="text"
                value={input.vcard.organization}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, organization: e.target.value } })
                }
                placeholder="Company Inc."
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-title" className={labelCls}>
                Job Title
              </label>
              <input
                id="vc-title"
                type="text"
                value={input.vcard.title}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, title: e.target.value } })
                }
                placeholder="Product Lead"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-phone" className={labelCls}>
                Phone Number
              </label>
              <input
                id="vc-phone"
                type="tel"
                value={input.vcard.phone}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, phone: e.target.value } })
                }
                placeholder="+1 555 0199"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-email" className={labelCls}>
                Email Address
              </label>
              <input
                id="vc-email"
                type="email"
                value={input.vcard.email}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, email: e.target.value } })
                }
                placeholder="alex@company.com"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-web" className={labelCls}>
                Website
              </label>
              <input
                id="vc-web"
                type="url"
                value={input.vcard.website}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, website: e.target.value } })
                }
                placeholder="https://company.com"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="vc-addr" className={labelCls}>
                Address
              </label>
              <input
                id="vc-addr"
                type="text"
                value={input.vcard.address}
                onChange={(e) =>
                  onChange({ ...input, vcard: { ...input.vcard, address: e.target.value } })
                }
                placeholder="100 Main St, City"
                className={fieldCls}
              />
            </div>
          </div>
        )}

        {input.mode === 'email' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="em-to" className={labelCls}>
                  Recipient Email
                </label>
                <input
                  id="em-to"
                  type="email"
                  value={input.email.to}
                  onChange={(e) =>
                    onChange({ ...input, email: { ...input.email, to: e.target.value } })
                  }
                  placeholder="hello@company.com"
                  className={fieldCls}
                />
              </div>
              <div>
                <label htmlFor="em-sub" className={labelCls}>
                  Subject
                </label>
                <input
                  id="em-sub"
                  type="text"
                  value={input.email.subject}
                  onChange={(e) =>
                    onChange({ ...input, email: { ...input.email, subject: e.target.value } })
                  }
                  placeholder="Subject line"
                  className={fieldCls}
                />
              </div>
            </div>
            <div>
              <label htmlFor="em-body" className={labelCls}>
                Message Body
              </label>
              <textarea
                id="em-body"
                rows={2}
                value={input.email.body}
                onChange={(e) =>
                  onChange({ ...input, email: { ...input.email, body: e.target.value } })
                }
                placeholder="Pre-filled email content..."
                className={fieldCls}
              />
            </div>
          </div>
        )}

        {input.mode === 'phone' && (
          <div>
            <label htmlFor="ph-num" className={labelCls}>
              Phone Number (International Format Recommended)
            </label>
            <input
              id="ph-num"
              type="tel"
              value={input.phone}
              onChange={(e) => onChange({ ...input, phone: e.target.value })}
              placeholder="+1 555 019 2834"
              className={fieldCls}
            />
          </div>
        )}

        {input.mode === 'sms' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="sms-num" className={labelCls}>
                Recipient Number
              </label>
              <input
                id="sms-num"
                type="tel"
                value={input.sms.phone}
                onChange={(e) =>
                  onChange({ ...input, sms: { ...input.sms, phone: e.target.value } })
                }
                placeholder="+1 555 019 2834"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="sms-msg" className={labelCls}>
                Pre-filled SMS Text
              </label>
              <input
                id="sms-msg"
                type="text"
                value={input.sms.message}
                onChange={(e) =>
                  onChange({ ...input, sms: { ...input.sms, message: e.target.value } })
                }
                placeholder="Message to send..."
                className={fieldCls}
              />
            </div>
          </div>
        )}

        {input.mode === 'geo' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label htmlFor="geo-lat" className={labelCls}>
                Latitude
              </label>
              <input
                id="geo-lat"
                type="text"
                value={input.geo.latitude}
                onChange={(e) =>
                  onChange({ ...input, geo: { ...input.geo, latitude: e.target.value } })
                }
                placeholder="37.7749"
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="geo-lng" className={labelCls}>
                Longitude
              </label>
              <input
                id="geo-lng"
                type="text"
                value={input.geo.longitude}
                onChange={(e) =>
                  onChange({ ...input, geo: { ...input.geo, longitude: e.target.value } })
                }
                placeholder="-122.4194"
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="geo-lbl" className={labelCls}>
                Pin Label (Optional)
              </label>
              <input
                id="geo-lbl"
                type="text"
                value={input.geo.label}
                onChange={(e) =>
                  onChange({ ...input, geo: { ...input.geo, label: e.target.value } })
                }
                placeholder="Venue Entrance"
                className={fieldCls}
              />
            </div>
          </div>
        )}

        {input.mode === 'event' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-title" className={labelCls}>
                Event Title
              </label>
              <input
                id="ev-title"
                type="text"
                value={input.event.title}
                onChange={(e) =>
                  onChange({ ...input, event: { ...input.event, title: e.target.value } })
                }
                placeholder="Product Launch Keynote"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="ev-loc" className={labelCls}>
                Location
              </label>
              <input
                id="ev-loc"
                type="text"
                value={input.event.location}
                onChange={(e) =>
                  onChange({ ...input, event: { ...input.event, location: e.target.value } })
                }
                placeholder="Main Auditorium"
                className={fieldCls}
              />
            </div>
            <div>
              <label htmlFor="ev-start" className={labelCls}>
                Start Date & Time
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                value={input.event.start}
                onChange={(e) =>
                  onChange({ ...input, event: { ...input.event, start: e.target.value } })
                }
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="ev-end" className={labelCls}>
                End Date & Time
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                value={input.event.end}
                onChange={(e) =>
                  onChange({ ...input, event: { ...input.event, end: e.target.value } })
                }
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ev-notes" className={labelCls}>
                Notes
              </label>
              <input
                id="ev-notes"
                type="text"
                value={input.event.notes}
                onChange={(e) =>
                  onChange({ ...input, event: { ...input.event, notes: e.target.value } })
                }
                placeholder="Optional calendar description"
                className={fieldCls}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Payload Info */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center gap-3 tabular-nums">
          <span>{byteLength} bytes encoded</span>
          <span aria-hidden="true">·</span>
          <span>{encodedPayload.length} characters</span>
        </div>
        <button
          type="button"
          onClick={() => setShowRawPayload((v) => !v)}
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {showRawPayload ? 'Hide raw payload' : 'Inspect raw payload'}
        </button>
      </div>

      {showRawPayload && (
        <pre className="mt-2.5 max-h-28 overflow-auto rounded-lg bg-slate-50 p-3 font-mono text-[11px] text-slate-700 dark:bg-[#081222] dark:text-slate-300">
          {encodedPayload}
        </pre>
      )}
    </section>
  );
}
