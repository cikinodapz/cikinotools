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
  SearchIcon,
  SunIcon,
  ToolIcon,
} from '../ui/Icons';

interface AppShellProps {
  activeView: 'home' | 'tools' | 'tool';
  activeToolId: string | null;
  theme: ThemeMode;
  onSelectTool: (toolId: string | null) => void;
  onOpenTools: () => void;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
  children: ReactNode;
}

export function AppShell({
  activeView,
  activeToolId,
  theme,
  onSelectTool,
  onOpenTools,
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

  const navigateLanding = () => {
    onSelectTool(null);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
      mobileTriggerRef.current?.focus();
    }
  };

  const navigateTools = () => {
    onOpenTools();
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
    <div className="flex min-h-[100dvh] w-full max-w-full flex-col overflow-x-clip">
      <a href="#main-workspace" className="skip-link">
        Skip to main workspace
      </a>

      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={navigateLanding}
            className="flex min-h-[44px] min-w-0 shrink-0 items-center gap-2 rounded-full px-1.5 py-1 text-left nav-item-transition sm:gap-2.5 sm:px-2"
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
              onClick={navigateLanding}
              aria-current={activeView === 'home' ? 'page' : undefined}
              className="nav-pill-item min-h-[40px] rounded-full px-4 text-sm font-medium nav-item-transition"
            >
              Home
            </button>
            <button
              type="button"
              onClick={navigateTools}
              aria-current={activeView === 'tools' || activeView === 'tool' ? 'page' : undefined}
              className="nav-pill-item min-h-[40px] rounded-full px-4 text-sm font-medium nav-item-transition"
            >
              Tools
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
              className="nav-pill-item inline-flex h-10 w-10 items-center justify-center rounded-full nav-item-transition"
            >
              <SearchIcon size={17} />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
              className="nav-pill-item inline-flex h-10 w-10 items-center justify-center rounded-full nav-item-transition"
            >
              {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
            </button>
          </nav>

          <div className="flex items-center gap-2 md:hidden lg:flex">
            <a
              href="https://github.com/cikinodapz/cikinotools"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary hidden text-sm lg:inline-flex"
            >
              <GitHubIcon size={16} />
              <span>GitHub</span>
            </a>

            <div className="glass-nav-pill flex items-center gap-0.5 p-1 sm:gap-1 md:hidden">
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open quick tool switcher (Ctrl+K)"
                className="nav-pill-item inline-flex h-11 w-10 items-center justify-center rounded-full nav-item-transition sm:w-11"
              >
                <SearchIcon size={17} />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
                className="nav-pill-item inline-flex h-11 w-10 items-center justify-center rounded-full nav-item-transition sm:w-11"
              >
                {theme === 'light' ? <MoonIcon size={17} /> : <SunIcon size={17} />}
              </button>
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                className="nav-pill-item nav-pill-item-active inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold nav-item-transition"
              >
                <MenuIcon size={16} />
                <span className="hidden min-[380px]:inline">Menu</span>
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
                  onClick={navigateLanding}
                  aria-current={activeView === 'home' ? 'page' : undefined}
                  className="tab-pill w-full justify-start gap-3 px-4 text-left nav-item-transition"
                >
                  <HomeGridIcon size={16} />
                  <span>Landing & Workbench</span>
                </button>
                <button
                  type="button"
                  onClick={navigateTools}
                  aria-current={activeView === 'tools' ? 'page' : undefined}
                  className="tab-pill w-full justify-start gap-3 px-4 text-left nav-item-transition"
                >
                  <ToolIcon name="qr" size={16} />
                  <span>Tools Directory</span>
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
                          className="tab-pill w-full justify-between gap-3 px-4 text-left nav-item-transition"
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <ToolIcon name={tool.iconName} size={16} />
                            <span className="truncate">{tool.shortName}</span>
                          </span>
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

      <main
        id="main-workspace"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-3 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
      >
        {children}
      </main>

      <footer
        className="mt-4 border-t px-4 py-8 text-sm sm:px-6 lg:px-8"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--glass-inset)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="mx-auto w-full max-w-6xl space-y-6">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-[8px] border"
                  style={{
                    borderColor: 'var(--glass-border)',
                    backgroundColor: 'var(--glass-pill)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <BrandMarkIcon size={16} />
                </span>
                <span className="font-display text-base font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  CikinoTools
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Browser-native utilities built with Rust WebAssembly and TypeScript.{' '}
                <em className="font-serif-accent text-base" style={{ color: 'var(--accent)' }}>
                  Everything runs locally on your device.
                </em>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-12">
              <nav aria-label="Footer tools" className="space-y-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
                  Tools
                </h2>
                <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  {TOOLS.map((tool) => {
                    const active = activeToolId === tool.id;
                    return (
                      <li key={tool.id}>
                        <button
                          type="button"
                          onClick={() => navigateTool(tool.id)}
                          className="inline-flex min-h-[44px] items-center gap-2 text-left text-sm underline-offset-4 hover:underline"
                          style={{ color: active ? 'var(--accent)' : 'var(--text-secondary)' }}
                        >
                          <ToolIcon name={tool.iconName} size={14} />
                          <span>{tool.shortName}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <nav aria-label="Footer source links" className="space-y-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
                  Source
                </h2>
                <ul className="flex flex-col">
                  <li>
                    <a
                      href="https://github.com/cikinodapz/cikinotools"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm underline-offset-4 hover:underline"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <GitHubIcon size={14} />
                      <span>GitHub</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/cikinodapz/cikinotools/issues"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center text-sm underline-offset-4 hover:underline"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Report an issue
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/cikinodapz/cikinotools/blob/main/LICENSE"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center text-sm underline-offset-4 hover:underline"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      MIT License
                    </a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>

          <div
            className="flex flex-col gap-2 border-t pt-5 text-xs sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="font-mono">CikinoTools v0.1.0 · MIT License</span>
            <span>Zero servers, zero uploads, offline PWA.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
