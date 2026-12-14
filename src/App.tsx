import { Suspense, useCallback, useEffect, useState } from 'react';
import { CommandPalette } from '@/components/CommandPalette';
import { AppShell, type LandingSection } from '@/components/layout/AppShell';
import { WorkbenchHome } from '@/components/WorkbenchHome';
import { findToolById } from '@/core/registry';
import type { ToolTransferPayload } from '@/core/types';
import { useToolStorage } from '@/hooks/useFavorites';
import { useTheme } from '@/hooks/useTheme';

function readToolFromHash(): string | null {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash) return null;
  return findToolById(hash) ? hash : null;
}

export function App() {
  const [activeToolId, setActiveToolId] = useState<string | null>(readToolFromHash);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pendingTransfer, setPendingTransfer] = useState<ToolTransferPayload | null>(null);
  const { favorites, recent, toggleFavorite, recordVisit } = useToolStorage();
  const { theme, toggleTheme } = useTheme();

  const selectTool = useCallback(
    (toolId: string | null, scrollTo?: LandingSection) => {
      setActiveToolId(toolId);
      if (toolId) {
        recordVisit(toolId);
        window.history.replaceState(null, '', `#/${toolId}`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        window.setTimeout(() => {
          if (scrollTo && scrollTo !== 'top') {
            document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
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
      setActiveToolId(readToolFromHash());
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
    document.title = activeTool
      ? `${activeTool.name} | CikinoTools`
      : 'CikinoTools | Local-first workbench';
  }, [activeTool]);

  const ActiveComponent = activeTool?.component;

  return (
    <>
      <AppShell
        activeToolId={activeToolId}
        favorites={favorites}
        theme={theme}
        onSelectTool={selectTool}
        onToggleFavorite={toggleFavorite}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
      >
        {ActiveComponent && activeTool ? (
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
        ) : (
          <WorkbenchHome
            favorites={favorites}
            recent={recent}
            onSelectTool={(id) => selectTool(id)}
            onToggleFavorite={toggleFavorite}
            onSendToTool={handleSendToTool}
          />
        )}
      </AppShell>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTool={selectTool}
      />
    </>
  );
}

export default App;
