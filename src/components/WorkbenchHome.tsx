import { useEffect, useMemo, useState } from 'react';
import { TOOLS } from '@/core/registry';
import type { ToolTransferPayload } from '@/core/types';
import { useClipboard } from '@/hooks/useClipboard';
import { parseAndFormatJson } from '@/tools/json-formatter/logic';
import { buildWhatsAppLink } from '@/tools/link-utm-builder/logic';
import { loadWasm, type HashDigestResult } from '@/wasm/loader';
import { CheckIcon, CopyIcon, DownloadIcon, ToolIcon } from './ui/Icons';

interface WorkbenchHomeProps {
  recent: string[];
  onSelectTool: (toolId: string) => void;
  onOpenTools: () => void;
  onSendToTool: (payload: ToolTransferPayload) => void;
}

const DOT_COLORS: Record<string, string> = {
  'qr-studio': '#F2B866',
  'image-optimizer': '#60A5FA',
  'link-utm-builder': '#4ADE80',
  'json-formatter': '#F472B6',
  'hash-password': '#A78BFA',
};

export function WorkbenchHome({
  recent,
  onSelectTool,
  onOpenTools,
  onSendToTool,
}: WorkbenchHomeProps) {
  const [featuredId, setFeaturedId] = useState<string>('qr-studio');
  const [specimenQrInput, setSpecimenQrInput] = useState('https://github.com/cikinodapz/cikinotools');
  const [specimenQrSvg, setSpecimenQrSvg] = useState('');
  const [specimenWaPhone, setSpecimenWaPhone] = useState('081234567890');
  const [specimenJson, setSpecimenJson] = useState('{"tool":"CikinoTools","wasm":true,"uploads":0}');
  const [specimenHashText, setSpecimenHashText] = useState('cikinotools-local-first');
  const [specimenHash, setSpecimenHash] = useState<HashDigestResult | null>(null);

  const { copiedKey, copy } = useClipboard();

  const featuredTool = TOOLS.find((t) => t.id === featuredId) ?? TOOLS[0];

  useEffect(() => {
    if (featuredId !== 'qr-studio') return;
    const text = specimenQrInput.trim();
    if (!text) {
      setSpecimenQrSvg('');
      return;
    }
    let cancelled = false;
    loadWasm()
      .then((wasm) => {
        if (cancelled) return;
        setSpecimenQrSvg(wasm.generate_qr_svg(text, 'M', '#0F1A26', '#E2E8F0', true, 220));
      })
      .catch(() => {
        if (!cancelled) setSpecimenQrSvg('');
      });
    return () => {
      cancelled = true;
    };
  }, [featuredId, specimenQrInput]);

  useEffect(() => {
    if (featuredId !== 'hash-password') return;
    if (!specimenHashText) {
      setSpecimenHash(null);
      return;
    }
    let cancelled = false;
    loadWasm()
      .then((wasm) => {
        if (cancelled) return;
        setSpecimenHash(wasm.hash_bytes_wasm(new TextEncoder().encode(specimenHashText)));
      })
      .catch(() => {
        if (!cancelled) setSpecimenHash(null);
      });
    return () => {
      cancelled = true;
    };
  }, [featuredId, specimenHashText]);

  const specimenWaUrl = useMemo(
    () => buildWhatsAppLink(specimenWaPhone, 'Halo, cek CikinoTools'),
    [specimenWaPhone],
  );
  const specimenJsonRes = useMemo(() => parseAndFormatJson(specimenJson, 2), [specimenJson]);

  const recentTools = useMemo(
    () =>
      recent
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recent],
  );

  const downloadSpecimenQrSvg = () => {
    if (!specimenQrSvg) return;
    const blob = new Blob([specimenQrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cikinotools-qr-preview.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10 pb-8 sm:space-y-12 lg:space-y-14">
      <section className="mx-auto max-w-4xl pt-1 text-center sm:pt-3">
        <h1 className="hero-display font-bold" style={{ color: 'var(--text-primary)' }}>
          Everyday utilities with{' '}
          <em className="font-serif-accent" style={{ color: 'var(--accent)' }}>
            zero uploads, built to run locally.
          </em>
        </h1>

        <p
          className="mx-auto mt-4 max-w-2xl text-base leading-relaxed sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          Generate QR codes, compress images, clean links, format JSON/CSV, and verify checksums
          directly in your browser with zero uploads and zero login.
        </p>

        <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTool('qr-studio')}
            className="btn-primary w-full sm:w-auto"
          >
            Launch QR Studio
          </button>
          <button
            type="button"
            onClick={onOpenTools}
            className="btn-secondary w-full sm:w-auto"
          >
            Browse All Tools
          </button>
        </div>

        <div className="mt-7 space-y-2.5">
          <p
            className="font-mono text-xs tracking-wider uppercase"
            style={{ color: 'var(--text-secondary)' }}
          >
            Featured Workbench
          </p>
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Preview featured tools"
          >
            {TOOLS.map((tool) => {
              const active = featuredId === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFeaturedId(tool.id)}
                  className="tab-pill nav-item-transition"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: DOT_COLORS[tool.id] ?? 'var(--accent)' }}
                  />
                  <span>{tool.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Interactive live specimen" className="mx-auto max-w-5xl">
        <div className="workbench-panel overflow-hidden">
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span
              className="font-mono text-xs tracking-wide uppercase"
              style={{ color: 'var(--text-secondary)' }}
            >
              Interactive Specimen · {featuredTool.id}
            </span>
            <button
              type="button"
              onClick={() => onSelectTool(featuredTool.id)}
              className="text-xs font-semibold underline underline-offset-4 hover:opacity-80"
              style={{ color: 'var(--text-primary)' }}
            >
              Open Full Tool
            </button>
          </div>

          <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-2 lg:items-stretch lg:p-7">
            <div className="flex min-w-0 flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    className="font-display text-xl font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {featuredTool.name}
                  </h2>
                  <span
                    className="rounded-md border px-2.5 py-1 font-mono text-xs"
                    style={{
                      borderColor: 'var(--glass-border)',
                      backgroundColor: 'var(--glass-pill)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {featuredTool.category}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {featuredTool.summary}
                </p>
              </div>

              {featuredId === 'qr-studio' && (
                <div className="space-y-3">
                  <label htmlFor="specimen-qr-input" className="field-label">
                    Try live QR generation
                  </label>
                  <input
                    id="specimen-qr-input"
                    type="text"
                    value={specimenQrInput}
                    onChange={(e) => setSpecimenQrInput(e.target.value)}
                    placeholder="Type any URL or text..."
                    className="field-input font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onSendToTool({
                          targetToolId: 'qr-studio',
                          text: specimenQrInput,
                          sourceLabel: 'Landing Specimen',
                        })
                      }
                      className="btn-primary text-sm"
                    >
                      Customize & Export PNG/SVG
                    </button>
                  </div>
                </div>
              )}

              {featuredId === 'link-utm-builder' && (
                <div className="space-y-3">
                  <label htmlFor="specimen-wa-input" className="field-label">
                    Try WhatsApp link normalizer
                  </label>
                  <input
                    id="specimen-wa-input"
                    type="tel"
                    value={specimenWaPhone}
                    onChange={(e) => setSpecimenWaPhone(e.target.value)}
                    placeholder="081234567890"
                    className="field-input font-mono text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectTool('link-utm-builder')}
                      className="btn-primary text-sm"
                    >
                      Open Link, WA & UTM Builder
                    </button>
                  </div>
                </div>
              )}

              {featuredId === 'json-formatter' && (
                <div className="space-y-3">
                  <label htmlFor="specimen-json-input" className="field-label">
                    Try live JSON validation
                  </label>
                  <textarea
                    id="specimen-json-input"
                    rows={3}
                    value={specimenJson}
                    onChange={(e) => setSpecimenJson(e.target.value)}
                    className="field-input font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onSelectTool('json-formatter')}
                    className="btn-primary text-sm"
                  >
                    Open Full JSON & CSV Formatter
                  </button>
                </div>
              )}

              {featuredId === 'hash-password' && (
                <div className="space-y-3">
                  <label htmlFor="specimen-hash-input" className="field-label">
                    Try live SHA-256 & BLAKE3 hashing
                  </label>
                  <input
                    id="specimen-hash-input"
                    type="text"
                    value={specimenHashText}
                    onChange={(e) => setSpecimenHashText(e.target.value)}
                    className="field-input font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => onSelectTool('hash-password')}
                    className="btn-primary text-sm"
                  >
                    Open File Checksum & Password
                  </button>
                </div>
              )}

              {featuredId === 'image-optimizer' && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Resize dimensions, remove EXIF camera metadata, and export JPEG, PNG, or
                    lossless WebP directly on your device without uploading files.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectTool('image-optimizer')}
                    className="btn-primary text-sm"
                  >
                    Open Image Optimizer
                  </button>
                </div>
              )}
            </div>

            <div className="glass-inset-box flex min-w-0 flex-col justify-between p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  LOCAL OUTPUT
                </span>
                <span
                  className="rounded-full border px-2.5 py-0.5 font-mono text-xs"
                  style={{
                    borderColor: 'var(--glass-border)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  ZERO UPLOAD · LOCAL
                </span>
              </div>

              {featuredId === 'qr-studio' && (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
                  {specimenQrSvg ? (
                    <>
                      <div
                        className="w-36 overflow-hidden rounded-xl border p-1.5 sm:w-40 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
                        style={{
                          borderColor: 'var(--glass-border)',
                          backgroundColor: '#E2E8F0',
                        }}
                        dangerouslySetInnerHTML={{ __html: specimenQrSvg }}
                      />
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={downloadSpecimenQrSvg}
                          className="btn-secondary text-xs"
                          style={{ minHeight: '44px', padding: '0 0.85rem' }}
                        >
                          <DownloadIcon size={14} />
                          <span>Download SVG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copy(specimenQrSvg, 'spec-qr-svg')}
                          className="btn-secondary text-xs"
                          style={{ minHeight: '44px', padding: '0 0.85rem' }}
                        >
                          {copiedKey === 'spec-qr-svg' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                          <span>{copiedKey === 'spec-qr-svg' ? 'Copied SVG' : 'Copy SVG'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Type text on the left to render a live QR code.
                    </p>
                  )}
                </div>
              )}

              {featuredId === 'link-utm-builder' && (
                <div className="flex flex-1 flex-col justify-center space-y-3">
                  <pre className="overflow-x-auto break-all whitespace-pre-wrap font-mono text-xs leading-relaxed">
                    {specimenWaUrl || 'Enter a phone number on the left...'}
                  </pre>
                  {specimenWaUrl && (
                    <button
                      type="button"
                      onClick={() => copy(specimenWaUrl, 'spec-wa')}
                      className="btn-secondary self-start text-xs"
                    >
                      {copiedKey === 'spec-wa' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                      <span>{copiedKey === 'spec-wa' ? 'Copied' : 'Copy link'}</span>
                    </button>
                  )}
                </div>
              )}

              {featuredId === 'json-formatter' && (
                <pre className="max-h-52 flex-1 overflow-auto font-mono text-xs leading-relaxed">
                  {specimenJsonRes.valid
                    ? specimenJsonRes.formatted
                    : specimenJsonRes.error || 'Enter JSON on the left...'}
                </pre>
              )}

              {featuredId === 'hash-password' && (
                <div className="flex flex-1 flex-col justify-center space-y-2.5 font-mono text-xs">
                  {specimenHash ? (
                    <>
                      <div>
                        <span style={{ color: 'var(--text-secondary)' }}>SHA-256: </span>
                        <span className="break-all">{specimenHash.sha256}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-secondary)' }}>BLAKE3: </span>
                        <span className="break-all">{specimenHash.blake3}</span>
                      </div>
                    </>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Enter text to compute digests locally...
                    </span>
                  )}
                </div>
              )}

              {featuredId === 'image-optimizer' && (
                <div className="flex flex-1 flex-col justify-center space-y-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <p>Output formats: JPEG (adjustable quality), PNG, lossless WebP</p>
                  <p>Privacy: EXIF camera &amp; GPS metadata stripped on re-encode</p>
                  <p>Network: 0 bytes uploaded to any server</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {recentTools.length > 0 && (
        <section aria-labelledby="recent-heading" className="mx-auto max-w-5xl space-y-3">
          <h2
            id="recent-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-secondary)' }}
          >
            Recently used
          </h2>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className="btn-secondary text-sm"
              >
                <ToolIcon name={tool.iconName} size={15} />
                <span>{tool.shortName}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
