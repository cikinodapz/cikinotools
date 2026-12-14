import { Component, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { CommandPalette } from '@/components/CommandPalette';
import { AppShell } from '@/components/layout/AppShell';
import { ToolsPage } from '@/components/ToolsPage';
import { WorkbenchHome } from '@/components/WorkbenchHome';
import { findToolById } from '@/core/registry';
import type { ToolTransferPayload } from '@/core/types';
import { useToolStorage } from '@/hooks/useFavorites';
import { useTheme } from '@/hooks/useTheme';

type AppRoute =
  | { kind: 'home' }
  | { kind: 'tools' }
  | { kind: 'tool'; toolId: string };

function readRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash) return { kind: 'home' };
  if (hash === 'tools') return { kind: 'tools' };
  if (findToolById(hash)) return { kind: 'tool', toolId: hash };
  return { kind: 'home' };
}

interface ToolErrorBoundaryProps {
  resetKey: string;
  onBackToTools: () => void;
  children: ReactNode;
}

interface ToolErrorBoundaryState {
  error: Error | null;
}

class ToolErrorBoundary extends Component<ToolErrorBoundaryProps, ToolErrorBoundaryState> {
  state: ToolErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ToolErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(prevProps: ToolErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="workbench-panel space-y-4 p-6 sm:p-8"
        >
          <h1 className="heading-fluid font-bold" style={{ color: 'var(--text-primary)' }}>
            Could not load this tool
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {this.state.error.message || 'An unexpected error occurred while loading the tool workspace.'}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => this.setState({ error: null })}
              className="btn-primary text-sm"
            >
              Retry loading
            </button>
            <button
              type="button"
              onClick={this.props.onBackToTools}
              className="btn-secondary text-sm"
            >
              Back to Tools directory
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(readRouteFromHash);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pendingTransfer, setPendingTransfer] = useState<ToolTransferPayload | null>(null);
  const { favorites, recent, toggleFavorite, recordVisit } = useToolStorage();
  const { theme, toggleTheme } = useTheme();

  const activeToolId = route.kind === 'tool' ? route.toolId : null;

  const openToolsPage = useCallback(() => {
    setRoute({ kind: 'tools' });
    window.history.replaceState(null, '', '#/tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectTool = useCallback(
    (toolId: string | null) => {
      if (toolId) {
        recordVisit(toolId);
        setRoute({ kind: 'tool', toolId });
        window.history.replaceState(null, '', `#/${toolId}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setRoute({ kind: 'home' });
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        window.setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 20);
      }
    },
    [recordVisit],
  );

  const handleSendToTool = useCallback(
    (payload: ToolTransferPayload) => {
      setPendingTransfer(payload);
      selectTool(payload.targetToolId);
    },
    [selectTool],
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeTool = activeToolId ? findToolById(activeToolId) : undefined;

  useEffect(() => {
    if (route.kind === 'tools') {
      document.title = 'Tools Directory | CikinoTools';
    } else if (activeTool) {
      document.title = `${activeTool.name} | CikinoTools`;
    } else {
      document.title = 'CikinoTools | Local-first workbench';
    }
  }, [route.kind, activeTool]);

  const ActiveComponent = activeTool?.component;

  return (
    <>
      <AppShell
        activeView={route.kind}
        activeToolId={activeToolId}
        theme={theme}
        onSelectTool={selectTool}
        onOpenTools={openToolsPage}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      >
        {route.kind === 'tools' ? (
          <ToolsPage
            favorites={favorites}
            recent={recent}
            onSelectTool={(id) => selectTool(id)}
            onToggleFavorite={toggleFavorite}
          />
        ) : ActiveComponent && activeTool ? (
          <ToolErrorBoundary resetKey={activeTool.id} onBackToTools={openToolsPage}>
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex flex-wrap items-center gap-1.5 font-mono text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              <button
                type="button"
                onClick={() => selectTool(null)}
                className="min-h-[44px] px-1 underline-offset-4 hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={openToolsPage}
                className="min-h-[44px] px-1 underline-offset-4 hover:underline"
                style={{ color: 'var(--text-secondary)' }}
              >
                Tools
              </button>
              <span aria-hidden="true">/</span>
              <span aria-current="page" style={{ color: 'var(--text-primary)' }}>
                {activeTool.shortName}
              </span>
            </nav>
            <Suspense
              fallback={
                <div
                  className="workbench-panel p-8"
                  role="status"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Loading {activeTool.name}...
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Preparing local workspace modules.
                  </p>
                </div>
              }
            >
              <ActiveComponent
                initialTransfer={
                  pendingTransfer?.targetToolId === activeTool.id ? pendingTransfer : null
                }
                onConsumeTransfer={() => setPendingTransfer(null)}
                onSendToTool={handleSendToTool}
              />
            </Suspense>
          </ToolErrorBoundary>
        ) : (
          <WorkbenchHome
            recent={recent}
            onSelectTool={(id) => selectTool(id)}
            onOpenTools={openToolsPage}
            onSendToTool={handleSendToTool}
          />
        )}
      </AppShell>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={selectTool}
        onOpenTools={openToolsPage}
      />
    </>
  );
}

export default App;
