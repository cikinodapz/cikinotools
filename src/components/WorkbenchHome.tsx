import { useMemo, useState } from 'react';
import { TOOL_CATEGORIES, TOOLS } from '@/core/registry';
import type { ToolCategory, ToolTransferPayload } from '@/core/types';
import { PinIcon, SearchIcon, ToolIcon } from './ui/Icons';

interface WorkbenchHomeProps {
  favorites: string[];
  recent: string[];
  onSelectTool: (toolId: string) => void;
  onToggleFavorite: (toolId: string) => void;
  onSendToTool: (payload: ToolTransferPayload) => void;
}

export function WorkbenchHome({
  favorites,
  recent,
  onSelectTool,
  onToggleFavorite,
  onSendToTool,
}: WorkbenchHomeProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [quickUrl, setQuickUrl] = useState('');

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

  const handleQuickQrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickUrl.trim();
    if (!trimmed) {
      onSelectTool('qr-studio');
      return;
    }
    onSendToTool({
      targetToolId: 'qr-studio',
      text: trimmed,
      sourceLabel: 'Quick QR shortcut',
    });
  };

  return (
    <div className="space-y-10">
      <section className="grid gap-6 border-b pb-8 lg:grid-cols-[1.2fr_1fr] lg:items-end" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-3">
          <h1 className="heading-fluid font-bold" style={{ color: 'var(--text-primary)' }}>
            Local tools that stay on your machine
          </h1>
          <p className="max-w-xl text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Generate QR codes, compress images, clean tracking links, format JSON, and verify file
            checksums inside your browser. Heavy operations run in Rust WebAssembly with zero uploads.
          </p>
        </div>

        <form
          onSubmit={handleQuickQrSubmit}
          className="workbench-panel p-4 sm:p-5"
          aria-label="Quick link to QR code"
        >
          <label htmlFor="quick-qr-input" className="field-label">
            Instant link to QR code
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              id="quick-qr-input"
              type="text"
              value={quickUrl}
              onChange={(e) => setQuickUrl(e.target.value)}
              placeholder="Paste a URL or text to open in QR Studio..."
              className="field-input min-w-0 flex-1"
            />
            <button type="submit" className="btn-primary shrink-0">
              Create QR
            </button>
          </div>
          <p className="mt-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Exports crisp SVG and PNG locally via Rust WebAssembly.
          </p>
        </form>
      </section>

      {recentTools.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-3">
          <h2
            id="recent-heading"
            className="font-mono text-xs font-semibold"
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
                {tool.shortName}
              </button>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="directory-heading" className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="directory-heading"
              className="text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Tool directory
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {TOOLS.length} tools ready offline. Press Ctrl+K from anywhere to switch tools.
            </p>
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="directory-filter" className="sr-only">
              Filter tools
            </label>
            <div className="relative flex items-center">
              <SearchIcon
                size={16}
                className="pointer-events-none absolute left-3"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                id="directory-filter"
                type="search"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter tools..."
                className="field-input"
                style={{ paddingLeft: '2.25rem' }}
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
                className="min-h-[44px] rounded-[4px] border px-3.5 text-sm font-medium nav-item-transition"
                style={{
                  backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                  borderColor: active ? 'var(--text-primary)' : 'var(--border-control)',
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
          <div
            className="workbench-panel divide-y overflow-hidden"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {filteredTools.map((tool) => {
              const indexNumber = String(TOOLS.findIndex((t) => t.id === tool.id) + 1).padStart(
                2,
                '0',
              );
              const pinned = favorites.includes(tool.id);
              return (
                <div
                  key={tool.id}
                  className="grid gap-4 p-4 sm:p-5 md:grid-cols-[auto_1fr_auto] md:items-center"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {indexNumber}
                    </span>
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-[4px] border"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-muted)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ToolIcon name={tool.iconName} size={18} />
                    </span>
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                        {tool.name}
                      </h3>
                      <span
                        className="rounded-[4px] border px-2 py-0.5 font-mono text-xs"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: 'var(--bg-muted)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {tool.engine}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {tool.category}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {tool.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(tool.id)}
                      aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                      aria-pressed={pinned}
                      className="btn-secondary"
                      style={{
                        padding: '0 0.75rem',
                        color: pinned ? 'var(--accent)' : 'var(--text-primary)',
                      }}
                    >
                      <PinIcon size={16} filled={pinned} />
                      <span className="text-sm">{pinned ? 'Pinned' : 'Pin'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTool(tool.id)}
                      className="btn-primary"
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
    </div>
  );
}
