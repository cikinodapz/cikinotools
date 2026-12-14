import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TOOLS } from '@/core/registry';
import type { ThemeMode } from '@/hooks/useTheme';
import {
  BrandMarkIcon,
  CloseIcon,
  GitHubIcon,
  HomeGridIcon,
  MenuIcon,
  MoonIcon,
  PinIcon,
  SearchIcon,
  SunIcon,
  ToolIcon,
} from '../ui/Icons';

export type LandingSection = 'top' | 'tools-directory' | 'architecture';

interface AppShellProps {
  activeToolId: string | null;
  favorites: string[];
  theme: ThemeMode;
  onSelectTool: (toolId: string | null, scrollTo?: LandingSection) => void;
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

  const navigateLanding = (section: LandingSection) => {
    onSelectTool(null, section);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
      mobileTriggerRef.current?.focus();
    }
  };

  const navigateTool = (toolId: string) => {
    onSelectTool(toolId);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
      mobileTriggerRef.current?.focus();
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a href="#main-workspace" className="skip-link">
        Skip to main workspace
      </a>

      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateLanding('top')}
            className="flex min-h-[44px] items-center gap-2.5 rounded-full px-2 py-1 text-left nav-item-transition"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border"
              style={{
                borderColor: 'var(--glass-border)',
                backgroundColor: 'var(--glass-pill)',
              }}
            >
              <BrandMarkIcon size={16} />
            </span>
            <span className="font-display text-base font-bold tracking-tight sm:text-lg">
              CikinoTools
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="glass-nav-pill hidden items-center gap-1 p-1.5 md:flex"
          >
            <button
              type="button"
              onClick={() => navigateLanding('top')}
              aria-current={activeToolId === null ? 'page' : undefined}
              className="min-h-[40px] rounded-full px-4 text-sm font-semibold nav-item-transition"
              style={{
                backgroundColor: activeToolId === null ? 'var(--cta-solid-bg)' : 'transparent',
                color: activeToolId === null ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
              }}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateLanding('tools-directory')}
              aria-current={activeToolId !== null ? 'page' : undefined}
              className="min-h-[40px] rounded-full px-4 text-sm font-medium nav-item-transition"
              style={{
                backgroundColor: activeToolId !== null ? 'var(--cta-solid-bg)' : 'transparent',
                color: activeToolId !== null ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
              }}
            >
              Tools
            </button>
            <button
              type="button"
              onClick={() => navigateLanding('architecture')}
              className="min-h-[40px] rounded-full px-4 text-sm font-medium nav-item-transition"
              style={{ color: 'var(--text-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--glass-pill-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Architecture
            </button>

            <span
              aria-hidden="true"
              className="mx-1 h-5 w-px"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />

            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open quick tool switcher (Ctrl+K)"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full nav-item-transition"
              style={{ color: 'var(--text-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--glass-pill-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <SearchIcon size={17} />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full nav-item-transition"
              style={{ color: 'var(--text-primary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--glass-pill-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/cikinodapz/cikinotools"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary hidden text-sm lg:inline-flex"
            >
              <GitHubIcon size={16} />
              <span>GitHub</span>
            </a>

            <div className="glass-nav-pill flex items-center gap-1 p-1 md:hidden">
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open quick tool switcher (Ctrl+K)"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                style={{ color: 'var(--text-primary)' }}
              >
                <SearchIcon size={17} />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full"
                style={{ color: 'var(--text-primary)' }}
              >
                {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
              </button>
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--cta-solid-bg)',
                  color: 'var(--cta-solid-fg)',
                }}
              >
                <MenuIcon size={16} />
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end md:hidden"
          style={{ backgroundColor: 'rgba(6, 8, 10, 0.65)' }}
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
            aria-label="Navigation menu"
            className="flex h-full w-[min(86vw,320px)] flex-col border-l p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--glass-border)',
              boxShadow: 'var(--shadow-glass)',
            }}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border"
                style={{
                  borderColor: 'var(--glass-border)',
                  color: 'var(--text-primary)',
                }}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 space-y-5 overflow-y-auto">
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => navigateLanding('top')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-full px-4 text-left text-sm font-medium"
                  style={{
                    backgroundColor: activeToolId === null ? 'var(--cta-solid-bg)' : 'var(--glass-pill)',
                    color: activeToolId === null ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
                  }}
                >
                  <HomeGridIcon size={16} />
                  <span>Landing & Workbench</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateLanding('architecture')}
                  className="flex min-h-[44px] w-full items-center gap-3 rounded-full px-4 text-left text-sm font-medium"
                  style={{
                    backgroundColor: 'var(--glass-pill)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>Architecture & Self-Host</span>
                </button>
              </div>

              <div className="space-y-2">
                <p className="px-2 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                  All Tools
                </p>
                <ul className="space-y-1.5">
                  {TOOLS.map((tool) => {
                    const active = activeToolId === tool.id;
                    return (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => navigateTool(tool.id)}
                          aria-current={active ? 'page' : undefined}
                          className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-full px-4 text-left text-sm font-medium"
                          style={{
                            backgroundColor: active ? 'var(--cta-solid-bg)' : 'var(--glass-pill)',
                            color: active ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
                          }}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <ToolIcon name={tool.iconName} size={16} />
                            <span className="truncate">{tool.shortName}</span>
                          </span>
                          <span className="font-mono text-xs opacity-80">{tool.engine}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>

            <a
              href="https://github.com/cikinodapz/cikinotools"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-4 w-full"
            >
              <GitHubIcon size={16} />
              <span>View on GitHub</span>
            </a>
          </div>
        </div>
      )}

      {activeToolId !== null && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            className="workbench-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2"
            role="navigation"
            aria-label="Tool workspace switcher"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {TOOLS.map((tool) => {
                const active = activeToolId === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onSelectTool(tool.id)}
                    aria-current={active ? 'page' : undefined}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-sm font-medium nav-item-transition"
                    style={{
                      backgroundColor: active ? 'var(--cta-solid-bg)' : 'transparent',
                      color: active ? 'var(--cta-solid-fg)' : 'var(--text-primary)',
                    }}
                  >
                    <ToolIcon name={tool.iconName} size={15} />
                    <span>{tool.shortName}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onToggleFavorite(activeToolId)}
              aria-pressed={favorites.includes(activeToolId)}
              className="btn-secondary text-xs"
              style={{ minHeight: '40px', padding: '0 0.9rem' }}
            >
              <PinIcon size={14} filled={favorites.includes(activeToolId)} />
              <span>{favorites.includes(activeToolId) ? 'Pinned' : 'Pin tool'}</span>
            </button>
          </div>
        </div>
      )}

      <main
        id="main-workspace"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        {children}
      </main>

      <footer
        className="border-t px-4 py-7 text-xs sm:px-6 lg:px-8"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong className="font-display font-semibold" style={{ color: 'var(--text-primary)' }}>
              CikinoTools
            </strong>{' '}
            · Open-source MIT toolkit · Rust WebAssembly + React
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Zero servers, zero uploads, offline PWA.</span>
            <a
              href="https://github.com/cikinodapz/cikinotools"
              target="_blank"
              rel="noreferrer"
              className="underline hover:opacity-80"
              style={{ color: 'var(--text-primary)' }}
            >
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
