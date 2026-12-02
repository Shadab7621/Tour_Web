import { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, ChevronDown, Compass, MapPin, Users } from 'lucide-react';
import BlurSplitText from './ui/BlurSplitText.jsx';
import LuxuryButton from './ui/LuxuryButton.jsx';
import SmartImage from './ui/SmartImage.jsx';
import { IMAGES, REGIONS } from '../data/toursData.js';

const MONTHS = [
  { value: 9, label: 'October', note: 'post-monsoon' },
  { value: 10, label: 'November', note: 'peak heritage' },
  { value: 11, label: 'December', note: 'winter coast' },
  { value: 0, label: 'January', note: 'desert season' },
  { value: 2, label: 'March', note: 'Himalayan spring' },
  { value: 4, label: 'May', note: 'alpine escape' },
];

const GUEST_OPTIONS = [
  { value: 1, label: '1 traveller' },
  { value: 2, label: '2 travellers' },
  { value: 4, label: '3–4 travellers' },
  { value: 6, label: '5–8, private coach' },
];

const fmtInt = (n) => Math.round(n).toLocaleString('en-IN');

function CountUp({ to, format = fmtInt, delay = 0.6 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (reduce) {
      node.textContent = format(to);
      return undefined;
    }
    const ctrl = animate(0, to, {
      duration: 1.8,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { node.textContent = format(v); },
    });
    return () => ctrl.stop();
  }, [to, format, delay, reduce]);
  return <span ref={ref} className="tnum">{format(to)}</span>;
}

function DockSelect({ id, icon: Icon, label, value, onChange, children, className = '' }) {
  return (
    <div className={`group relative min-w-0 rounded-2xl px-3 py-2.5 transition-colors duration-200 ease-out hover:bg-elevated/70 ${className}`}>
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-semibold text-muted">
        <Icon className="size-3.5 text-accent" aria-hidden="true" />
        {label}
      </label>
      <div className="relative mt-0.5">
        <select
          id={id}
          value={value}
          onChange={onChange}
          className="w-full cursor-pointer bg-transparent py-1 pr-5 text-[0.9rem] font-semibold text-ink focus:outline-none"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      </div>
    </div>
  );
}

export default function HeroSection({ onQuickPlan }) {
  const reduce = useReducedMotion();
  const [region, setRegion] = useState('mumbai');
  const [month, setMonth] = useState(10);
  const [guests, setGuests] = useState(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    const guestLabel = GUEST_OPTIONS.find((g) => g.value === guests)?.label || `${guests} travellers`;
    const monthLabel = MONTHS.find((m) => m.value === month)?.label || 'October';
    onQuickPlan?.({ region, month, guests, guestLabel, monthLabel });
  };

  const rise = (d) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } };

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* faint survey grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_70%_40%,#000_10%,transparent_70%)]"
        style={{
          backgroundImage:
            'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
        }}
      />

      <div className="container-x grid min-h-[100svh] grid-cols-1 items-center gap-12 pt-28 pb-14 lg:grid-cols-12 lg:gap-10 lg:pt-24 lg:pb-10">
        {/* ------------------------------------------------ Left: editorial */}
        <div className="lg:col-span-7">
          <motion.p {...rise(0.05)} className="badge-mono flex items-center gap-3 text-accent-ink">
            <span className="h-px w-10 bg-accent" aria-hidden="true" />
            MUMBAI • PRIVATE OVERLAND &amp; HERITAGE EXPEDITIONS
          </motion.p>

          <BlurSplitText
            as="h1"
            id="hero-title"
            delay={0.15}
            text={[
              { text: 'India, Unfolded' },
              { text: 'Mile by Mile', className: 'italic [font-weight:480] text-accent-ink' },
            ]}
            className="mt-6 font-display text-[clamp(3rem,7.2vw,6.6rem)] font-semibold leading-[0.92] tracking-[-0.035em] text-ink"
          />

          <motion.p {...rise(0.55)} className="mt-7 max-w-[34rem] text-[1.075rem] leading-[1.7] text-ink-2">
            Private coaches, heritage stays and guides who grew up in the places you’re visiting.
            We plan every route from our desk in Kala Ghoda, from the Arabian Sea up to the cedar
            houseboats of Dal Lake.
          </motion.p>

          {/* live telemetry strip */}
          <motion.dl {...rise(0.7)} className="mt-8 flex flex-wrap items-stretch gap-x-8 gap-y-4">
            {[
              { k: 'Regions', v: <CountUp to={8} /> , unit: '' },
              { k: 'Corridor', v: <CountUp to={2250} />, unit: 'km' },
              { k: 'Mumbai desk', v: '24/7', unit: '' },
            ].map((s, i) => (
              <div key={s.k} className={`flex flex-col ${i > 0 ? 'border-l border-line pl-8' : ''}`}>
                <dt className="text-xs font-medium text-muted">{s.k}</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold text-ink tnum">
                  {s.v}
                  {s.unit && <span className="ml-1 text-sm font-medium text-muted">{s.unit}</span>}
                </dd>
              </div>
            ))}
          </motion.dl>

          {/* floating glass quick-planner dock */}
          <motion.form
            {...rise(0.85)}
            id="quick-planner"
            onSubmit={handleSubmit}
            aria-label="Quick trip planner"
            noValidate
            className="mt-9 grid grid-cols-1 gap-1 rounded-[28px] border border-line-strong bg-glass-strong p-2 shadow-[0_30px_60px_-36px_rgba(22,33,32,0.55)] backdrop-blur-2xl sm:grid-cols-3 xl:grid-cols-[1.25fr_1fr_1fr_auto] xl:items-center"
          >
            <DockSelect id="qp-region" icon={MapPin} label="Choose region" value={region} onChange={(e) => setRegion(e.target.value)}>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-surface text-ink">{r.name}</option>
              ))}
            </DockSelect>
            <DockSelect id="qp-month" icon={CalendarDays} label="Travel month" value={month} onChange={(e) => setMonth(Number(e.target.value))} className="sm:border-l sm:border-line sm:rounded-l-none">
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value} className="bg-surface text-ink">{m.label}</option>
              ))}
            </DockSelect>
            <DockSelect id="qp-guests" icon={Users} label="Guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="sm:border-l sm:border-line sm:rounded-l-none">
              {GUEST_OPTIONS.map((g) => (
                <option key={g.value} value={g.value} className="bg-surface text-ink">{g.label}</option>
              ))}
            </DockSelect>
            <div className="p-1 sm:col-span-3 xl:col-span-1">
              <LuxuryButton type="submit" variant="primary" size="lg" leadingIcon={Compass} className="w-full">
                Explore Routes
              </LuxuryButton>
            </div>
          </motion.form>
        </div>

        {/* ------------------------------------------------ Right: hero frame */}
        <div className="relative lg:col-span-5">
          <div className="relative mx-auto h-[500px] max-w-[520px] sm:h-[580px] lg:h-[min(680px,calc(100svh-140px))] lg:max-w-none">
            {/* arched jharokha portrait */}
            <motion.figure
              initial={reduce ? false : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="arch absolute inset-y-0 right-0 w-[92%] overflow-hidden border border-line bg-elevated shadow-[0_32px_70px_-36px_rgba(0,0,0,0.55)]"
            >
              <SmartImage
                id={IMAGES.hero}
                region="rajasthan"
                label="Hawa Mahal, Jaipur"
                width={1100}
                quality={82}
                fetchPriority="high"
                alt="The pink sandstone facade of Hawa Mahal in Jaipur, with hundreds of small latticed windows"
                className="h-full w-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A1110]/60 via-transparent to-transparent" />
              <figcaption className="absolute right-6 bottom-6 text-right text-[#F5F1EA]">
                <span className="block font-display text-xl italic">Hawa Mahal</span>
                <span className="label-mono text-[#F5F1EA]/85">Jaipur · 26.9239° N</span>
              </figcaption>
            </motion.figure>

            {/* floating telemetry badge */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-8 left-0 z-20 flex items-center gap-3 rounded-full border border-line bg-glass-strong py-2 pr-4 pl-2 shadow-[0_18px_36px_-24px_rgba(0,0,0,0.5)] backdrop-blur-xl"
            >
              <span className="relative grid size-7 place-items-center rounded-full bg-accent-soft">
                <span className="beacon-ping absolute inset-1 rounded-full bg-accent/40" aria-hidden="true" />
                <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
              </span>
              <span className="badge-mono text-ink">MUMBAI → KASHMIR · 14 DAYS</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
