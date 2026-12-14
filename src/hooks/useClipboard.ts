import { useCallback, useState } from 'react';

export function useClipboard(resetDelayMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const copy = useCallback(
    async (text: string, key = 'default') => {
      if (!text) return false;
      try {
        await navigator.clipboard.writeText(text);
        setCopyError(null);
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
        }, resetDelayMs);
        return true;
      } catch {
        setCopyError('Clipboard access was blocked by the browser.');
        return false;
      }
    },
    [resetDelayMs],
  );

  return { copiedKey, copyError, copy };
}
