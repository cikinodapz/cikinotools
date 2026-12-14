import { useEffect, useMemo, useState } from 'react';
import { TOOL_CATEGORIES, TOOLS } from '@/core/registry';
import type { ToolCategory, ToolTransferPayload } from '@/core/types';
import { useClipboard } from '@/hooks/useClipboard';
import { parseAndFormatJson } from '@/tools/json-formatter/logic';
import { buildWhatsAppLink } from '@/tools/link-utm-builder/logic';
import { loadWasm, type HashDigestResult } from '@/wasm/loader';
import { CopyIcon, DownloadIcon, GitHubIcon, PinIcon, SearchIcon, ToolIcon } from './ui/Icons';

interface WorkbenchHomeProps {
  favorites: string[];
  recent: string[];
  onSelectTool: (toolId: string) => void;
  onToggleFavorite: (toolId: string) => void;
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
  favorites,
  recent,
  onSelectTool,
  onToggleFavorite,
  onSendToTool,
}: WorkbenchHomeProps) {
  const [featuredId, setFeaturedId] = useState<string>('qr-studio');
  const [specimenQrInput, setSpecimenQrInput] = useState('https://github.com/cikinodapz/cikinotools');
  const [specimenQrSvg, setSpecimenQrSvg] = useState('');
  const [specimenWaPhone, setSpecimenWaPhone] = useState('081234567890');
  const [specimenJson, setSpecimenJson] = useState('{"tool":"CikinoTools","wasm":true,"uploads":0}');
  const [specimenHashText, setSpecimenHashText] = useState('cikinotools-local-first');
  const [specimenHash, setSpecimenHash] = useState<HashDigestResult | null>(null);

  const [filterQuery, setFilterQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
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
        setSpecimenQrSvg(wasm.generate_qr_svg(text, 'M', '#111418', '#FFFFFF', true, 220));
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

  const filteredTools = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [filterQuery, selectedCategory]);

  const recentTools = useMemo(
    () =>
      recent
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recent],
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-12 pb-8 sm:space-y-16 lg:space-y-20">
      <section className="mx-auto max-w-4xl pt-2 text-center sm:pt-6 lg:pt-8">
        <h1 className="hero-display font-bold" style={{ color: 'var(--text-primary)' }}>
          Everyday utilities with{' '}
          <em className="font-serif-accent" style={{ color: 'var(--accent)' }}>
            zero uploads, built to run locally.
          </em>
        </h1>

        <p
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          An open-source productivity workbench powered by Rust WebAssembly and TypeScript.
          Generate QR codes, compress images, clean links, and verify checksums with zero login.
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectTool('qr-studio')}
            className="btn-primary w-full sm:w-auto"
          >
            Launch QR Studio
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('tools-directory')}
            className="btn-secondary w-full sm:w-auto"
          >
            Browse All Tools
          </button>
          <a
            href="https://github.com/cikinodapz/cikinotools"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary w-full sm:w-auto"
          >
            <GitHubIcon size={16} />
            <span>GitHub Repo</span>
          </a>
        </div>

        <div className="mt-10 space-y-3">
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
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-medium nav-item-transition"
                  style={{
                    backgroundColor: active ? 'var(--cta-solid-bg)' : 'var(--glass-pill)',
                    color: active ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--cta-solid-bg)' : 'var(--glass-border)',
                    backdropFilter: active ? undefined : 'blur(12px)',
                  }}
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
                    {featuredTool.engine.toUpperCase()}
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
                    Uses a dedicated Web Worker + Rust Wasm encoder (`image` crate) to resize,
                    strip EXIF metadata, and output JPEG, PNG, or lossless WebP without uploading.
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
                  ZERO UPLOAD · {featuredTool.engine.toUpperCase()}
                </span>
              </div>

              {featuredId === 'qr-studio' && (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
                  {specimenQrSvg ? (
                    <div
                      className="w-40 overflow-hidden rounded-xl border p-2 sm:w-44 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
                      style={{
                        borderColor: 'var(--glass-border)',
                        backgroundColor: '#FFFFFF',
                      }}
                      dangerouslySetInnerHTML={{ __html: specimenQrSvg }}
                    />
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
                      <CopyIcon size={14} />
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
                <pre className="flex-1 overflow-auto font-mono text-xs leading-relaxed">
{`// crates/cikinotools-core/src/image_ops.rs
format:  "jpeg" | "png" | "webp"
worker:  "src/workers/image.worker.ts"
privacy: "EXIF + GPS stripped on re-encode"
network: "0 bytes uploaded"`}
                </pre>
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

      <section id="tools-directory" aria-labelledby="directory-heading" className="mx-auto max-w-5xl space-y-6 scroll-mt-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="directory-heading"
              className="heading-fluid font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              All tools on the workbench
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {TOOLS.length} tools cached offline. Press Ctrl+K anytime to jump directly to any tool.
            </p>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="directory-filter" className="sr-only">
              Filter tools
            </label>
            <div className="relative flex items-center">
              <SearchIcon
                size={16}
                className="pointer-events-none absolute left-3.5"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                id="directory-filter"
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter tools..."
                className="field-input"
                style={{ paddingLeft: '2.5rem', borderRadius: '9999px' }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {(['All', ...TOOL_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className="min-h-[44px] rounded-full border px-4 text-sm font-medium nav-item-transition"
                style={{
                  backgroundColor: active ? 'var(--cta-solid-bg)' : 'var(--glass-pill)',
                  color: active ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--cta-solid-bg)' : 'var(--glass-border)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredTools.length === 0 ? (
          <div className="workbench-panel p-8 text-center">
            <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              No tools match your current filter.
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Clear the search query or switch back to All categories to view all 5 tools.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterQuery('');
                setSelectedCategory('All');
              }}
              className="btn-secondary mt-4"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredTools.map((tool) => {
              const pinned = favorites.includes(tool.id);
              const isFlagship = tool.id === 'qr-studio';
              return (
                <div
                  key={tool.id}
                  className={`workbench-panel flex flex-col justify-between gap-5 p-5 sm:p-6 ${
                    isFlagship ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                          style={{
                            borderColor: 'var(--glass-border)',
                            backgroundColor: 'var(--glass-pill)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <ToolIcon name={tool.iconName} size={18} />
                        </span>
                        <div className="min-w-0">
                          <h3
                            className="font-display text-lg font-bold"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {tool.name}
                          </h3>
                          <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {tool.category} · {tool.engine}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(tool.id)}
                        aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                        aria-pressed={pinned}
                        className="btn-secondary text-xs"
                        style={{
                          minHeight: '44px',
                          padding: '0 0.9rem',
                          color: pinned ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        <PinIcon size={15} filled={pinned} />
                        <span>{pinned ? 'Pinned' : 'Pin'}</span>
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {tool.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {tool.keywords.slice(0, 4).map((kw) => (
                        <span
                          key={kw}
                          className="rounded-md border px-2 py-0.5 font-mono text-xs"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectTool(tool.id)}
                      className="btn-primary w-full text-sm sm:w-auto"
                    >
                      Open tool
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section id="architecture" aria-labelledby="arch-heading" className="mx-auto max-w-5xl scroll-mt-24">
        <div className="workbench-panel grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:p-8">
          <div className="min-w-0 space-y-4">
            <h2
              id="arch-heading"
              className="heading-fluid font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Hybrid{' '}
              <em className="font-serif-accent" style={{ color: 'var(--accent)' }}>
                Rust + TypeScript
              </em>{' '}
              architecture
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              The React interface loads immediately without blocking on WebAssembly. When you open
              QR Code Studio, Image Optimizer, or Hash & Password, CikinoTools lazily initializes
              the compiled Rust `.wasm` engine and offloads image re-encoding to a background Web
              Worker.
            </p>
            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
              <a
                href="https://github.com/cikinodapz/cikinotools"
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full text-sm sm:w-auto"
              >
                <GitHubIcon size={16} />
                <span>Explore Source on GitHub</span>
              </a>
              <button
                type="button"
                onClick={() => onSelectTool('image-optimizer')}
                className="btn-secondary w-full text-sm sm:w-auto"
              >
                <DownloadIcon size={16} />
                <span>Try Offline PWA Tools</span>
              </button>
            </div>
          </div>

          <div className="glass-inset-box flex min-w-0 flex-col justify-between space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold">SELF-HOST OR CONTRIBUTE</span>
              <button
                type="button"
                onClick={() =>
                  copy('docker build -t cikinotools . && docker run -d -p 8080:80 cikinotools', 'docker-cmd')
                }
                className="btn-secondary text-xs"
                style={{ minHeight: '40px', padding: '0 0.85rem' }}
              >
                <CopyIcon size={14} />
                <span>{copiedKey === 'docker-cmd' ? 'Copied' : 'Copy command'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
{`# Run locally with pnpm + Rust
pnpm install && pnpm build:wasm && pnpm dev

# Or self-host static Nginx container
docker build -t cikinotools .
docker run -d -p 8080:80 cikinotools`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
