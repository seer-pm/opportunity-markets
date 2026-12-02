import * as React from 'react';
import { Link } from 'react-router-dom';
import type { Market } from '@seer-pm/sdk';
import {
  getMarketCarouselSlides,
  getOutcomeSubmissionAssets,
  marketPath,
  type CarouselSlide,
  type SubmissionAssets,
} from '../config/submissions';
import { getMarketOverride } from '../config/market';
import { useOddsCaps } from '../hooks/useOddsCaps';
import { imageNeedsLightBackground } from '../utils/imageNeedsLightBackground';
import SubmissionLightbox from './SubmissionLightbox';

export type DesignCarouselProps = {
  readonly market: Market;
  readonly variant: 'home' | 'detail';
  /** Nest inside a lot panel (home) without looking like a separate section. */
  readonly embedded?: boolean;
  /** On market detail: select outcome instead of navigating. */
  readonly onSelectOutcome?: (outcomeIndex: number) => void;
  readonly selectedOutcomeIndex?: number;
  readonly className?: string;
};

/** How long the carousel waits for the last prices before a provisional draw. */
const DRAW_WAIT_MS = 5000;

/**
 * Random order of outcome indexes where each position is drawn in proportion
 * to the outcome's odds among those not drawn yet, so the first slide is
 * outcome i with probability odds[i] / sum(odds). Outcomes without odds come
 * last, in random order.
 */
function drawOutcomeOrder(weights: number[]): number[] {
  // Efraimidis–Spirakis: sorting by u^(1/w) descending is a sequence of
  // weighted draws without replacement.
  const keys = weights.map((w) =>
    w > 0 ? Math.log(Math.random()) / w : -Infinity
  );
  const tiebreak = weights.map(() => Math.random());
  return weights
    .map((_, i) => i)
    .sort((a, b) => keys[b] - keys[a] || tiebreak[b] - tiebreak[a]);
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M10 3.5L5.5 8 10 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M6 3.5L10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SlideImage({
  url,
  alt,
  lightBg,
  onLightBgChange,
}: {
  readonly url: string;
  readonly alt: string;
  readonly lightBg?: 'force' | 'forbid';
  readonly onLightBgChange: (needsLight: boolean) => void;
}) {
  const [failed, setFailed] = React.useState(false);
  // Hosts without CORS headers refuse `crossOrigin` loads; retry without it
  // and give up the light-background check for that image.
  const [cors, setCors] = React.useState(true);
  const imgRef = React.useRef<HTMLImageElement>(null);

  const resolveLightBg = React.useCallback(
    (img: HTMLImageElement) => {
      if (lightBg === 'force') {
        onLightBgChange(true);
        return;
      }
      if (lightBg === 'forbid') {
        onLightBgChange(false);
        return;
      }
      onLightBgChange(imageNeedsLightBackground(img));
    },
    [lightBg, onLightBgChange]
  );

  React.useEffect(() => {
    setFailed(false);
    setCors(true);
    onLightBgChange(lightBg === 'force');
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0) {
      resolveLightBg(img);
    }
  }, [url, lightBg, onLightBgChange, resolveLightBg]);

  if (failed) {
    return (
      <div className="flex h-full items-center justify-center bg-wall px-4 text-center text-sm text-muted">
        Could not load image
      </div>
    );
  }

  return (
    <img
      key={`${url}-${cors}`}
      ref={imgRef}
      src={url}
      alt={alt}
      crossOrigin={cors ? 'anonymous' : undefined}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover object-center"
      onLoad={(event) => {
        if (cors) resolveLightBg(event.currentTarget);
      }}
      onError={() => {
        if (cors) {
          setCors(false);
          return;
        }
        setFailed(true);
        onLightBgChange(false);
      }}
    />
  );
}

function SlideFrame({ slide }: { readonly slide: CarouselSlide }) {
  const [needsLightBg, setNeedsLightBg] = React.useState(
    slide.lightBg === 'force'
  );

  return (
    <div
      className={
        needsLightBg
          ? 'h-[300px] overflow-hidden bg-white'
          : 'h-[300px] overflow-hidden bg-wall'
      }
    >
      <SlideImage
        url={slide.imageUrl}
        alt={`${slide.label}, ${slide.imageName}`}
        lightBg={slide.lightBg}
        onLightBgChange={setNeedsLightBg}
      />
    </div>
  );
}

function SlideSurface({
  slide,
  variant,
  selected,
  onSelect,
  children,
}: {
  readonly slide: CarouselSlide;
  readonly variant: 'home' | 'detail';
  readonly selected: boolean;
  readonly onSelect?: (slide: CarouselSlide) => void;
  readonly children: React.ReactNode;
}) {
  const shellClass = selected
    ? 'group/slide flex h-full w-full flex-col overflow-hidden rounded-panel border border-up/40 bg-wall shadow-lot transition-[border-color] hover:border-up/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-up'
    : 'group/slide flex h-full w-full flex-col overflow-hidden rounded-panel border border-edge bg-wall transition-[border-color] hover:border-up/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-up';

  if (variant === 'detail' && onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(slide)}
        aria-pressed={selected}
        aria-label={`Select outcome ${slide.label}`}
        className={`${shellClass} text-left`}
      >
        {children}
      </button>
    );
  }

  return (
    <Link
      to={marketPath(slide.chainId, slide.marketId, slide.outcomeIndex)}
      aria-label={`Open ${slide.label} on this market`}
      className={shellClass}
    >
      {children}
    </Link>
  );
}

export function DesignCarousel({
  market,
  variant,
  embedded = false,
  onSelectOutcome,
  selectedOutcomeIndex,
  className = '',
}: DesignCarouselProps) {
  const {
    data: oddsCaps,
    isSuccess: oddsCapsLoaded,
    isError: oddsCapsFailed,
  } = useOddsCaps(market);
  const [waited, setWaited] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setWaited(true), DRAW_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);
  // Drawn once per visit, so a price refresh does not reshuffle the carousel.
  // The draw is final once both the odds and the last prices have loaded.
  // Until then, if the last prices fail or take too long, or the market came
  // without odds, a provisional draw uses what there is and is redone once
  // when both load. Callers key this by market, so it starts over on another
  // market.
  const [draw, setDraw] = React.useState<{
    order: number[];
    final: boolean;
  } | null>(null);
  const ready = oddsCapsLoaded && (market.odds?.length ?? 0) > 0;
  const settled = oddsCapsLoaded || oddsCapsFailed || waited;
  React.useEffect(() => {
    if (draw?.final) return;
    if (!ready && (draw || !settled)) return;
    setDraw({
      order: drawOutcomeOrder(
        (market.wrappedTokens ?? []).map(
          (_, i) => Number(market.odds?.[i]) || oddsCaps?.[i] || 0
        )
      ),
      final: ready,
    });
  }, [draw, ready, settled, market.wrappedTokens, market.odds, oddsCaps]);

  const slides = React.useMemo(() => {
    // Nothing until the draw, so the fixed order never shows or gets browsed.
    if (!draw) return [];
    const all = getMarketCarouselSlides(market);
    const position = new Map(draw.order.map((outcome, i) => [outcome, i]));
    return all.sort(
      (a, b) =>
        (position.get(a.outcomeIndex) ?? Infinity) -
        (position.get(b.outcomeIndex) ?? Infinity)
    );
  }, [market, draw]);

  // Outcomes with submitted text, in carousel order, browsable in the modal.
  const entries = React.useMemo(() => {
    const list: { outcomeIndex: number; title: string; assets: SubmissionAssets }[] = [];
    for (const slide of slides) {
      if (list.some((e) => e.outcomeIndex === slide.outcomeIndex)) continue;
      const assets = getOutcomeSubmissionAssets(market.id, slide.label);
      if (assets?.detail) {
        list.push({ outcomeIndex: slide.outcomeIndex, title: slide.label, assets });
      }
    }
    return list;
  }, [slides, market.id]);
  // The open entry is kept by outcome, so a redraw that reorders the entries
  // keeps showing the same submission.
  const [openOutcome, setOpenOutcome] = React.useState<number | null>(null);
  const openEntry = entries.findIndex((e) => e.outcomeIndex === openOutcome);
  const current = openEntry >= 0 ? entries[openEntry] : undefined;

  // Select the outcome; when the entry has submitted text, also open it.
  const onSelect = onSelectOutcome
    ? (slide: CarouselSlide) => {
        onSelectOutcome(slide.outcomeIndex);
        if (entries.some((e) => e.outcomeIndex === slide.outcomeIndex)) {
          setOpenOutcome(slide.outcomeIndex);
        }
      }
    : undefined;

  const browse = (step: -1 | 1) => {
    if (openEntry < 0) return;
    const next = entries[(openEntry + step + entries.length) % entries.length];
    setOpenOutcome(next.outcomeIndex);
    onSelectOutcome?.(next.outcomeIndex);
  };

  const scrollerRef = React.useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  const updateEdges = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, []);

  React.useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el) return;

    const onScroll = () => updateEdges();
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => updateEdges());
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, [slides.length, updateEdges]);

  const scrollByPage = React.useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 240);
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  }, []);

  if (slides.length === 0) return null;

  const headingId = `designs-${market.chainId}-${market.id}`;

  return (
    <section
      className={className}
      aria-labelledby={headingId}
      aria-roledescription="carousel"
    >
      <div
        className={
          embedded
            ? 'mb-2.5 flex items-baseline justify-between gap-3'
            : 'mb-3 flex items-end justify-between gap-3'
        }
      >
        <h2
          id={headingId}
          className={
            embedded
              ? 'text-xs font-semibold uppercase tracking-[0.08em] text-muted'
              : 'font-display text-base font-semibold text-paper sm:text-xl'
          }
        >
          {getMarketOverride(market.id)?.carouselTitle ?? 'Designs'}
        </h2>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          {slides.length} {slides.length === 1 ? 'image' : 'images'}
        </p>
      </div>

      <div className="relative min-w-0">
        <ul
          ref={scrollerRef}
          className="flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
          aria-label="Design submissions"
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              scrollByPage(-1);
            } else if (event.key === 'ArrowRight') {
              event.preventDefault();
              scrollByPage(1);
            }
          }}
        >
          {slides.map((slide) => {
            const selected =
              variant === 'detail' &&
              selectedOutcomeIndex === slide.outcomeIndex;

            return (
              <li
                key={slide.key}
                className="w-[min(78vw,18rem)] shrink-0 snap-start sm:w-[16.5rem]"
              >
                <SlideSurface
                  slide={slide}
                  variant={variant}
                  selected={Boolean(selected)}
                  onSelect={onSelect}
                >
                  <SlideFrame slide={slide} />
                  <div className="border-t border-edge px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-paper group-hover/slide:text-up">
                      {slide.label}
                    </p>
                  </div>
                </SlideSurface>
              </li>
            );
          })}
        </ul>

        {canPrev ? (
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            className="absolute left-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control border border-edge bg-plaque/95 text-paper shadow-lot transition-colors hover:border-up/40 hover:text-up focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-up sm:inline-flex"
            aria-label="Previous designs"
          >
            <ChevronLeft />
          </button>
        ) : null}
        {canNext ? (
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            className="absolute right-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-control border border-edge bg-plaque/95 text-paper shadow-lot transition-colors hover:border-up/40 hover:text-up focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-up sm:inline-flex"
            aria-label="Next designs"
          >
            <ChevronRight />
          </button>
        ) : null}
      </div>

      <SubmissionLightbox
        open={current != null}
        title={current?.title ?? ''}
        images={current?.assets.images ?? []}
        detail={current?.assets.detail}
        onPrev={entries.length > 1 ? () => browse(-1) : undefined}
        onNext={entries.length > 1 ? () => browse(1) : undefined}
        position={openEntry >= 0 ? `${openEntry + 1} / ${entries.length}` : undefined}
        onClose={() => setOpenOutcome(null)}
      />
    </section>
  );
}

export default DesignCarousel;
