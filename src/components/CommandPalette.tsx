import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TOOLS } from '@/core/registry';
import type { ToolDefinition } from '@/core/types';
import { CloseIcon, HomeGridIcon, SearchIcon, ToolIcon } from './ui/Icons';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string | null) => void;
  onOpenTools: () => void;
}

type PaletteEntry =
  | {
      id: string;
      group: 'Navigation';
      kind: 'home' | 'tools';
      label: string;
      description: string;
      badge: string;
    }
  | {
      id: string;
      group: 'Utilities';
      kind: 'tool';
      tool: ToolDefinition;
    };

const TOOL_ICON_TINTS: Record<string, { bg: string; border: string }> = {
  'qr-studio': { bg: 'rgba(242, 184, 102, 0.14)', border: 'rgba(242, 184, 102, 0.36)' },
  'image-optimizer': { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.36)' },
  'link-utm-builder': { bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.36)' },
  'json-formatter': { bg: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.36)' },
  'hash-password': { bg: 'rgba(167, 139, 250, 0.14)', border: 'rgba(167, 139, 250, 0.36)' },
};

const NAV_ENTRIES: PaletteEntry[] = [
  {
    id: 'nav-home',
    group: 'Navigation',
    kind: 'home',
    label: 'Home & Live Specimen',
    description: 'Interactive overview and recently used utilities',
    badge: 'Home',
  },
  {
    id: 'nav-tools',
    group: 'Navigation',
    kind: 'tools',
    label: 'Tools Directory',
    description: `Browse all ${TOOLS.length} local utilities by category`,
    badge: 'Catalog',
  },
];

export function CommandPalette({
  open,
  onClose,
  onSelectTool,
  onOpenTools,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const matchingTools: PaletteEntry[] = TOOLS.filter((tool) => {
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    }).map((tool) => ({
      id: `tool-${tool.id}`,
      group: 'Utilities',
      kind: 'tool',
      tool,
    }));

    if (!q) {
      return [...matchingTools, ...NAV_ENTRIES];
    }

    const matchingNav = NAV_ENTRIES.filter(
      (entry) =>
        entry.kind !== 'tool' &&
        (entry.label.toLowerCase().includes(q) ||
          entry.description.toLowerCase().includes(q) ||
          entry.badge.toLowerCase().includes(q)),
    );

    return [...matchingTools, ...matchingNav];
  }, [query]);

  const closePalette = useCallback(() => {
    onClose();
    const prev = previousFocusRef.current;
    if (prev && prev.isConnected) {
      window.setTimeout(() => prev.focus(), 0);
    }
  }, [onClose]);

  const activateEntry = useCallback(
    (entry: PaletteEntry) => {
      if (entry.kind === 'home') {
        onSelectTool(null);
      } else if (entry.kind === 'tools') {
        onOpenTools();
      } else if (entry.kind === 'tool') {
        onSelectTool(entry.tool.id);
      }
      onClose();
    },
    [onClose, onOpenTools, onSelectTool],
  );

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, entries.length);
  }, [entries.length]);

  useEffect(() => {
    if (!open) return;
    const activeEl = itemRefs.current[activeIndex];
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          entries.length ? (prev - 1 + entries.length) % entries.length : 0,
        );
      } else if (e.key === 'Enter') {
        const activeEntry = entries[activeIndex];
        const focusedElement = document.activeElement;
        const isOnClearOrClose =
          focusedElement instanceof HTMLButtonElement &&
          !itemRefs.current.includes(focusedElement);
        if (activeEntry && !isOnClearOrClose) {
          e.preventDefault();
          activateEntry(activeEntry);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, entries, activeIndex, closePalette, activateEntry]);

  if (!open) return null;

  const toolEntries = entries.filter((e) => e.group === 'Utilities');
  const navEntries = entries.filter((e) => e.group === 'Navigation');
  const toolMatchCount = toolEntries.length;

  const renderEntryButton = (entry: PaletteEntry, flatIndex: number) => {
    const isSelected = flatIndex === activeIndex;
    const iconTint = entry.kind === 'tool' ? TOOL_ICON_TINTS[entry.tool.id] : undefined;

    return (
      <li key={entry.id} role="option" aria-selected={isSelected}>
        <button
          ref={(el) => {
            itemRefs.current[flatIndex] = el;
          }}
          type="button"
          onClick={() => activateEntry(entry)}
          onMouseEnter={() => setActiveIndex(flatIndex)}
          onFocus={() => setActiveIndex(flatIndex)}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left nav-item-transition"
          style={{
            backgroundColor: isSelected ? 'var(--accent-tint)' : 'transparent',
            borderColor: isSelected ? 'var(--accent-border)' : 'transparent',
            color: 'var(--text-primary)',
          }}
        >
          <span className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: iconTint?.border ?? 'var(--glass-border)',
                backgroundColor: iconTint?.bg ?? 'var(--glass-pill)',
                color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {entry.kind === 'tool' ? (
                <ToolIcon name={entry.tool.iconName} size={16} />
              ) : entry.kind === 'home' ? (
                <HomeGridIcon size={16} />
              ) : (
                <ToolIcon name="qr" size={16} />
              )}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold">
                  {entry.kind === 'tool' ? entry.tool.name : entry.label}
                </span>
                <span
                  className="hidden shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[11px] sm:inline"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {entry.kind === 'tool' ? entry.tool.category : entry.badge}
                </span>
              </span>
              <span
                className="block truncate text-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                {entry.kind === 'tool' ? entry.tool.summary : entry.description}
              </span>
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2">
            {isSelected && (
              <kbd
                className="hidden rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium sm:inline-block"
                style={{
                  borderColor: 'var(--accent-border)',
                  backgroundColor: 'var(--glass-inset)',
                  color: 'var(--tab-active-fg)',
                }}
              >
                Enter
              </kbd>
            )}
          </span>
        </button>
      </li>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-4 sm:p-4 sm:pt-[10vh]"
      style={{ backgroundColor: 'rgba(9, 13, 20, 0.58)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closePalette();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick tool switcher"
        className="w-full max-w-xl overflow-hidden rounded-[18px] border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--glass-border)',
          boxShadow: 'var(--shadow-glass)',
        }}
      >
        <div
          className="palette-search-row flex items-center gap-2.5 border-b px-4 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <SearchIcon size={18} className="shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <label htmlFor="command-palette-search" className="sr-only">
            Search tools by name or keyword
          </label>
          <input
            ref={inputRef}
            id="command-palette-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools or jump to page (qr, webp, utm, sha256)..."
            className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm sm:text-base focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg nav-item-transition"
              style={{ color: 'var(--text-secondary)' }}
            >
              <CloseIcon size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close quick switcher"
            className="btn-secondary shrink-0 font-mono text-xs"
            style={{ padding: '0 0.85rem' }}
          >
            Esc
          </button>
        </div>

        <div className="max-h-[min(65dvh,440px)] space-y-3 overflow-y-auto p-2.5">
          {entries.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                No matching tools for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Try keywords like qr, image, whatsapp, json, csv, or sha256.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="btn-secondary mt-4 text-xs"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div role="listbox" aria-label="Search results" className="space-y-3">
              {toolEntries.length > 0 && (
                <div className="space-y-1">
                  <p
                    className="px-3 pt-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Utilities
                  </p>
                  <ul className="space-y-1">
                    {toolEntries.map((entry, idx) => renderEntryButton(entry, idx))}
                  </ul>
                </div>
              )}

              {navEntries.length > 0 && (
                <div className="space-y-1">
                  <p
                    className="px-3 pt-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Pages
                  </p>
                  <ul className="space-y-1">
                    {navEntries.map((entry, idx) =>
                      renderEntryButton(entry, toolEntries.length + idx),
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--glass-inset)',
            color: 'var(--text-secondary)',
          }}
        >
          <span>Up/Down to select · Enter to open · Esc to close</span>
          <span className="font-mono">
            {toolMatchCount} of {TOOLS.length} tools
          </span>
        </div>
      </div>
    </div>
  );
}
