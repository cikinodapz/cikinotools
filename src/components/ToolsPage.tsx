import { useMemo, useState } from 'react';
import { TOOL_CATEGORIES, TOOLS } from '@/core/registry';
import type { ToolCategory } from '@/core/types';
import { CloseIcon, PinIcon, SearchIcon, ToolIcon } from './ui/Icons';

interface ToolsPageProps {
  favorites: string[];
  recent: string[];
  onSelectTool: (toolId: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

const TOOL_HIGHLIGHTS: Record<string, string[]> = {
  'qr-studio': ['URL & plain text', 'Wi-Fi credentials', 'WhatsApp wa.me', 'vCard contact'],
  'image-optimizer': ['JPEG quality control', 'Adaptive PNG', 'Lossless WebP', 'EXIF & GPS strip'],
  'link-utm-builder': ['wa.me normalizer', 'UTM tag builder', 'Tracking query cleaner'],
  'json-formatter': ['Syntax error line hints', 'Pretty print & minify', 'JSON <-> CSV converter'],
  'hash-password': ['SHA-256, SHA-512, BLAKE3', 'UUID v4 & v7 generator', 'CSPRNG + entropy bits'],
};

const TOOL_ICON_TINTS: Record<string, { bg: string; border: string }> = {
  'qr-studio': { bg: 'rgba(242, 184, 102, 0.14)', border: 'rgba(242, 184, 102, 0.36)' },
  'image-optimizer': { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.36)' },
  'link-utm-builder': { bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.36)' },
  'json-formatter': { bg: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.36)' },
  'hash-password': { bg: 'rgba(167, 139, 250, 0.14)', border: 'rgba(167, 139, 250, 0.36)' },
};

export function ToolsPage({
  favorites,
  recent,
  onSelectTool,
  onToggleFavorite,
}: ToolsPageProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [onlyPinned, setOnlyPinned] = useState(false);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (onlyPinned && !favorites.includes(tool.id)) return false;
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory, onlyPinned, favorites]);

  const pinnedTools = useMemo(
    () =>
      favorites
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [favorites],
  );

  const recentTools = useMemo(
    () =>
      recent
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recent],
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    onlyPinned;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setOnlyPinned(false);
  };

  const flagshipTool = filteredTools.find((t) => t.id === 'qr-studio');
  const supportingTools = filteredTools.filter((t) => t.id !== 'qr-studio');

  return (
    <div className="space-y-8 pb-8 sm:space-y-10">
      <section className="flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-end lg:justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="min-w-0 space-y-2">
          <h1 className="heading-fluid font-bold" style={{ color: 'var(--text-primary)' }}>
            Tools directory,{' '}
            <em className="font-serif-accent" style={{ color: 'var(--accent)' }}>
              {TOOLS.length} local utilities
            </em>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            Every tool runs directly in your browser with zero uploads. Pick a tool to launch its
            workspace, or pin the ones you open most often.
          </p>
        </div>

        <div className="w-full shrink-0 lg:w-80">
          <label htmlFor="tools-page-search" className="field-label">
            Search tools
          </label>
          <div className="relative flex items-center">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3.5"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              id="tools-page-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="qr, webp, utm, sha256, csv..."
              className="field-input"
              style={{
                paddingLeft: '2.5rem',
                paddingRight: query ? '2.75rem' : undefined,
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-1 inline-flex h-10 w-10 items-center justify-center rounded-lg nav-item-transition"
                style={{ color: 'var(--text-secondary)' }}
              >
                <CloseIcon size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Filter tools" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {(['All', ...TOOL_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className="tab-pill nav-item-transition"
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {pinnedTools.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyPinned((prev) => !prev)}
                aria-pressed={onlyPinned}
                className="tab-pill nav-item-transition"
              >
                <PinIcon size={14} filled={onlyPinned} />
                <span>Pinned ({pinnedTools.length})</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-mono">
            Showing {filteredTools.length} of {TOOLS.length} tools
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold underline underline-offset-4 hover:opacity-80"
              style={{ color: 'var(--text-primary)' }}
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {(pinnedTools.length > 0 || recentTools.length > 0) && !hasActiveFilters && (
        <section
          aria-label="Quick access"
          className="grid gap-4 md:grid-cols-2"
        >
          {pinnedTools.length > 0 && (
            <div className="workbench-panel min-w-0 space-y-3 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  Pinned tools
                </h2>
                <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {pinnedTools.length} saved
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {pinnedTools.map((tool) => (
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
            </div>
          )}

          {recentTools.length > 0 && (
            <div className={`workbench-panel min-w-0 space-y-3 p-4 sm:p-5 ${pinnedTools.length === 0 ? 'md:col-span-2' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                  Recently opened
                </h2>
                <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Local history
                </span>
              </div>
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
            </div>
          )}
        </section>
      )}

      {filteredTools.length === 0 ? (
        <section
          aria-live="polite"
          className="workbench-panel space-y-3 p-6 text-center sm:p-10"
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            No matching tools found
          </h2>
          <p className="mx-auto max-w-md text-sm" style={{ color: 'var(--text-secondary)' }}>
            {onlyPinned && favorites.length === 0
              ? 'You have not pinned any tools yet. Uncheck the pinned filter or pin a tool card first.'
              : 'Nothing in the catalog matches your current search query or category filter.'}
          </p>
          <div className="pt-1">
            <button type="button" onClick={resetFilters} className="btn-primary text-sm">
              Reset search and filters
            </button>
          </div>
        </section>
      ) : (
        <section aria-label="Available tools" className="space-y-4">
          {flagshipTool && (() => {
            const pinned = favorites.includes(flagshipTool.id);
            const highlights = TOOL_HIGHLIGHTS[flagshipTool.id] ?? [];
            const iconTint = TOOL_ICON_TINTS[flagshipTool.id];
            return (
              <article className="workbench-panel tool-card-interactive grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
                <div className="min-w-0 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: iconTint?.border ?? 'var(--accent-border)',
                          backgroundColor: iconTint?.bg ?? 'var(--accent-tint)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <ToolIcon name={flagshipTool.iconName} size={20} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                          {flagshipTool.name}
                        </h2>
                        <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {flagshipTool.category}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(flagshipTool.id)}
                      aria-label={pinned ? `Unpin ${flagshipTool.name}` : `Pin ${flagshipTool.name}`}
                      aria-pressed={pinned}
                      className="btn-secondary text-xs"
                      style={{
                        padding: '0 0.9rem',
                        color: pinned ? 'var(--accent)' : 'var(--text-primary)',
                      }}
                    >
                      <PinIcon size={15} filled={pinned} />
                      <span>{pinned ? 'Pinned' : 'Pin'}</span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                    {flagshipTool.summary}
                  </p>

                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => onSelectTool(flagshipTool.id)}
                      className="btn-primary w-full text-sm sm:w-auto"
                    >
                      Open QR Studio
                    </button>
                  </div>
                </div>

                <div className="glass-inset-box min-w-0 space-y-2.5 p-4">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    Included presets
                  </p>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-lg border px-3 py-2 font-mono text-xs"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })()}

          {supportingTools.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {supportingTools.map((tool) => {
                const pinned = favorites.includes(tool.id);
                const highlights = TOOL_HIGHLIGHTS[tool.id] ?? [];
                const iconTint = TOOL_ICON_TINTS[tool.id];
                return (
                  <article
                    key={tool.id}
                    className="workbench-panel tool-card-interactive flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-6"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                            style={{
                              borderColor: iconTint?.border ?? 'var(--glass-border)',
                              backgroundColor: iconTint?.bg ?? 'var(--glass-pill)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <ToolIcon name={tool.iconName} size={18} />
                          </span>
                          <div className="min-w-0">
                            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                              {tool.name}
                            </h2>
                            <p className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {tool.category}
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

                      {highlights.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5 pt-1">
                          {highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-md border px-2 py-0.5 font-mono text-xs"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                      <button
                        type="button"
                        onClick={() => onSelectTool(tool.id)}
                        className="btn-primary w-full text-sm sm:w-auto"
                      >
                        Open {tool.shortName}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
