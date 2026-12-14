import { useEffect, useMemo, useRef, useState } from 'react';
import { TOOLS } from '@/core/registry';
import type { ToolDefinition } from '@/core/types';
import { CloseIcon, HomeGridIcon, SearchIcon, ToolIcon } from './ui/Icons';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string | null) => void;
  onOpenTools: () => void;
}

export function CommandPalette({ open, onClose, onSelectTool, onOpenTools }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [query]);

  useEffect(() => {
    if (!open) return;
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
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0,
        );
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        onSelectTool(items[activeIndex].id);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, items, activeIndex, onClose, onSelectTool]);

  if (!open) return null;

  const choose = (tool: ToolDefinition) => {
    onSelectTool(tool.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-4 sm:p-4 sm:pt-[10vh]"
      style={{ backgroundColor: 'rgba(6, 8, 10, 0.68)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick tool switcher"
        className="workbench-panel w-full max-w-xl overflow-hidden"
        style={{ boxShadow: 'var(--shadow-glass)' }}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <SearchIcon size={18} style={{ color: 'var(--text-secondary)' }} />
          <label htmlFor="command-palette-search" className="sr-only">
            Search tools by name or keyword
          </label>
          <input
            ref={inputRef}
            id="command-palette-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a tool name or task (qr, wifi, compress, sha256)..."
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick switcher"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border"
            style={{
              borderColor: 'var(--glass-border)',
              color: 'var(--text-primary)',
            }}
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="max-h-[min(65dvh,420px)] overflow-y-auto p-2">
          {!query.trim() && (
            <div className="mb-1 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectTool(null);
                  onClose();
                }}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm nav-item-transition"
                style={{ color: 'var(--text-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--glass-pill)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span className="flex items-center gap-3 font-medium">
                  <HomeGridIcon size={16} />
                  Landing & Live Workbench
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Home
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenTools();
                  onClose();
                }}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-sm nav-item-transition"
                style={{ color: 'var(--text-primary)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--glass-pill)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span className="flex items-center gap-3 font-medium">
                  <ToolIcon name="qr" size={16} />
                  Tools Directory (All {TOOLS.length} utilities)
                </span>
                <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Tools
                </span>
              </button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                No tools match &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Try keywords like qr, image, whatsapp, json, or hash.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-secondary mt-4 text-sm"
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul role="listbox" aria-label="Matching tools" className="space-y-1">
              {items.map((tool, index) => {
                const isSelected = index === activeIndex;
                return (
                  <li key={tool.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => choose(tool)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left nav-item-transition"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent-tint)' : 'transparent',
                        color: 'var(--text-primary)',
                        borderLeft: isSelected
                          ? '3px solid var(--accent)'
                          : '3px solid transparent',
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: 'var(--glass-border)',
                            backgroundColor: 'var(--glass-pill)',
                          }}
                        >
                          <ToolIcon name={tool.iconName} size={16} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">
                            {tool.name}
                          </span>
                          <span
                            className="block truncate text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {tool.category}
                          </span>
                        </span>
                      </span>
                      <span
                        className="hidden shrink-0 font-mono text-xs sm:inline"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Enter
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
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
          <span>Use Up/Down arrows to move, Enter to open, Escape to close.</span>
          <span className="font-mono">{items.length} of {TOOLS.length} tools</span>
        </div>
      </div>
    </div>
  );
}
