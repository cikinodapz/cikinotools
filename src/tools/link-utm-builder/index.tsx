import { useMemo, useState } from 'react';
import { CopyIcon, QrIcon } from '@/components/ui/Icons';
import type { ToolComponentProps } from '@/core/types';
import { useClipboard } from '@/hooks/useClipboard';
import { buildUtmUrl, buildWhatsAppLink, cleanTrackingUrl } from './logic';

type TabMode = 'whatsapp' | 'utm' | 'cleaner';

export default function LinkUtmBuilderTool({ onSendToTool }: ToolComponentProps) {
  const [tab, setTab] = useState<TabMode>('whatsapp');

  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');

  const [utmBase, setUtmBase] = useState('');
  const [utmSource, setUtmSource] = useState('');
  const [utmMedium, setUtmMedium] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('');

  const [dirtyUrl, setDirtyUrl] = useState('');

  const { copiedKey, copyError, copy } = useClipboard();

  const waUrl = useMemo(() => buildWhatsAppLink(waPhone, waMessage), [waPhone, waMessage]);

  const utmOutcome = useMemo(
    () =>
      buildUtmUrl({
        baseUrl: utmBase,
        source: utmSource,
        medium: utmMedium,
        campaign: utmCampaign,
        term: utmTerm,
        content: utmContent,
      }),
    [utmBase, utmSource, utmMedium, utmCampaign, utmTerm, utmContent],
  );

  const cleanOutcome = useMemo(() => cleanTrackingUrl(dirtyUrl), [dirtyUrl]);

  const activeOutput =
    tab === 'whatsapp'
      ? waUrl
      : tab === 'utm'
        ? utmOutcome.url
        : (cleanOutcome.result?.cleanedUrl ?? '');

  const activeError =
    tab === 'utm' ? utmOutcome.error : tab === 'cleaner' ? cleanOutcome.error : undefined;

  return (
    <div className="space-y-6">
      <div className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
          03 · Share & Links · TypeScript
        </p>
        <h1 className="heading-fluid mt-1.5 font-bold" style={{ color: 'var(--text-primary)' }}>
          Link, WA & UTM Builder
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Generate direct WhatsApp chat links, tag campaign URLs with UTM parameters, or strip
          tracking queries before sharing. Pipe any result directly into QR Code Studio.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Link builder modes">
        {(
          [
            { id: 'whatsapp', label: 'WhatsApp wa.me' },
            { id: 'utm', label: 'UTM campaign builder' },
            { id: 'cleaner', label: 'URL tracking cleaner' },
          ] as const
        ).map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.id)}
              className="min-h-[44px] rounded-[4px] border px-4 text-sm font-medium nav-item-transition"
              style={{
                backgroundColor: selected ? 'var(--text-primary)' : 'var(--bg-surface)',
                color: selected ? 'var(--bg-surface)' : 'var(--text-primary)',
                borderColor: selected ? 'var(--text-primary)' : 'var(--border-control)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="workbench-panel space-y-4 p-5 sm:p-6">
          {tab === 'whatsapp' && (
            <>
              <div>
                <label htmlFor="wa-phone-input" className="field-label">
                  Phone number
                </label>
                <input
                  id="wa-phone-input"
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="081234567890 or +6281234567890"
                  className="field-input font-mono"
                />
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Spaces, dashes, and leading 0 are normalized automatically.
                </p>
              </div>
              <div>
                <label htmlFor="wa-msg-input" className="field-label">
                  Prefilled message
                </label>
                <textarea
                  id="wa-msg-input"
                  rows={4}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Write the message visitors will see when opening chat..."
                  className="field-input"
                />
              </div>
            </>
          )}

          {tab === 'utm' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="utm-base-url" className="field-label">
                  Destination URL
                </label>
                <input
                  id="utm-base-url"
                  type="url"
                  value={utmBase}
                  onChange={(e) => setUtmBase(e.target.value)}
                  placeholder="https://example.com/landing"
                  className="field-input font-mono"
                />
              </div>
              <div>
                <label htmlFor="utm-source" className="field-label">
                  utm_source
                </label>
                <input
                  id="utm-source"
                  type="text"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  placeholder="newsletter, github, instagram"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="utm-medium" className="field-label">
                  utm_medium
                </label>
                <input
                  id="utm-medium"
                  type="text"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  placeholder="social, email, cpc"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="utm-campaign" className="field-label">
                  utm_campaign
                </label>
                <input
                  id="utm-campaign"
                  type="text"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  placeholder="launch_2026"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="utm-term" className="field-label">
                  utm_term (optional)
                </label>
                <input
                  id="utm-term"
                  type="text"
                  value={utmTerm}
                  onChange={(e) => setUtmTerm(e.target.value)}
                  placeholder="keyword"
                  className="field-input"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="utm-content" className="field-label">
                  utm_content (optional)
                </label>
                <input
                  id="utm-content"
                  type="text"
                  value={utmContent}
                  onChange={(e) => setUtmContent(e.target.value)}
                  placeholder="banner_top"
                  className="field-input"
                />
              </div>
            </div>
          )}

          {tab === 'cleaner' && (
            <div className="space-y-3">
              <div>
                <label htmlFor="dirty-url-input" className="field-label">
                  URL with tracking parameters
                </label>
                <textarea
                  id="dirty-url-input"
                  rows={4}
                  value={dirtyUrl}
                  onChange={(e) => setDirtyUrl(e.target.value)}
                  placeholder="https://example.com/post?id=42&utm_source=x&fbclid=12345&igsh=abc"
                  className="field-input font-mono text-sm"
                />
              </div>
              {cleanOutcome.result && (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {cleanOutcome.result.removedParams.length > 0
                    ? `Removed ${cleanOutcome.result.removedParams.length} parameter(s): ${cleanOutcome.result.removedParams.join(', ')}`
                    : 'No known tracking parameters found in this URL.'}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="workbench-panel space-y-4 p-5 sm:p-6">
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Generated link
          </h2>

          {activeError ? (
            <div
              role="alert"
              className="rounded-[4px] border p-4 text-sm"
              style={{
                borderColor: 'var(--danger)',
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
              }}
            >
              {activeError}
            </div>
          ) : !activeOutput ? (
            <div
              className="rounded-[4px] border p-6 text-center text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-secondary)',
              }}
            >
              Fill in the fields on the left to generate a ready-to-share link.
            </div>
          ) : (
            <pre
              className="max-h-48 overflow-auto break-all rounded-[4px] border p-4 font-mono text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-muted)',
                color: 'var(--text-primary)',
              }}
            >
              {activeOutput}
            </pre>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!activeOutput}
              onClick={() => copy(activeOutput, 'link-output')}
              className="btn-primary flex-1"
            >
              <CopyIcon size={16} />
              {copiedKey === 'link-output' ? 'Copied link' : 'Copy link'}
            </button>
            <button
              type="button"
              disabled={!activeOutput}
              onClick={() =>
                onSendToTool({
                  targetToolId: 'qr-studio',
                  text: activeOutput,
                  sourceLabel: 'Link, WA & UTM Builder',
                })
              }
              className="btn-secondary flex-1"
            >
              <QrIcon size={16} />
              Turn into QR
            </button>
          </div>

          {copyError && (
            <p role="alert" className="text-xs" style={{ color: 'var(--danger)' }}>
              {copyError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
