import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToolsPage } from './ToolsPage';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('ToolsPage bounded horizontal carousel', () => {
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

  it('renders a single set of cards without jump pills or quick access sections and enforces boundaries', () => {
    const onSelectTool = vi.fn();
    const onToggleFavorite = vi.fn();

    act(() => {
      root.render(
        <ToolsPage
          favorites={['qr-studio']}
          onSelectTool={onSelectTool}
          onToggleFavorite={onToggleFavorite}
        />,
      );
    });

    const carousel = container.querySelector('[aria-roledescription="carousel"]');
    expect(carousel).not.toBeNull();
    expect(carousel?.querySelectorAll('article')).toHaveLength(5);
    expect(container.querySelector('[aria-label="Jump to tool"]')).toBeNull();
    expect(container.querySelector('[aria-label="Quick access"]')).toBeNull();

    const prevBtn = carousel?.querySelector(
      'button[aria-label="Previous tool card"]',
    ) as HTMLButtonElement | null;
    const nextBtn = carousel?.querySelector(
      'button[aria-label="Next tool card"]',
    ) as HTMLButtonElement | null;
    expect(prevBtn?.disabled).toBe(true);
    expect(nextBtn?.disabled).toBe(false);

    for (let i = 0; i < 4; i += 1) {
      act(() => {
        nextBtn?.click();
      });
    }

    expect(prevBtn?.disabled).toBe(false);
    expect(nextBtn?.disabled).toBe(true);

    const openBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Open QR Studio',
    );
    expect(openBtn).toBeDefined();

    act(() => {
      openBtn?.click();
    });
    expect(onSelectTool).toHaveBeenCalledWith('qr-studio');
  });

  it('hides navigation buttons for a single filtered tool and handles empty search', () => {
    const onSelectTool = vi.fn();
    const onToggleFavorite = vi.fn();

    act(() => {
      root.render(
        <ToolsPage
          favorites={[]}
          onSelectTool={onSelectTool}
          onToggleFavorite={onToggleFavorite}
        />,
      );
    });

    const mediaBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Media',
    );
    expect(mediaBtn).toBeDefined();

    act(() => {
      mediaBtn?.click();
    });

    const carousel = container.querySelector('[aria-roledescription="carousel"]');
    expect(carousel?.querySelectorAll('article')).toHaveLength(1);
    expect(container.querySelector('button[aria-label="Next tool card"]')).toBeNull();
    expect(container.textContent).toContain('Showing 1 of 5 tools');

    const searchInput = container.querySelector('#tools-page-search') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(searchInput, 'nonexistent-tool-xyz');
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(container.textContent).toContain('No matching tools found');
  });

  it('switches between Carousel and List layout modes cleanly', () => {
    const onSelectTool = vi.fn();
    const onToggleFavorite = vi.fn();

    act(() => {
      root.render(
        <ToolsPage
          favorites={[]}
          onSelectTool={onSelectTool}
          onToggleFavorite={onToggleFavorite}
        />,
      );
    });

    const viewGroup = container.querySelector('[aria-label="Layout view"]');
    expect(viewGroup).not.toBeNull();

    const listBtn = viewGroup?.querySelector(
      'button[aria-label="List view"]',
    ) as HTMLButtonElement | null;
    const carouselBtn = viewGroup?.querySelector(
      'button[aria-label="Carousel view"]',
    ) as HTMLButtonElement | null;

    expect(carouselBtn?.textContent).toBe('');
    expect(listBtn?.textContent).toBe('');
    expect(carouselBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(listBtn?.getAttribute('aria-pressed')).toBe('false');

    act(() => {
      listBtn?.click();
    });

    expect(listBtn?.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();

    const listSection = container.querySelector('[aria-label="Tools directory list"]');
    expect(listSection).not.toBeNull();
    expect(listSection?.querySelectorAll('article')).toHaveLength(5);

    const openJsonBtn = Array.from(listSection?.querySelectorAll('button') ?? []).find(
      (b) => b.textContent === 'Open JSON & CSV',
    );
    act(() => {
      openJsonBtn?.click();
    });
    expect(onSelectTool).toHaveBeenCalledWith('json-formatter');

    act(() => {
      carouselBtn?.click();
    });
    expect(container.querySelector('[aria-roledescription="carousel"]')).not.toBeNull();
  });
});
