import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import useTheme from './hooks/useTheme.js';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import RoadTripSection from './components/RoadTripSection.jsx';
import CuratedToursSection from './components/CuratedToursSection.jsx';
import AdventuresBento from './components/AdventuresBento.jsx';
import ConciergeSection from './components/ConciergeSection.jsx';
import BoardingPassDrawer from './components/BoardingPassDrawer.jsx';
import Footer from './components/Footer.jsx';
import DestinationMarquee from './components/ui/DestinationMarquee.jsx';
import { REGIONS, TOURS } from './data/toursData.js';

function initialDepartureISO() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function nextDateForMonth(month) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  let d = new Date(now.getFullYear(), month, 15);
  const min = new Date(now);
  min.setDate(min.getDate() + 7);
  if (d < min) d = new Date(now.getFullYear() + 1, month, 15);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  const { theme, toggleTheme, isDark } = useTheme();
  const lenisRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const [activeSection, setActiveSection] = useState('');
  const [activeRegion, setActiveRegion] = useState('mumbai');
  const [plannerStatus, setPlannerStatus] = useState('');
  const [highlightGrid, setHighlightGrid] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [quoteState, setQuoteState] = useState(() => ({
    tourId: 'mumbai-sightseeing',
    adventures: new Set(),
    addons: new Set(),
    date: initialDepartureISO(),
    extraNights: 0,
    adults: 2,
    children: 0,
    language: 'English',
    name: '',
    email: '',
  }));

  // Ultra-smooth Lenis scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      lerp: 0.055,
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    // Single clock: Lenis is driven by gsap.ticker so ScrollTrigger and
    // smooth scroll never drift apart.
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis background scroll while modal Boarding Pass is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (drawerOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [drawerOpen]);

  // Active section observer for Navbar underline
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const ids = ['road-trip', 'curated-tours', 'adventures', 'concierge'];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-42% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) io.observe(node);
    });
    return () => io.disconnect();
  }, []);

  const scrollToTarget = useCallback((selector, onDone) => {
    const el = document.querySelector(selector);
    if (!el) return;
    const headerH = (document.getElementById('site-header')?.offsetHeight || 72) + 12;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -headerH, duration: 1.35, onComplete: onDone });
    } else {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (onDone) setTimeout(onDone, reduce ? 0 : 600);
    }
  }, []);

  const openDrawer = useCallback((trigger, updates = {}) => {
    lastTriggerRef.current = trigger || document.activeElement;
    if (Object.keys(updates).length > 0) {
      setQuoteState((prev) => {
        const next = { ...prev };
        if (updates.tourId) next.tourId = updates.tourId;
        if (updates.addAdventure) {
          const s = new Set(prev.adventures);
          s.add(updates.addAdventure);
          next.adventures = s;
        }
        if (updates.concierge) {
          const s = new Set(prev.addons);
          s.add('meet-greet');
          s.add('visa-check');
          next.addons = s;
        }
        return next;
      });
    }
    setDrawerOpen(true);
  }, []);

  const handleQuickPlan = useCallback(
    ({ region, month, guests, guestLabel, monthLabel }) => {
      const regionName = REGIONS.find((r) => r.id === region)?.name || 'Mumbai & Beyond';
      const matchingTour = TOURS.find((t) => t.region === region);

      setActiveRegion(region);
      setQuoteState((prev) => ({
        ...prev,
        adults: guests,
        children: 0,
        date: nextDateForMonth(month),
        tourId: matchingTour ? matchingTour.id : prev.tourId,
      }));
      setPlannerStatus(
        `${regionName} routes for ${monthLabel}, ${guestLabel.toLowerCase()}. Your boarding pass is synced.`
      );

      scrollToTarget('#curated-tours', () => {
        setHighlightGrid(true);
        setTimeout(() => setHighlightGrid(false), 1600);
      });
    },
    [scrollToTarget]
  );

  const handleToggleAdventure = useCallback(
    (advId, trigger) => {
      if (quoteState.adventures.has(advId)) {
        setQuoteState((prev) => {
          const next = new Set(prev.adventures);
          next.delete(advId);
          return { ...prev, adventures: next };
        });
      } else {
        openDrawer(trigger, { addAdventure: advId });
      }
    },
    [quoteState.adventures, openDrawer]
  );

  const handleFooterSelectRegion = useCallback(
    (regionId) => {
      setActiveRegion(regionId);
      scrollToTarget('#curated-tours');
    },
    [scrollToTarget]
  );

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-contrast focus:px-4 focus:py-2.5 focus:font-semibold focus:text-on-contrast"
      >
        Skip to content
      </a>

      <Navbar
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenDrawer={(trg) => openDrawer(trg)}
        onNavigate={(href) => scrollToTarget(href)}
        activeSection={activeSection}
      />

      <main id="main">
        <HeroSection theme={theme} onQuickPlan={handleQuickPlan} />

        <DestinationMarquee />

        <RoadTripSection
          selectedTourId={quoteState.tourId}
          onSelectStop={(stopId, trg) => openDrawer(trg, { tourId: stopId })}
          onOpenFullCorridor={(trg) => openDrawer(trg, { tourId: 'corridor-full' })}
        />

        <CuratedToursSection
          activeRegion={activeRegion}
          onSelectRegion={setActiveRegion}
          plannerStatus={plannerStatus}
          highlightGrid={highlightGrid}
          onBookTour={(tourId, trg) => openDrawer(trg, { tourId })}
        />

        <AdventuresBento
          selectedAdventures={quoteState.adventures}
          onToggleAdventure={handleToggleAdventure}
          onOpenDrawer={(trg) => openDrawer(trg)}
        />

        <ConciergeSection
          theme={theme}
          onOpenConcierge={(trg) => openDrawer(trg, { concierge: true })}
        />
      </main>

      <Footer onSelectRegion={handleFooterSelectRegion} />

      <BoardingPassDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        quoteState={quoteState}
        setQuoteState={setQuoteState}
        lastTriggerRef={lastTriggerRef}
      />
    </MotionConfig>
  );
}
