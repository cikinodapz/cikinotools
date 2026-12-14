import { useEffect, useMemo, useRef, useState } from 'react';
import { CopyIcon, DownloadIcon } from '@/components/ui/Icons';
import type { ToolComponentProps } from '@/core/types';
import { useClipboard } from '@/hooks/useClipboard';
import { buildWhatsAppLink } from '@/tools/link-utm-builder/logic';
import { loadWasm } from '@/wasm/loader';
import {
  buildVCardQrPayload,
  buildWifiQrPayload,
  type QrMode,
  type VCardPayload,
  type WifiPayload,
} from './payload';

type EcLevel = 'L' | 'M' | 'Q' | 'H';

const MODES: Array<{ id: QrMode; label: string }> = [
  { id: 'text', label: 'URL or text' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'vcard', label: 'vCard contact' },
];

export default function QrStudioTool({
  initialTransfer,
  onConsumeTransfer,
}: ToolComponentProps) {
  const [mode, setMode] = useState<QrMode>('text');
  const [textInput, setTextInput] = useState('https://github.com');
  const [wifi, setWifi] = useState<WifiPayload>({
    ssid: '',
    password: '',
    encryption: 'WPA',
    hidden: false,
  });
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');
  const [vcard, setVcard] = useState<VCardPayload>({
    fullName: '',
    organization: '',
    phone: '',
    email: '',
    website: '',
  });

  const [ecLevel, setEcLevel] = useState<EcLevel>('M');
  const [fgColor, setFgColor] = useState('#1C1917');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [quietZone, setQuietZone] = useState(true);
  const [pngScale, setPngScale] = useState(12);
  const [logoBytes, setLogoBytes] = useState<Uint8Array | null>(null);
  const [logoName, setLogoName] = useState<string>('');
  const [logoError, setLogoError] = useState<string | null>(null);

  const [svgOutput, setSvgOutput] = useState<string>('');
  const [pngPreviewUrl, setPngPreviewUrl] = useState<string | null>(null);
  const [wasmLoading, setWasmLoading] = useState<boolean>(true);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const { copiedKey, copyError, copy } = useClipboard();

  useEffect(() => {
    if (initialTransfer && initialTransfer.text) {
      setMode('text');
      setTextInput(initialTransfer.text);
      setTransferNotice(
        initialTransfer.sourceLabel
          ? `Loaded payload from ${initialTransfer.sourceLabel}.`
          : 'Loaded payload from another tool.',
      );
      onConsumeTransfer?.();
    }
  }, [initialTransfer, onConsumeTransfer]);

  const effectivePayload = useMemo(() => {
    switch (mode) {
      case 'text':
        return textInput.trim();
      case 'wifi':
        return buildWifiQrPayload(wifi);
      case 'whatsapp':
        return buildWhatsAppLink(waPhone, waMessage);
      case 'vcard':
        return buildVCardQrPayload(vcard);
    }
  }, [mode, textInput, wifi, waPhone, waMessage, vcard]);

  // Automatically elevate error correction to H when a center logo is attached.
  const effectiveEc: EcLevel = logoBytes ? 'H' : ecLevel;

  useEffect(() => {
    let cancelled = false;
    let currentBlobUrl: string | null = null;

    if (!effectivePayload) {
      setSvgOutput('');
      setPngPreviewUrl(null);
      setRenderError(null);
      setWasmLoading(false);
      return;
    }

    setWasmLoading(true);
    setRenderError(null);

    loadWasm()
      .then((wasm) => {
        if (cancelled) return;
        const svg = wasm.generate_qr_svg(
          effectivePayload,
          effectiveEc,
          fgColor,
          bgColor,
          quietZone,
          360,
        );
        setSvgOutput(svg);

        if (logoBytes) {
          const bytes = wasm.generate_qr_png(
            effectivePayload,
            effectiveEc,
            fgColor,
            bgColor,
            quietZone,
            pngScale,
            logoBytes,
          );
          const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
          currentBlobUrl = URL.createObjectURL(blob);
          setPngPreviewUrl(currentBlobUrl);
        } else {
          setPngPreviewUrl(null);
        }
        setWasmLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setRenderError(err instanceof Error ? err.message : String(err));
        setWasmLoading(false);
      });

    return () => {
      cancelled = true;
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
    };
  }, [effectivePayload, effectiveEc, fgColor, bgColor, quietZone, pngScale, logoBytes]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setLogoError('Choose a logo image smaller than 4 MB.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      setLogoBytes(new Uint8Array(buffer));
      setLogoName(file.name);
      setLogoError(null);
    } catch {
      setLogoError('Could not read the selected logo file.');
    }
  };

  const clearLogo = () => {
    setLogoBytes(null);
    setLogoName('');
    setLogoError(null);
    if (logoInputRef.current) {
      logoInputRef.current.value = '';
    }
  };

  const downloadSvg = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cikinotools-qr-${mode}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = async () => {
    if (!effectivePayload) return;
    try {
      const wasm = await loadWasm();
      const bytes = wasm.generate_qr_png(
        effectivePayload,
        effectiveEc,
        fgColor,
        bgColor,
        quietZone,
        pngScale,
        logoBytes ?? undefined,
      );
      const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cikinotools-qr-${mode}.png`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-1.5">
          <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            01 · Share & Links · Rust/Wasm
          </p>
          <h1 className="heading-fluid font-bold" style={{ color: 'var(--text-primary)' }}>
            QR Code Studio
          </h1>
          <p className="max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
            Encode links, Wi-Fi credentials, WhatsApp chats, or vCard contacts directly in your
            browser. Export print-ready SVG or high-resolution PNG with an optional center logo.
          </p>
        </div>
      </div>

      {transferNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[4px] border px-4 py-2.5 text-sm"
          style={{
            borderColor: 'var(--success)',
            backgroundColor: 'var(--success-bg)',
            color: 'var(--success)',
          }}
        >
          <span>{transferNotice}</span>
          <button
            type="button"
            onClick={() => setTransferNotice(null)}
            className="underline font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="workbench-panel space-y-6 p-5 sm:p-6">
          <div>
            <p className="field-label">Payload type</p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="QR payload presets">
              {MODES.map((m) => {
                const selected = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setMode(m.id)}
                    className="min-h-[44px] rounded-[4px] border px-3.5 text-sm font-medium nav-item-transition"
                    style={{
                      backgroundColor: selected ? 'var(--text-primary)' : 'var(--bg-surface)',
                      color: selected ? 'var(--bg-surface)' : 'var(--text-primary)',
                      borderColor: selected ? 'var(--text-primary)' : 'var(--border-control)',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {mode === 'text' && (
            <div>
              <label htmlFor="qr-text-input" className="field-label">
                URL or plain text
              </label>
              <textarea
                id="qr-text-input"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="https://example.com"
                className="field-input font-mono text-sm"
              />
            </div>
          )}

          {mode === 'wifi' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="wifi-ssid" className="field-label">
                  Network name (SSID)
                </label>
                <input
                  id="wifi-ssid"
                  type="text"
                  value={wifi.ssid}
                  onChange={(e) => setWifi((w) => ({ ...w, ssid: e.target.value }))}
                  placeholder="Your Wi-Fi network name"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="wifi-encryption" className="field-label">
                  Security
                </label>
                <select
                  id="wifi-encryption"
                  value={wifi.encryption}
                  onChange={(e) =>
                    setWifi((w) => ({
                      ...w,
                      encryption: e.target.value as WifiPayload['encryption'],
                    }))
                  }
                  className="field-input"
                >
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (no password)</option>
                </select>
              </div>

              <div>
                <label htmlFor="wifi-password" className="field-label">
                  Password
                </label>
                <input
                  id="wifi-password"
                  type="text"
                  disabled={wifi.encryption === 'nopass'}
                  value={wifi.password}
                  onChange={(e) => setWifi((w) => ({ ...w, password: e.target.value }))}
                  placeholder="Network password"
                  className="field-input"
                />
              </div>

              <label
                htmlFor="wifi-hidden"
                className="flex min-h-[44px] items-center gap-2.5 text-sm sm:col-span-2"
              >
                <input
                  id="wifi-hidden"
                  type="checkbox"
                  checked={wifi.hidden}
                  onChange={(e) => setWifi((w) => ({ ...w, hidden: e.target.checked }))}
                  className="h-4 w-4"
                />
                <span>Hidden SSID network</span>
              </label>
            </div>
          )}

          {mode === 'whatsapp' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="qr-wa-phone" className="field-label">
                  WhatsApp phone number
                </label>
                <input
                  id="qr-wa-phone"
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="e.g. 081234567890 or 6281234567890"
                  className="field-input font-mono"
                />
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Leading 0 is automatically converted to country code 62.
                </p>
              </div>
              <div>
                <label htmlFor="qr-wa-message" className="field-label">
                  Prefilled message (optional)
                </label>
                <textarea
                  id="qr-wa-message"
                  rows={3}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Type the message that should appear in chat..."
                  className="field-input"
                />
              </div>
            </div>
          )}

          {mode === 'vcard' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="vc-name" className="field-label">
                  Full name
                </label>
                <input
                  id="vc-name"
                  type="text"
                  value={vcard.fullName}
                  onChange={(e) => setVcard((v) => ({ ...v, fullName: e.target.value }))}
                  placeholder="Your Name"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="vc-org" className="field-label">
                  Organization
                </label>
                <input
                  id="vc-org"
                  type="text"
                  value={vcard.organization}
                  onChange={(e) => setVcard((v) => ({ ...v, organization: e.target.value }))}
                  placeholder="Company or studio"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="vc-phone" className="field-label">
                  Phone
                </label>
                <input
                  id="vc-phone"
                  type="tel"
                  value={vcard.phone}
                  onChange={(e) => setVcard((v) => ({ ...v, phone: e.target.value }))}
                  placeholder="+62..."
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="vc-email" className="field-label">
                  Email
                </label>
                <input
                  id="vc-email"
                  type="email"
                  value={vcard.email}
                  onChange={(e) => setVcard((v) => ({ ...v, email: e.target.value }))}
                  placeholder="email@example.com"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="vc-url" className="field-label">
                  Website
                </label>
                <input
                  id="vc-url"
                  type="url"
                  value={vcard.website}
                  onChange={(e) => setVcard((v) => ({ ...v, website: e.target.value }))}
                  placeholder="https://example.com"
                  className="field-input"
                />
              </div>
            </div>
          )}

          <div
            className="grid gap-4 border-t pt-5 sm:grid-cols-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <label htmlFor="qr-fg-color" className="field-label">
                Module color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-11 w-14 rounded-[4px] border p-1"
                  style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-surface)' }}
                />
                <input
                  type="text"
                  aria-label="Module hex color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="field-input font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg-color" className="field-label">
                Background color
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="qr-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-11 w-14 rounded-[4px] border p-1"
                  style={{ borderColor: 'var(--border-control)', backgroundColor: 'var(--bg-surface)' }}
                />
                <input
                  type="text"
                  aria-label="Background hex color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="field-input font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qr-ec-level" className="field-label">
                Error correction
              </label>
              <select
                id="qr-ec-level"
                value={effectiveEc}
                disabled={Boolean(logoBytes)}
                onChange={(e) => setEcLevel(e.target.value as EcLevel)}
                className="field-input"
              >
                <option value="L">Low (7% recovery)</option>
                <option value="M">Medium (15% recovery)</option>
                <option value="Q">Quartile (25% recovery)</option>
                <option value="H">High (30% recovery)</option>
              </select>
              {logoBytes && (
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Locked to High (30%) while center logo is attached.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="qr-png-scale" className="field-label">
                PNG scale ({pngScale}px per module)
              </label>
              <input
                id="qr-png-scale"
                type="range"
                min={6}
                max={24}
                step={2}
                value={pngScale}
                onChange={(e) => setPngScale(Number(e.target.value))}
                className="mt-2 h-6 w-full accent-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="qr-logo-upload" className="field-label">
                Center logo overlay (PNG export, optional)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={logoInputRef}
                  id="qr-logo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="field-input max-w-sm text-sm"
                />
                {logoName && (
                  <button type="button" onClick={clearLogo} className="btn-secondary text-sm">
                    Remove {logoName}
                  </button>
                )}
              </div>
              {logoError && (
                <p role="alert" className="mt-1.5 text-sm" style={{ color: 'var(--danger)' }}>
                  {logoError}
                </p>
              )}
            </div>

            <label
              htmlFor="qr-quiet-zone"
              className="flex min-h-[44px] items-center gap-2.5 text-sm sm:col-span-2"
            >
              <input
                id="qr-quiet-zone"
                type="checkbox"
                checked={quietZone}
                onChange={(e) => setQuietZone(e.target.checked)}
                className="h-4 w-4"
              />
              <span>Include quiet zone border (recommended for reliable camera scanning)</span>
            </label>
          </div>
        </div>

        <div className="workbench-panel space-y-5 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Live preview
            </h2>
            <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
              {effectivePayload ? `${effectivePayload.length} chars` : 'Waiting for input'}
            </span>
          </div>

          <div
            className="flex min-h-[300px] items-center justify-center rounded-[4px] border p-5"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-muted)',
            }}
          >
            {renderError ? (
              <div role="alert" className="max-w-sm text-center">
                <p className="text-sm font-semibold" style={{ color: 'var(--danger)' }}>
                  Could not generate QR code
                </p>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {renderError}
                </p>
              </div>
            ) : !effectivePayload ? (
              <div className="max-w-xs text-center">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  No payload yet
                </p>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Enter a URL, Wi-Fi SSID, WhatsApp number, or contact detail on the left to render
                  your QR code.
                </p>
              </div>
            ) : wasmLoading ? (
              <p role="status" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Rendering QR code in Rust WebAssembly...
              </p>
            ) : pngPreviewUrl ? (
              <img
                src={pngPreviewUrl}
                alt="Generated QR code with center logo"
                width={300}
                height={300}
                className="h-auto w-full max-w-[300px] rounded-[4px] border"
                style={{ borderColor: 'var(--border-subtle)' }}
              />
            ) : (
              <div
                className="w-full max-w-[300px] overflow-hidden rounded-[4px] border [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
                style={{ borderColor: 'var(--border-subtle)' }}
                dangerouslySetInnerHTML={{ __html: svgOutput }}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!effectivePayload || Boolean(renderError)}
              onClick={downloadPng}
              className="btn-primary flex-1"
            >
              <DownloadIcon size={16} />
              Download PNG
            </button>
            <button
              type="button"
              disabled={!svgOutput || Boolean(renderError) || Boolean(logoBytes)}
              onClick={downloadSvg}
              className="btn-secondary flex-1"
              title={logoBytes ? 'SVG export is disabled when raster center logo is attached' : undefined}
            >
              <DownloadIcon size={16} />
              Download SVG
            </button>
            <button
              type="button"
              disabled={!effectivePayload}
              onClick={() => copy(effectivePayload, 'qr-payload')}
              className="btn-secondary w-full sm:w-auto"
            >
              <CopyIcon size={16} />
              {copiedKey === 'qr-payload' ? 'Copied payload' : 'Copy payload'}
            </button>
          </div>

          {copyError && (
            <p role="alert" className="text-xs" style={{ color: 'var(--danger)' }}>
              {copyError}
            </p>
          )}

          {effectivePayload && (
            <div className="space-y-1.5">
              <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                Encoded string
              </p>
              <pre
                className="max-h-28 overflow-auto break-all rounded-[4px] border p-3 font-mono text-xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-primary)',
                }}
              >
                {effectivePayload}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
