import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './CommandPalette';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('CommandPalette search and selection', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('maintains a single active highlight across Utilities and Pages during keyboard navigation', () => {
    const onClose = vi.fn();
    const onSelectTool = vi.fn();
    const onOpenTools = vi.fn();

    act(() => {
      root.render(
        <CommandPalette
          open
          onClose={onClose}
          onSelectTool={onSelectTool}
          onOpenTools={onOpenTools}
        />,
      );
    });

    const options = () => Array.from(container.querySelectorAll('[role="option"]'));
    expect(options()).toHaveLength(7);
    expect(options().filter((el) => el.getAttribute('aria-selected') === 'true')).toHaveLength(1);
    expect(options()[0]?.getAttribute('aria-selected')).toBe('true');

    // Step past the 5 utilities onto the first Pages entry ("Home & Live Specimen")
    for (let i = 0; i < 5; i += 1) {
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      });
    }

    expect(options().filter((el) => el.getAttribute('aria-selected') === 'true')).toHaveLength(1);
    expect(options()[5]?.getAttribute('aria-selected')).toBe('true');

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });

    expect(onSelectTool).toHaveBeenCalledWith(null);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('filters by keyword, clears query, and shows empty state for unknown terms', () => {
    const onClose = vi.fn();
    const onSelectTool = vi.fn();
    const onOpenTools = vi.fn();

    act(() => {
      root.render(
        <CommandPalette
          open
          onClose={onClose}
          onSelectTool={onSelectTool}
          onOpenTools={onOpenTools}
        />,
      );
    });

    const input = container.querySelector('#command-palette-search') as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

    act(() => {
      setter?.call(input, 'blake3');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const filtered = Array.from(container.querySelectorAll('[role="option"]'));
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.textContent).toContain('Hash, Checksum & Password');

    const clearBtn = container.querySelector(
      'button[aria-label="Clear search query"]',
    ) as HTMLButtonElement | null;
    expect(clearBtn).not.toBeNull();

    act(() => {
      setter?.call(input, 'does-not-exist-xyz');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(container.textContent).toContain('No matching tools for');

    act(() => {
      clearBtn?.click();
    });

    expect(container.querySelectorAll('[role="option"]')).toHaveLength(7);
  });
});
