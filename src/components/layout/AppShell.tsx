import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TOOL_CATEGORIES, TOOLS } from '@/core/registry';
import type { ThemeMode } from '@/hooks/useTheme';
import {
  CloseIcon,
  HomeGridIcon,
  MenuIcon,
  MoonIcon,
  PanelToggleIcon,
  PinIcon,
  SearchIcon,
  SunIcon,
  ToolIcon,
} from '../ui/Icons';

interface AppShellProps {
  activeToolId: string | null;
  favorites: string[];
  theme: ThemeMode;
  onSelectTool: (toolId: string | null) => void;
  onToggleFavorite: (toolId: string) => void;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
  children: ReactNode;
}

export function AppShell({
  activeToolId,
  favorites,
  theme,
  onSelectTool,
  onToggleFavorite,
  onToggleTheme,
  onOpenPalette,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => closeDrawerRef.current?.focus(), 20);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [mobileMenuOpen]);

  const selectAndClose = (toolId: string | null) => {
    onSelectTool(toolId);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
      mobileTriggerRef.current?.focus();
    }
  };

  const pinnedTools = TOOLS.filter((t) => favorites.includes(t.id));

  const renderNavContent = (isCompactRail: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-2 py-3">
        <div className="mb-4">
          <button
            type="button"
            onClick={() => selectAndClose(null)}
            aria-current={activeToolId === null ? 'page' : undefined}
            aria-label={isCompactRail ? 'All Tools Overview' : undefined}
            title={isCompactRail ? 'All Tools Overview' : undefined}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-[4px] px-2.5 text-left text-sm nav-item-transition"
            style={{
              backgroundColor: activeToolId === null ? 'var(--accent-tint)' : 'transparent',
              color: activeToolId === null ? 'var(--accent)' : 'var(--text-primary)',
              fontWeight: activeToolId === null ? 600 : 500,
              borderLeft:
                activeToolId === null ? '3px solid var(--accent)' : '3px solid transparent',
            }}
          >
            <HomeGridIcon size={18} className="shrink-0" />
            {!isCompactRail && <span className="truncate">Overview Directory</span>}
          </button>
        </div>

        {pinnedTools.length > 0 && (
          <div className="mb-5">
            {!isCompactRail && (
              <p
                className="mb-1.5 px-3 font-mono text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Pinned
              </p>
            )}
            <ul className="space-y-1">
              {pinnedTools.map((tool) => {
                const active = activeToolId === tool.id;
                return (
                  <li key={`pin-${tool.id}`}>
                    <button
                      type="button"
                      onClick={() => selectAndClose(tool.id)}
                      aria-current={active ? 'page' : undefined}
                      aria-label={isCompactRail ? tool.name : undefined}
                      title={isCompactRail ? tool.name : undefined}
                      className="flex min-h-[44px] w-full items-center gap-3 rounded-[4px] px-2.5 text-left text-sm nav-item-transition"
                      style={{
                        backgroundColor: active ? 'var(--accent-tint)' : 'transparent',
                        color: active ? 'var(--accent)' : 'var(--text-primary)',
                        fontWeight: active ? 600 : 500,
                        borderLeft: active
                          ? '3px solid var(--accent)'
                          : '3px solid transparent',
                      }}
                    >
                      <ToolIcon name={tool.iconName} size={18} />
                      {!isCompactRail && <span className="truncate">{tool.shortName}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {TOOL_CATEGORIES.map((category) => {
          const groupTools = TOOLS.filter((t) => t.category === category);
          if (groupTools.length === 0) return null;
          return (
            <div key={category} className="mb-5">
              {!isCompactRail && (
                <p
                  className="mb-1.5 px-3 font-mono text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {category}
                </p>
              )}
              <ul className="space-y-1">
                {groupTools.map((tool) => {
                  const active = activeToolId === tool.id;
                  const pinned = favorites.includes(tool.id);
                  return (
                    <li key={tool.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => selectAndClose(tool.id)}
                        aria-current={active ? 'page' : undefined}
                        aria-label={isCompactRail ? tool.name : undefined}
                        title={isCompactRail ? tool.name : undefined}
                        className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 rounded-[4px] px-2.5 text-left text-sm nav-item-transition"
                        style={{
                          backgroundColor: active ? 'var(--accent-tint)' : 'transparent',
                          color: active ? 'var(--accent)' : 'var(--text-primary)',
                          fontWeight: active ? 600 : 500,
                          borderLeft: active
                            ? '3px solid var(--accent)'
                            : '3px solid transparent',
                        }}
                      >
                        <ToolIcon name={tool.iconName} size={18} />
                        {!isCompactRail && (
                          <span className="truncate">{tool.shortName}</span>
                        )}
                      </button>
                      {!isCompactRail && (
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(tool.id)}
                          aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                          aria-pressed={pinned}
                          className="inline-flex h-11 w-9 shrink-0 items-center justify-center rounded-[4px] nav-item-transition"
                          style={{
                            color: pinned ? 'var(--accent)' : 'var(--text-secondary)',
                          }}
                        >
                          <PinIcon size={15} filled={pinned} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div
        className="border-t p-3 text-xs"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        {isCompactRail ? (
          <span className="block text-center font-mono" title="Runs 100% locally in browser">
            LOC
          </span>
        ) : (
          <div className="space-y-1">
            <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
              Zero-backend runtime
            </p>
            <p>All files and text stay in your browser memory.</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a href="#main-workspace" className="skip-link">
        Skip to main workspace
      </a>

      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex min-h-[60px] items-center justify-between gap-3 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="btn-secondary lg:hidden"
              style={{ padding: '0 0.75rem' }}
            >
              <MenuIcon size={18} />
              <span className="text-sm font-semibold">Menu</span>
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}
              className="hidden h-11 w-11 items-center justify-center rounded-[4px] border lg:inline-flex nav-item-transition"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <PanelToggleIcon size={18} />
            </button>

            <button
              type="button"
              onClick={() => onSelectTool(null)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-[4px] px-1 text-left"
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="inline-block h-5 w-1.5 shrink-0"
                style={{ backgroundColor: 'var(--accent)' }}
                aria-hidden="true"
              />
              <span className="text-base font-bold tracking-tight sm:text-lg">
                CikinoTools
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open quick tool switcher (Ctrl+K)"
              className="btn-secondary"
              style={{ padding: '0 0.75rem' }}
            >
              <SearchIcon size={16} />
              <span className="hidden text-sm sm:inline">Jump to tool</span>
              <kbd
                className="hidden rounded-[4px] border px-1.5 py-0.5 font-mono text-xs md:inline"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-muted)',
                  color: 'var(--text-secondary)',
                }}
              >
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="btn-secondary"
              style={{ padding: '0 0.75rem' }}
            >
              {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
              <span className="hidden text-sm sm:inline">
                {theme === 'light' ? 'Dark' : 'Light'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-w-0 flex-1">
        <aside
          aria-label="Tool navigation"
          className="hidden shrink-0 border-r lg:block"
          style={{
            width: collapsed ? '68px' : '256px',
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <nav aria-label="Tools sidebar" className="sticky top-[61px] h-[calc(100dvh-61px)]">
            {renderNavContent(collapsed)}
          </nav>
        </aside>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            style={{ backgroundColor: 'rgba(20, 18, 16, 0.56)' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setMobileMenuOpen(false);
                mobileTriggerRef.current?.focus();
              }
            }}
          >
            <div
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Tools navigation menu"
              className="flex h-full w-[min(84vw,300px)] flex-col border-r"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-control)',
                boxShadow: 'var(--shadow-overlay)',
              }}
            >
              <div
                className="flex min-h-[60px] items-center justify-between border-b px-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  CikinoTools
                </span>
                <button
                  ref={closeDrawerRef}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    mobileTriggerRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <CloseIcon size={18} />
                </button>
              </div>
              <nav aria-label="Mobile tools menu" className="min-h-0 flex-1">
                {renderNavContent(false)}
              </nav>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <main
            id="main-workspace"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"
          >
            {children}
          </main>

          <footer
            className="border-t px-4 py-5 text-xs sm:px-6 lg:px-10"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>
                CikinoTools · Open-source MIT toolkit · Rust WebAssembly + React
              </p>
              <p>No servers, no telemetry, no uploads. Everything runs locally.</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
