import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { TOOL_CATEGORIES, TOOLS } from '@/core/registry';
import type { ToolCategory } from '@/core/types';
import {
  CarouselIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ListIcon,
  PinIcon,
  SearchIcon,
  ToolIcon,
} from './ui/Icons';

interface ToolsPageProps {
  favorites: string[];
  onSelectTool: (toolId: string) => void;
  onToggleFavorite: (toolId: string) => void;
}

type DirectoryViewMode = 'carousel' | 'list';

const TOOL_HIGHLIGHTS: Record<string, string[]> = {
  'qr-studio': ['URL & plain text', 'Wi-Fi credentials', 'WhatsApp wa.me', 'vCard contact'],
  'image-optimizer': ['JPEG quality control', 'Adaptive PNG', 'Lossless WebP', 'EXIF & GPS strip'],
  'link-utm-builder': ['wa.me normalizer', 'UTM tag builder', 'Tracking query cleaner'],
  'json-formatter': ['Syntax error line hints', 'Pretty print & minify', 'JSON <-> CSV converter'],
  'hash-password': ['SHA-256, SHA-512, BLAKE3', 'UUID v4 & v7 generator', 'CSPRNG + entropy bits'],
};

const TOOL_ICON_TINTS: Record<string, { bg: string; border: string }> = {
  'qr-studio': { bg: 'rgba(242, 184, 102, 0.14)', border: 'rgba(242, 184, 102, 0.36)' },
  'image-optimizer': { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.36)' },
  'link-utm-builder': { bg: 'rgba(52, 211, 153, 0.14)', border: 'rgba(52, 211, 153, 0.36)' },
  'json-formatter': { bg: 'rgba(244, 114, 182, 0.14)', border: 'rgba(244, 114, 182, 0.36)' },
  'hash-password': { bg: 'rgba(167, 139, 250, 0.14)', border: 'rgba(167, 139, 250, 0.36)' },
};

export function ToolsPage({
  favorites,
  onSelectTool,
  onToggleFavorite,
}: ToolsPageProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [viewMode, setViewMode] = useState<DirectoryViewMode>('carousel');

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const ignoreScrollSyncUntilRef = useRef(0);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
    suppressClick: false,
  });

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (onlyPinned && !favorites.includes(tool.id)) return false;
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory, onlyPinned, favorites]);

  const pinnedTools = useMemo(
    () =>
      favorites
        .map((id) => TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [favorites],
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    onlyPinned;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setOnlyPinned(false);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const syncActiveIndexFromScroll = useCallback(() => {
    const track = trackRef.current;
    const count = filteredTools.length;
    if (!track || count <= 1) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 0) return;

    const progress = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
    const nextIndex = Math.round(progress * (count - 1));
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  }, [filteredTools.length]);

  const filteredKey = filteredTools.map((t) => t.id).join(',');

  useEffect(() => {
    cardRefs.current = cardRefs.current.slice(0, filteredTools.length);
    setActiveIndex(0);
    const track = trackRef.current;
    if (track) {
      track.scrollLeft = 0;
    }
  }, [filteredKey, filteredTools.length, viewMode]);

  const scrollToCard = useCallback(
    (targetIndex: number) => {
      const track = trackRef.current;
      const count = filteredTools.length;
      if (!track || count === 0) return;

      const clampedIndex = Math.max(0, Math.min(count - 1, targetIndex));
      const targetEl = cardRefs.current[clampedIndex];
      setActiveIndex(clampedIndex);

      if (!targetEl) return;

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const centeredOffset = Math.max(0, (track.clientWidth - targetEl.offsetWidth) / 2);
      const targetLeft =
        clampedIndex === 0
          ? 0
          : clampedIndex === count - 1
            ? maxScroll
            : Math.max(0, Math.min(maxScroll, targetEl.offsetLeft - centeredOffset));

      ignoreScrollSyncUntilRef.current = performance.now() + 450;

      if (typeof track.scrollTo === 'function') {
        track.scrollTo({
          left: targetLeft,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      } else {
        track.scrollLeft = targetLeft;
      }
    },
    [filteredTools.length, prefersReducedMotion],
  );

  const handleTrackScroll = () => {
    if (performance.now() < ignoreScrollSyncUntilRef.current) return;
    syncActiveIndexFromScroll();
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || filteredTools.length <= 1) return;
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea')) return;

    const track = trackRef.current;
    if (!track) return;

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
      suppressClick: false,
    };
    setIsDragging(true);
    if (typeof track.setPointerCapture === 'function') {
      track.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const track = trackRef.current;
    if (!drag.active || !track) return;

    const deltaX = e.clientX - drag.startX;
    if (Math.abs(deltaX) > 6) {
      drag.moved = true;
    }
    if (!drag.moved) return;

    track.scrollLeft = drag.startScrollLeft - deltaX;
    syncActiveIndexFromScroll();
  };

  const endPointerDrag = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;
    drag.suppressClick = drag.moved;
    setIsDragging(false);

    const track = trackRef.current;
    if (track && typeof track.hasPointerCapture === 'function' && track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
  };

  const handleCarouselKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (filteredTools.length <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (activeIndex > 0) {
        scrollToCard(activeIndex - 1);
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (activeIndex < filteredTools.length - 1) {
        scrollToCard(activeIndex + 1);
      }
    }
  };

  const atStart = activeIndex <= 0;
  const atEnd = activeIndex >= filteredTools.length - 1;

  return (
    <div className="space-y-4 pb-8 sm:space-y-5">
      <section
        className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0 space-y-1.5">
          <h1 className="heading-fluid font-bold" style={{ color: 'var(--text-primary)' }}>
            Tools directory,{' '}
            <em className="font-serif-accent" style={{ color: 'var(--accent)' }}>
              {TOOLS.length} local utilities
            </em>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            Every tool runs directly in your browser with zero uploads. Browse the catalog, drag or
            step through the cards, and pin your daily utilities.
          </p>
        </div>

        <div className="w-full shrink-0 lg:w-80">
          <label htmlFor="tools-page-search" className="field-label">
            Search tools
          </label>
          <div className="relative flex items-center">
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3.5"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              id="tools-page-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="qr, webp, utm, sha256, csv..."
              className="field-input"
              style={{
                paddingLeft: '2.5rem',
                paddingRight: query ? '2.75rem' : undefined,
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-0.5 inline-flex h-11 w-11 items-center justify-center rounded-lg nav-item-transition"
                style={{ color: 'var(--text-secondary)' }}
              >
                <CloseIcon size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Filter tools" className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {(['All', ...TOOL_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className="tab-pill nav-item-transition"
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {pinnedTools.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyPinned((prev) => !prev)}
                aria-pressed={onlyPinned}
                className="tab-pill nav-item-transition"
              >
                <PinIcon size={14} filled={onlyPinned} />
                <span>Pinned ({pinnedTools.length})</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-mono">
              Showing {filteredTools.length} of {TOOLS.length} tools
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold underline underline-offset-4 hover:opacity-80"
                style={{ color: 'var(--text-primary)' }}
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Layout view">
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              aria-pressed={viewMode === 'carousel'}
              aria-label="Carousel view"
              title="Carousel view"
              className="tab-pill h-11 w-11 nav-item-transition"
              style={{ padding: 0 }}
            >
              <CarouselIcon size={17} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              title="List view"
              className="tab-pill h-11 w-11 nav-item-transition"
              style={{ padding: 0 }}
            >
              <ListIcon size={17} />
            </button>
          </div>
        </div>
      </section>

      {filteredTools.length === 0 ? (
        <section
          aria-live="polite"
          className="workbench-panel space-y-3 p-6 text-center sm:p-10"
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            No matching tools found
          </h2>
          <p className="mx-auto max-w-md text-sm" style={{ color: 'var(--text-secondary)' }}>
            {onlyPinned && favorites.length === 0
              ? 'You have not pinned any tools yet. Uncheck the pinned filter or pin a tool card first.'
              : 'Nothing in the catalog matches your current search query or category filter.'}
          </p>
          <div className="pt-1">
            <button type="button" onClick={resetFilters} className="btn-primary text-sm">
              Reset search and filters
            </button>
          </div>
        </section>
      ) : viewMode === 'list' ? (
        <section aria-label="Tools directory list">
          <ul className="space-y-3">
            {filteredTools.map((tool) => {
              const pinned = favorites.includes(tool.id);
              const highlights = TOOL_HIGHLIGHTS[tool.id] ?? [];
              const iconTint = TOOL_ICON_TINTS[tool.id];

              return (
                <li key={tool.id}>
                  <article className="workbench-panel tool-card-interactive flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                          style={{
                            borderColor: iconTint?.border ?? 'var(--glass-border)',
                            backgroundColor: iconTint?.bg ?? 'var(--glass-pill)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <ToolIcon name={tool.iconName} size={18} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                              {tool.name}
                            </h2>
                            <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {tool.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {tool.summary}
                      </p>

                      {highlights.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5">
                          {highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-md border px-2 py-0.5 font-mono text-xs"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5 pt-1 lg:pt-0">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(tool.id)}
                        aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                        aria-pressed={pinned}
                        className="btn-secondary text-xs"
                        style={{
                          padding: '0 0.9rem',
                          color: pinned ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        <PinIcon size={15} filled={pinned} />
                        <span>{pinned ? 'Pinned' : 'Pin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectTool(tool.id)}
                        className="btn-primary text-sm"
                      >
                        Open {tool.shortName}
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section
          role="region"
          aria-roledescription="carousel"
          aria-label="Tools directory carousel"
          onKeyDown={handleCarouselKeyDown}
          className="space-y-3"
        >
          <div className="relative">
            {filteredTools.length > 1 && (
              <button
                type="button"
                disabled={atStart}
                onClick={() => scrollToCard(activeIndex - 1)}
                aria-label="Previous tool card"
                className={`btn-secondary nav-item-transition absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full sm:inline-flex ${
                  atStart ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
                style={{
                  padding: 0,
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-control)',
                  boxShadow: 'var(--shadow-glass)',
                }}
              >
                <ChevronLeftIcon size={18} />
              </button>
            )}

            <div
              ref={trackRef}
              onScroll={handleTrackScroll}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointerDrag}
              onPointerCancel={endPointerDrag}
              onClickCapture={(e) => {
                if (dragStateRef.current.suppressClick) {
                  e.preventDefault();
                  e.stopPropagation();
                  dragStateRef.current.suppressClick = false;
                }
              }}
              className={`carousel-track flex w-full items-stretch justify-start gap-4 overflow-x-auto pt-1 pb-2 ${
                isDragging ? 'cursor-grabbing select-none' : filteredTools.length > 1 ? 'cursor-grab' : ''
              }`}
            >
              {filteredTools.map((tool, index) => {
                const pinned = favorites.includes(tool.id);
                const highlights = TOOL_HIGHLIGHTS[tool.id] ?? [];
                const iconTint = TOOL_ICON_TINTS[tool.id];
                const isActive = filteredTools.length === 1 || index === activeIndex;

                return (
                  <article
                    key={tool.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    className={`workbench-panel tool-card-interactive flex w-[min(85vw,340px)] shrink-0 flex-col justify-between gap-5 p-5 sm:w-[360px] sm:p-6 lg:w-[380px] ${
                      isActive ? 'carousel-card-active' : ''
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                            style={{
                              borderColor: iconTint?.border ?? 'var(--glass-border)',
                              backgroundColor: iconTint?.bg ?? 'var(--glass-pill)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <ToolIcon name={tool.iconName} size={19} />
                          </span>
                          <div className="min-w-0">
                            <h2 className="truncate font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                              {tool.name}
                            </h2>
                            <p className="truncate font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {tool.category}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleFavorite(tool.id)}
                          aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                          aria-pressed={pinned}
                          className="btn-secondary shrink-0 text-xs"
                          style={{
                            padding: '0 0.85rem',
                            color: pinned ? 'var(--accent)' : 'var(--text-primary)',
                          }}
                        >
                          <PinIcon size={15} filled={pinned} />
                          <span>{pinned ? 'Pinned' : 'Pin'}</span>
                        </button>
                      </div>

                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {tool.summary}
                      </p>

                      {highlights.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5 pt-0.5">
                          {highlights.map((item) => (
                            <li
                              key={item}
                              className="rounded-md border px-2 py-0.5 font-mono text-xs"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div
                      className="flex flex-wrap items-center justify-end gap-3 border-t pt-3.5"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTool(tool.id)}
                        className="btn-primary w-full text-sm sm:w-auto"
                      >
                        Open {tool.shortName}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredTools.length > 1 && (
              <button
                type="button"
                disabled={atEnd}
                onClick={() => scrollToCard(activeIndex + 1)}
                aria-label="Next tool card"
                className={`btn-secondary nav-item-transition absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full sm:inline-flex ${
                  atEnd ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
                style={{
                  padding: 0,
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-control)',
                  boxShadow: 'var(--shadow-glass)',
                }}
              >
                <ChevronRightIcon size={18} />
              </button>
            )}
          </div>

          {filteredTools.length > 1 && (
            <div className="flex items-center justify-center gap-3 sm:hidden">
              <button
                type="button"
                disabled={atStart}
                onClick={() => scrollToCard(activeIndex - 1)}
                aria-label="Previous tool card"
                className="btn-secondary inline-flex h-11 w-11 items-center justify-center rounded-full"
                style={{ padding: 0 }}
              >
                <ChevronLeftIcon size={18} />
              </button>
              <button
                type="button"
                disabled={atEnd}
                onClick={() => scrollToCard(activeIndex + 1)}
                aria-label="Next tool card"
                className="btn-secondary inline-flex h-11 w-11 items-center justify-center rounded-full"
                style={{ padding: 0 }}
              >
                <ChevronRightIcon size={18} />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
