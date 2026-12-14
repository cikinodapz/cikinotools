import { useCallback, useEffect, useState } from 'react';

const FAVORITES_KEY = 'cikinotools.favorites.v1';
const RECENT_KEY = 'cikinotools.recent.v1';

function readStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useToolStorage() {
  const [favorites, setFavorites] = useState<string[]>(() => readStringArray(FAVORITES_KEY));
  const [recent, setRecent] = useState<string[]>(() => readStringArray(RECENT_KEY));

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Storage may be disabled in private browsing contexts.
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {
      // Storage may be disabled in private browsing contexts.
    }
  }, [recent]);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId],
    );
  }, []);

  const recordVisit = useCallback((toolId: string) => {
    setRecent((prev) => [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 5));
  }, []);

  return { favorites, recent, toggleFavorite, recordVisit };
}
