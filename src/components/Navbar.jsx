import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Menu, Moon, Sun, Ticket, X } from 'lucide-react';
import LuxuryButton from './ui/LuxuryButton.jsx';

const LINKS = [
  { href: '#road-trip', id: 'road-trip', label: 'Corridor' },
  { href: '#curated-tours', id: 'curated-tours', label: 'Itineraries' },
  { href: '#adventures', id: 'adventures', label: 'Adventures' },
  { href: '#concierge', id: 'concierge', label: 'Concierge' },
];

function Crest({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="var(--contrast)" />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke="rgba(245,241,234,0.28)" strokeDasharray="1.5 3" />
      <g className="compass-spin" style={{ transformOrigin: '20px 20px' }}>
        <path d="M20 6.5 L23.4 20 L20 33.5 L16.6 20 Z" fill="#E05A2B" />
        <path d="M6.5 20 L20 17.4 L33.5 20 L20 22.6 Z" fill="rgba(245,241,234,0.55)" />
      </g>
      <circle cx="20" cy="20" r="2.4" fill="#F5F1EA" />
    </svg>
  );
}

function ThemeToggle({ isDark, onToggle }) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="relative grid size-11 cursor-pointer place-items-center overflow-hidden rounded-full border border-line text-ink transition-colors duration-200 ease-out hover:border-accent"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'moon' : 'sun'}
          initial={reduce ? false : { rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={reduce ? undefined : { rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="grid place-items-center"
        >
          {isDark ? <Moon className="size-[18px]" aria-hidden="true" /> : <Sun className="size-[18px]" aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Navbar({ isDark, onToggleTheme, onOpenDrawer, onNavigate, activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const go = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate?.(href);
  };

  const pill = scrolled || menuOpen;

  return (
    <header id="site-header" className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div className="relative mx-auto max-w-7xl">
        {/* Morphing glass pill: opacity + scale only */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-[28px] border border-line bg-glass-strong shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform] duration-500 ease-out ${
            pill ? 'scale-100 opacity-100' : 'scale-[1.015] opacity-0'
          }`}
        />

        <nav aria-label="Primary" className="relative flex h-16 items-center justify-between gap-4 pr-2.5 pl-4 md:pl-5">
          <a href="#top" onClick={(e) => go(e, '#top')} className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-full" aria-label="Majestic Tour, back to top">
            <Crest className="size-9 shrink-0" />
            <span className="leading-none">
              <span className="block font-display text-[0.95rem] font-semibold tracking-[0.05em] whitespace-nowrap text-ink sm:text-[1.05rem] sm:tracking-[0.06em]">MAJESTIC TOUR</span>
              <span className="mt-1 block font-mono text-[0.62rem] tracking-[0.08em] whitespace-nowrap text-muted">MUMBAI · EST. 2009</span>
            </span>
          </a>

          <LayoutGroup id="nav">
            <ul className="hidden items-center gap-1 lg:flex">
              {LINKS.map((l) => {
                const on = activeSection === l.id;
                return (
                  <li key={l.id} className="relative">
                    <a
                      href={l.href}
                      onClick={(e) => go(e, l.href)}
                      aria-current={on ? 'location' : undefined}
                      className={`relative flex h-10 items-center rounded-full px-4 text-[0.92rem] font-semibold transition-colors duration-200 ease-out ${
                        on ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {on && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 -z-0 rounded-full border border-line bg-elevated"
                          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                        />
                      )}
                      <span className="relative">{l.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>

          <div className="flex items-center gap-2">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <LuxuryButton
              variant="primary"
              size="sm"
              leadingIcon={Ticket}
              icon={null}
              className="hidden sm:inline-flex"
              onClick={(e) => onOpenDrawer?.(e.currentTarget)}
            >
              Plan My Trip
            </LuxuryButton>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors hover:border-accent lg:hidden"
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative px-3 pb-3 lg:hidden"
            >
              <ul className="grid gap-1 border-t border-line pt-3">
                {LINKS.map((l) => (
                  <li key={l.id}>
                    <a
                      href={l.href}
                      onClick={(e) => go(e, l.href)}
                      className="flex min-h-12 items-center justify-between rounded-2xl px-4 font-display text-xl text-ink transition-colors hover:bg-elevated"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <LuxuryButton
                variant="primary"
                size="md"
                leadingIcon={Ticket}
                icon={null}
                className="mt-3 w-full sm:hidden"
                onClick={(e) => {
                  setMenuOpen(false);
                  onOpenDrawer?.(e.currentTarget);
                }}
              >
                Plan My Trip
              </LuxuryButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
