import { useRef } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Clock, FileText, Ticket } from 'lucide-react';
import BlurSplitText from './ui/BlurSplitText.jsx';
import LuxuryButton from './ui/LuxuryButton.jsx';
import SmartImage from './ui/SmartImage.jsx';
import TiltedSpotlightCard from './ui/TiltedSpotlightCard.jsx';
import { REGIONS, TOURS, formatINR, formatUSD } from '../data/toursData.js';

function Price({ inr, large = false }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="text-xs font-medium text-muted">from</span>
      <span className={`font-mono font-semibold text-ink tnum ${large ? 'text-2xl' : 'text-lg'}`}>{formatINR(inr)}</span>
      <span className="font-mono text-xs text-muted tnum">≈ {formatUSD(inr)} / adult</span>
    </p>
  );
}

function TourCard({ tour, lead, onBook, index }) {
  const actions = (
    <div className="flex flex-wrap gap-2">
      <LuxuryButton variant="outline" size="sm" leadingIcon={FileText} icon={null} onClick={(e) => onBook?.(tour.id, e.currentTarget)}>
        Request itinerary
      </LuxuryButton>
      <LuxuryButton variant="primary" size="sm" leadingIcon={Ticket} onClick={(e) => onBook?.(tour.id, e.currentTarget)}>
        Book
      </LuxuryButton>
    </div>
  );

  return (
    <TiltedSpotlightCard
      maxTilt={lead ? 2.5 : 4}
      aria-labelledby={`tour-${tour.id}`}
      className={lead ? 'md:col-span-2 lg:col-span-7 lg:row-span-2' : 'lg:col-span-5'}
      innerClassName={`overflow-hidden rounded-[26px] ${lead ? 'flex flex-col' : 'grid grid-cols-1 sm:grid-cols-[42%_1fr]'}`}
    >
      <figure className={`relative overflow-hidden bg-elevated ${lead ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[340px] lg:flex-1' : 'aspect-[16/10] sm:aspect-auto sm:h-full'}`}>
        <SmartImage
          id={tour.image}
          region={tour.region}
          label={tour.place}
          hue={18 + index * 30}
          width={lead ? 1400 : 800}
          loading="lazy"
          alt={`${tour.place}: ${tour.title}`}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out hover:scale-[1.04]"
        />
        <figcaption className="absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-[#0A1110]/70 px-3 py-1 text-xs font-medium text-[#F5F1EA] backdrop-blur-md">
          {tour.place}
        </figcaption>
      </figure>

      <div className={`flex flex-col ${lead ? 'p-7 md:p-8' : 'p-5 md:p-6'}`}>
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <Clock className="size-3.5 text-accent" aria-hidden="true" />
          {tour.duration}
        </p>
        <h3 id={`tour-${tour.id}`} className={`mt-2 font-display font-semibold leading-[1.05] text-ink ${lead ? 'text-[2.1rem] md:text-[2.5rem]' : 'text-[1.5rem]'}`}>
          {tour.title}
        </h3>
        <p className={`mt-2.5 leading-relaxed text-muted ${lead ? 'max-w-[56ch] text-[1rem]' : 'text-[0.92rem]'}`}>{tour.summary}</p>
        {lead && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {tour.highlights.map((h) => (
              <li key={h} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-2">{h}</li>
            ))}
          </ul>
        )}
        <div className={`mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line ${lead ? 'pt-5 mt-6' : 'pt-4 mt-5'}`}>
          <Price inr={tour.priceINR} large={lead} />
          {actions}
        </div>
      </div>
    </TiltedSpotlightCard>
  );
}

export default function CuratedToursSection({ activeRegion, onSelectRegion, plannerStatus, highlightGrid, onBookTour }) {
  const reduce = useReducedMotion();
  const tabRefs = useRef([]);
  const activeIdx = Math.max(0, REGIONS.findIndex((r) => r.id === activeRegion));
  const region = REGIONS[activeIdx];
  const tours = TOURS.filter((t) => t.region === region.id);

  const onKeyDown = (e) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (activeIdx + 1) % REGIONS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (activeIdx - 1 + REGIONS.length) % REGIONS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = REGIONS.length - 1;
    if (next === null) return;
    e.preventDefault();
    onSelectRegion?.(REGIONS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="curated-tours" aria-labelledby="tours-title" className="border-t border-line bg-surface/40 py-24 md:py-32">
      <div className="container-x">
        <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label-mono text-accent-ink">Itineraries by region, six of them</p>
            <BlurSplitText
              as="h2"
              id="tours-title"
              animateOnView
              text={['Pick a region.', 'We’ll handle the rest.']}
              className="mt-4 font-display text-[clamp(2.3rem,5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink"
            />
          </div>
          <p className="max-w-md text-[1.0625rem] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
            Every price includes a private car or coach, entry fees and a licensed guide. Dollar figures are
            approximate, at ₹84 to the dollar.
          </p>
        </header>

        {/* tablist */}
        <LayoutGroup id="regions">
          {/* mobile: 2×3 tactile grid, every region visible; md+: single segmented pill bar */}
          <div className="no-scrollbar mt-12 md:-mx-4 md:overflow-x-auto md:px-4">
            <div
              role="tablist"
              aria-label="Tour regions"
              onKeyDown={onKeyDown}
              className="grid grid-cols-2 gap-1.5 rounded-[22px] border border-line bg-bg p-1.5 md:inline-flex md:min-w-full md:flex-wrap md:gap-1 md:rounded-[26px] lg:flex-nowrap lg:rounded-full"
            >
              {REGIONS.map((r, i) => {
                const on = i === activeIdx;
                return (
                  <button
                    key={r.id}
                    ref={(n) => { tabRefs.current[i] = n; }}
                    role="tab"
                    type="button"
                    id={`tab-${r.id}`}
                    aria-selected={on}
                    aria-controls="tour-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => onSelectRegion?.(r.id)}
                    className={`relative flex min-h-[52px] min-w-0 cursor-pointer flex-col items-start justify-center gap-0.5 rounded-2xl px-3.5 py-2 text-left text-[0.82rem] leading-tight font-semibold transition-colors duration-200 ease-out active:scale-[0.98] md:h-11 md:min-h-0 md:shrink-0 md:flex-row md:items-center md:gap-2 md:rounded-full md:px-5 md:py-0 md:text-sm md:whitespace-nowrap ${
                      on ? 'text-white' : 'bg-surface/60 text-muted hover:text-ink md:bg-transparent'
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId={reduce ? undefined : 'region-pill'}
                        className="absolute inset-0 rounded-2xl bg-[linear-gradient(180deg,var(--btn-from),var(--btn-to))] md:rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span className={`relative font-mono text-[0.66rem] tracking-[0.06em] ${on ? 'text-white/85' : 'text-muted'}`}>{r.code}</span>
                    <span className="relative md:hidden">{r.short}</span>
                    <span className="relative hidden md:inline">{r.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </LayoutGroup>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
          <p className="max-w-xl font-display text-lg italic text-ink-2">{region.blurb}</p>
          <p role="status" aria-live="polite" className="min-h-[1.25rem] text-sm font-semibold text-accent-ink">
            {plannerStatus}
          </p>
        </div>

        <div
          id="tour-panel"
          role="tabpanel"
          aria-labelledby={`tab-${region.id}`}
          className={`mt-8 rounded-[32px] transition-shadow duration-500 ${highlightGrid ? 'shadow-[0_0_0_2px_var(--accent),0_0_0_10px_var(--accent-soft)]' : ''}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={region.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
            >
              {tours.map((t, i) => (
                <TourCard key={t.id} tour={t} lead={i === 0} index={i} onBook={onBookTour} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
