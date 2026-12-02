import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Check, Mountain, Plus, Ticket } from 'lucide-react';
import BlurSplitText from './ui/BlurSplitText.jsx';
import LuxuryButton from './ui/LuxuryButton.jsx';
import SpotlightCard from './ui/SpotlightCard.jsx';
import SmartImage from './ui/SmartImage.jsx';
import { CORRIDOR_STOPS } from '../data/toursData.js';

const STOP_PRICES = { 'stop-mumbai': '₹4,500', 'stop-sahyadri': '₹6,800', 'stop-jaipur': '₹38,500', 'stop-kashmir': '₹42,000' };
const STOP_REGION = ['mumbai', 'sahyadri', 'rajasthan', 'kashmir'];
const STOP_ALT = [
  'The Art Deco curve of Marine Drive along the Arabian Sea in Mumbai',
  'Green monsoon ridges of the Sahyadri hills near Lonavala',
  'The ramparts of Amber Fort above Maota Lake outside Jaipur',
  'Carved wooden houseboats moored on Dal Lake with snow-capped peaks behind',
];
const STOP_CAPTIONS = ['km from Colaba', 'km, up the Ghats', 'km, into Rajasthan', 'km, end of the road'];

const ROAD_X_LEFT = 0.27;
const ROAD_X_RIGHT = 0.73;
const DEFAULT_FRACS = [0.08, 0.36, 0.64, 0.92];

// mobile S-wave: road swings through the open margin opposite each staggered card
const M_GUTTER = 22;

const pad4 = (n) => String(Math.round(n)).padStart(4, '0');
const f1 = (n) => n.toFixed(1);

/* Top-down luxury coach, nose facing +x. The outer <g> is what MotionPath moves;
   the inner <g> carries the scale so bbox-based alignOrigin stays correct. */
function Coach({ coachRef, id, gradId, scale = 1, shadow }) {
  return (
    <g ref={coachRef} id={id} style={{ filter: shadow }}>
      <g transform={scale === 1 ? undefined : `scale(${scale})`}>
        <path d="M44 -13 L134 -48 Q152 0 134 48 L44 13 Z" fill={`url(#${gradId})`} />
        <g fill="#162120">
          <rect x="-31" y="-21" width="10" height="5" rx="1.5" />
          <rect x="-19" y="-21" width="10" height="5" rx="1.5" />
          <rect x="-31" y="16" width="10" height="5" rx="1.5" />
          <rect x="-19" y="16" width="10" height="5" rx="1.5" />
          <rect x="20" y="-21" width="11" height="5" rx="1.5" />
          <rect x="20" y="16" width="11" height="5" rx="1.5" />
        </g>
        <rect x="-44" y="-18" width="88" height="36" rx="8" fill="#E05A2B" />
        <rect x="-44" y="-18" width="88" height="36" rx="8" fill="none" stroke="#162120" strokeOpacity="0.4" strokeWidth="1.2" />
        <path d="M-38 -14.5 H34 M-38 14.5 H34" stroke="#FAF8F5" strokeOpacity="0.85" strokeWidth="1.2" />
        <path d="M30 -15 Q42 -15 42 -8 V8 Q42 15 30 15 Q35 0 30 -15 Z" fill="#162120" />
        <rect x="-43" y="-11" width="3.5" height="22" rx="1.5" fill="#162120" />
        <rect x="-32" y="-10" width="52" height="20" rx="3" fill="#162120" fillOpacity="0.9" />
        <path d="M-24 -10 V10 M-14 -10 V10 M-4 -10 V10 M6 -10 V10" stroke="#E05A2B" strokeWidth="1.4" />
        <rect x="-26" y="-5" width="14" height="10" rx="1.5" fill="#FAF8F5" fillOpacity="0.88" />
        <rect x="-8" y="-6" width="16" height="12" rx="1.5" fill="#C4471C" />
        <circle cx="43" cy="-11" r="2.4" fill="#FFE7B8" />
        <circle cx="43" cy="11" r="2.4" fill="#FFE7B8" />
      </g>
    </g>
  );
}

function BeamGradient({ id }) {
  return (
    <radialGradient id={id} cx="0" cy="0.5" r="1" fx="0" fy="0.5">
      <stop offset="0" stopColor="#FFE2A8" stopOpacity="0.75" />
      <stop offset="0.6" stopColor="#FFE2A8" stopOpacity="0.16" />
      <stop offset="1" stopColor="#FFE2A8" stopOpacity="0" />
    </radialGradient>
  );
}

export default function RoadTripSection({ selectedTourId, onSelectStop, onOpenFullCorridor }) {
  const rtRef = useRef(null);
  const svgRef = useRef(null);
  const busRef = useRef(null);
  const progressRef = useRef(null);
  const trackRef = useRef(null);
  const baseRef = useRef(null);
  const edgeRef = useRef(null);
  const dashRef = useRef(null);
  // mobile serpentine highway
  const mSvgRef = useRef(null);
  const mEdgeRef = useRef(null);
  const mBaseRef = useRef(null);
  const mDashRef = useRef(null);
  const mProgRef = useRef(null);
  const mTrackRef = useRef(null);
  const mBusRef = useRef(null);
  const rowRefs = useRef([]);
  const mCardRefs = useRef([]);
  const mPhotoRefs = useRef([]);
  const fracsRef = useRef(DEFAULT_FRACS);

  // telemetry nodes (written directly; no React re-render per frame)
  const kmRef = useRef(null);
  const elevRef = useRef(null);
  const barRef = useRef(null);

  const [pins, setPins] = useState([]);
  const [mPins, setMPins] = useState([]);
  const [reachedCount, setReachedCount] = useState(0);
  const reachedRef = useRef(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rt = rtRef.current;
    if (!rt) return undefined;

    const updateTelemetry = (p) => {
      const f = fracsRef.current;
      let km = CORRIDOR_STOPS[0].km;
      let elev = CORRIDOR_STOPS[0].elev;
      if (p >= f[f.length - 1]) {
        km = CORRIDOR_STOPS[f.length - 1].km;
        elev = CORRIDOR_STOPS[f.length - 1].elev;
      } else {
        for (let i = 0; i < f.length - 1; i += 1) {
          if (p >= f[i] && p < f[i + 1]) {
            const k = (p - f[i]) / (f[i + 1] - f[i]);
            const a = CORRIDOR_STOPS[i];
            const b = CORRIDOR_STOPS[i + 1];
            km = a.km + (b.km - a.km) * k;
            elev = a.elev + (b.elev - a.elev) * k;
          }
        }
      }
      if (kmRef.current) kmRef.current.textContent = pad4(km);
      if (elevRef.current) elevRef.current.textContent = `+${Math.round(elev).toLocaleString('en-IN')}`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, p)).toFixed(4)})`;
      const count = f.filter((x) => p >= x - 0.015).length;
      if (count !== reachedRef.current) {
        reachedRef.current = count;
        setReachedCount(count);
      }
    };

    const buildRoad = () => {
      const svg = svgRef.current;
      const track = trackRef.current;
      if (!svg || !track) return null;
      const W = rt.clientWidth;
      const H = rt.clientHeight;
      if (!W || !H) return null;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

      const rtTop = rt.getBoundingClientRect().top;
      const pts = rowRefs.current.map((row, idx) => {
        if (!row) return { x: W / 2, y: (H * (idx + 1)) / 5 };
        const r = row.getBoundingClientRect();
        return { x: W * (idx % 2 === 0 ? ROAD_X_RIGHT : ROAD_X_LEFT), y: r.top - rtTop + r.height / 2 };
      });

      let prev = { x: W / 2, y: 0 };
      let d = `M ${prev.x.toFixed(1)} 0`;
      pts.concat([{ x: W / 2, y: H }]).forEach((pt) => {
        const dy = pt.y - prev.y;
        d += ` C ${prev.x.toFixed(1)} ${(prev.y + dy * 0.5).toFixed(1)}, ${pt.x.toFixed(1)} ${(pt.y - dy * 0.5).toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        prev = pt;
      });
      [edgeRef.current, baseRef.current, dashRef.current, progressRef.current, track].forEach((node) => node?.setAttribute('d', d));

      setPins(pts);
      return fractionsFor(track, pts);
    };

    /* where along a path each checkpoint sits (0..1), for telemetry + pin lighting */
    const fractionsFor = (track, pts) => {
      const len = track.getTotalLength();
      const samples = 600;
      return pts.map((pt) => {
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i <= samples; i += 1) {
          const q = track.getPointAtLength((len * i) / samples);
          const dist = (q.x - pt.x) ** 2 + (q.y - pt.y) ** 2;
          if (dist < bestDist) { bestDist = dist; best = i / samples; }
        }
        return best;
      });
    };

    /* Mobile: one continuous S-wave. Cards alternate left/right, so the road
       swings through the open margin opposite each card at its vertical midpoint.
       Vertical-tangent cubics mean the coach is always steering, never on a straight. */
    const buildMobileRoad = () => {
      const svg = mSvgRef.current;
      const track = mTrackRef.current;
      if (!svg || !track) return null;
      const W = rt.clientWidth;
      const H = rt.clientHeight;
      if (!W || !H) return null;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

      const rtTop = rt.getBoundingClientRect().top;
      const pts = rowRefs.current.map((row, idx) => {
        // even cards sit left (road on the right margin), odd cards sit right (road on the left)
        const x = idx % 2 === 0 ? W - M_GUTTER : M_GUTTER;
        if (!row) return { x, y: (H * (idx + 1)) / 5 };
        const r = row.getBoundingClientRect();
        return { x, y: r.top - rtTop + r.height / 2 };
      });

      let prev = { x: W / 2, y: 0 };
      let d = `M ${f1(prev.x)} 0`;
      pts.concat([{ x: W / 2, y: H }]).forEach((pt) => {
        const dy = pt.y - prev.y;
        d += ` C ${f1(prev.x)} ${f1(prev.y + dy * 0.5)}, ${f1(pt.x)} ${f1(pt.y - dy * 0.5)}, ${f1(pt.x)} ${f1(pt.y)}`;
        prev = pt;
      });

      [mEdgeRef.current, mBaseRef.current, mDashRef.current, mProgRef.current, track].forEach((node) => node?.setAttribute('d', d));

      setMPins(pts);
      return fractionsFor(track, pts);
    };

    /* Mobile card choreography: each card settles into place as it nears centre,
       and its photo drifts against the scroll for depth. Scrubbed, so fully reversible. */
    const setupMobileCards = () => {
      if (reduce) return () => {};
      const tweens = [];
      mCardRefs.current.forEach((card, idx) => {
        const row = rowRefs.current[idx];
        if (!card || !row) return;
        tweens.push(gsap.fromTo(card,
          { opacity: 0.72, scale: 0.94, y: 20 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: { trigger: row, start: 'top 92%', end: 'center 58%', scrub: 0.5 },
          }));
        const photo = mPhotoRefs.current[idx];
        if (photo) {
          tweens.push(gsap.fromTo(photo,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true },
            }));
        }
      });
      return () => {
        tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill(); });
        gsap.set([...mCardRefs.current, ...mPhotoRefs.current].filter(Boolean), { clearProps: 'opacity,transform' });
      };
    };

    const placeBusStatic = (bus, track, fraction) => {
      if (!bus || !track) return;
      const len = track.getTotalLength();
      if (!len) return;
      const at = Math.min(Math.max(fraction, 0.002), 0.998) * len;
      const pt = track.getPointAtLength(at);
      const p2 = track.getPointAtLength(Math.min(at + 1, len));
      const p1 = track.getPointAtLength(Math.max(at - 1, 0));
      const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      bus.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
    };

    /* One driver for both roads: a scrubbed timeline that draws the progress
       stroke and steers the coach along the path with autoRotate. */
    const setupRoad = ({ build, progEl, trackEl, busEl, start, end, parkAtLastStop }) => {
      const fractions = build();
      if (!fractions) return () => {};
      fracsRef.current = fractions;
      const prog = progEl();
      const track = trackEl();
      const bus = busEl();

      if (reduce) {
        // parked, full route lit
        const park = () => {
          const f = fracsRef.current;
          if (prog) prog.style.strokeDasharray = 'none';
          placeBusStatic(bus, track, parkAtLastStop ? f[f.length - 1] : 1);
          updateTelemetry(1);
        };
        park();
        const ro = new ResizeObserver(() => {
          const next = build();
          if (next) { fracsRef.current = next; park(); }
        });
        ro.observe(rt);
        return () => ro.disconnect();
      }

      let roadTl = null;
      const buildTimeline = () => {
        roadTl?.scrollTrigger?.kill();
        roadTl?.kill();
        if (!prog || !track || !bus) return;
        const len = prog.getTotalLength();
        gsap.set(prog, { strokeDasharray: len, strokeDashoffset: len });

        roadTl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: rt,
            start,
            end,
            scrub: 0.65,
            onUpdate: (self) => updateTelemetry(self.progress),
            onRefresh: (self) => updateTelemetry(self.progress),
          },
        });
        roadTl.to(prog, { strokeDashoffset: 0, duration: 1 }, 0);

        bus.removeAttribute('transform');
        gsap.set(bus, { clearProps: 'transform' });
        const box = bus.getBBox();
        roadTl.to(bus, {
          duration: 1,
          immediateRender: true,
          motionPath: {
            path: track,
            align: track,
            alignOrigin: [(0 - box.x) / box.width, (0 - box.y) / box.height],
            autoRotate: true,
          },
        }, 0);
      };
      buildTimeline();

      let lastW = rt.clientWidth;
      let lastH = rt.clientHeight;
      let timer = 0;
      const ro = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (rt.clientWidth === lastW && rt.clientHeight === lastH) return;
          lastW = rt.clientWidth;
          lastH = rt.clientHeight;
          const next = build();
          if (next) {
            fracsRef.current = next;
            buildTimeline();
            ScrollTrigger.refresh();
          }
        }, 160);
      });
      ro.observe(rt);

      return () => {
        clearTimeout(timer);
        ro.disconnect();
        roadTl?.scrollTrigger?.kill();
        roadTl?.kill();
        if (prog && bus) gsap.set([prog, bus], { clearProps: 'all' });
      };
    };

    const setupDesktop = () => setupRoad({
      build: buildRoad,
      progEl: () => progressRef.current,
      trackEl: () => trackRef.current,
      busEl: () => busRef.current,
      start: 'top 55%',
      end: 'bottom 55%',
      parkAtLastStop: false,
    });

    const setupMobile = () => {
      const cleanRoad = setupRoad({
        build: buildMobileRoad,
        progEl: () => mProgRef.current,
        trackEl: () => mTrackRef.current,
        busEl: () => mBusRef.current,
        start: 'top 62%',
        end: 'bottom 62%',
        parkAtLastStop: true,
      });
      const cleanCards = setupMobileCards();
      return () => {
        cleanCards();
        cleanRoad();
      };
    };

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => setupDesktop());
    mm.add('(max-width: 767.98px)', () => setupMobile());

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready?.then(refresh);

    return () => {
      window.removeEventListener('load', refresh);
      mm.revert();
    };
  }, []);

  const activeIdx = Math.max(0, reachedCount - 1);
  const activeStop = CORRIDOR_STOPS[activeIdx];

  return (
    <section id="road-trip" aria-labelledby="road-title" className="relative py-24 md:py-32">
      <div className="container-x">
        <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label-mono text-accent-ink">The Grand Corridor, 14 days by private coach</p>
            <BlurSplitText
              as="h2"
              id="road-title"
              animateOnView
              text={['Mumbai to Kashmir,', 'one road north']}
              className="mt-4 font-display text-[clamp(2.4rem,5.2vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink"
            />
          </div>
          <p className="max-w-md text-[1.0625rem] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
            Four landscapes, one driver who knows every dhaba on the way. Scroll to drive it, and add any
            stop to your boarding pass as you pass it.
          </p>
        </header>
      </div>

      <div className="relative mt-14">
        {/* ------------------------------------------- sticky telemetry bar */}
        <div className="sticky top-[88px] z-30 px-3">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-line bg-glass-strong shadow-[0_18px_40px_-30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <dl className="grid grid-cols-[1.3fr_1fr_0.85fr] divide-x divide-line md:grid-cols-3">
              <div className="min-w-0 px-3 py-2.5 md:px-6">
                <dt className="text-[0.7rem] font-medium text-muted">Odometer</dt>
                <dd className="font-mono text-sm font-semibold whitespace-nowrap text-ink tnum md:text-lg">
                  <span ref={kmRef}>0000</span> <span className="text-[0.65rem] text-muted md:text-xs">/ 2250 km</span>
                </dd>
              </div>
              <div className="min-w-0 px-3 py-2.5 md:px-6">
                <dt className="flex items-center gap-1 text-[0.7rem] font-medium text-muted">
                  <Mountain className="size-3 text-accent" aria-hidden="true" /> Elevation
                </dt>
                <dd className="font-mono text-sm font-semibold whitespace-nowrap text-ink tnum md:text-lg">
                  <span ref={elevRef}>+14</span> <span className="text-[0.65rem] text-muted md:text-xs">m</span>
                </dd>
              </div>
              <div className="min-w-0 px-3 py-2.5 md:px-6">
                <dt className="truncate text-[0.7rem] font-medium text-muted">Now passing</dt>
                <dd className="flex items-center gap-2">
                  <span className="truncate font-mono text-sm font-semibold text-accent-ink md:text-lg">{activeStop.code}</span>
                  <span className="hidden gap-1 sm:flex" aria-hidden="true">
                    {CORRIDOR_STOPS.map((s, i) => (
                      <span key={s.id} className={`h-1.5 w-4 rounded-full transition-colors duration-300 ${i < reachedCount ? 'bg-accent' : 'bg-line-strong'}`} />
                    ))}
                  </span>
                </dd>
              </div>
            </dl>
            <div className="h-[2px] bg-line" aria-hidden="true">
              <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
        </div>

        <div className="container-x">
          <div ref={rtRef} className="relative -mx-3 mt-4 md:mx-0 md:mt-6">
            {/* desktop winding highway + MotionPath coach */}
            <svg ref={svgRef} id="road-svg" aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible md:block">
              <defs>
                <BeamGradient id="beam-grad" />
              </defs>
              <path ref={edgeRef} className="road-edge" d="" />
              <path ref={baseRef} className="road-base" d="" />
              <path ref={dashRef} className="road-dash" d="" />
              <path ref={progressRef} id="road-progress-path" d="" />
              <path ref={trackRef} id="road-track-path" fill="none" stroke="none" d="" />

              <g id="road-pins">
                {pins.map((pt, i) => {
                  const on = i < reachedCount;
                  return (
                    <g key={i}>
                      <circle cx={pt.x} cy={pt.y} r="14" fill="var(--bg)" stroke={on ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth="2.2" />
                      <circle cx={pt.x} cy={pt.y} r="5.5" fill={on ? 'var(--accent)' : 'var(--line-strong)'} />
                    </g>
                  );
                })}
              </g>

              <Coach coachRef={busRef} id="tour-bus" gradId="beam-grad" shadow="drop-shadow(0 8px 12px rgba(0,0,0,0.3))" />
            </svg>

            {/* mobile serpentine highway: hugs the outer gutter, S-curves through the valleys */}
            <svg ref={mSvgRef} id="road-svg-mobile" aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible md:hidden">
              <defs>
                <BeamGradient id="beam-grad-m" />
              </defs>
              <path ref={mEdgeRef} className="road-edge" d="" />
              <path ref={mBaseRef} className="road-base" d="" />
              <path ref={mDashRef} className="road-dash" d="" />
              <path ref={mProgRef} className="road-progress" d="" />
              <path ref={mTrackRef} fill="none" stroke="none" d="" />

              <g>
                {mPins.map((pt, i) => {
                  const on = i < reachedCount;
                  return (
                    <g key={i}>
                      <circle cx={pt.x} cy={pt.y} r="9" fill="var(--bg)" stroke={on ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth="2" />
                      <circle cx={pt.x} cy={pt.y} r="3.5" fill={on ? 'var(--accent)' : 'var(--line-strong)'} />
                    </g>
                  );
                })}
              </g>

              <Coach coachRef={mBusRef} id="tour-bus-mobile" gradId="beam-grad-m" scale={0.62} shadow="drop-shadow(0 5px 7px rgba(0,0,0,0.28))" />
            </svg>

            <ol aria-label="Grand Corridor stops" className="relative z-20 flex flex-col gap-14 px-0 pt-12 pb-10 md:gap-0 md:px-0 md:py-0">
              {CORRIDOR_STOPS.map((stop, idx) => {
                const isLeft = idx % 2 === 0;
                const isSelected = selectedTourId === stop.id;
                const reached = idx < reachedCount;
                return (
                  <li
                    key={stop.id}
                    ref={(el) => { rowRefs.current[idx] = el; }}
                    className={`relative flex items-center md:min-h-[78vh] md:py-20 ${isLeft ? 'justify-start' : 'justify-end'}`}
                  >
                    <SpotlightCard
                      as="article"
                      ref={(el) => { mCardRefs.current[idx] = el; }}
                      aria-labelledby={`stop-title-${stop.id}`}
                      className={`w-[84%] overflow-hidden rounded-[22px] will-change-transform md:w-[45%] md:rounded-[26px] md:will-change-auto ${
                        reached ? 'max-md:border-accent/55 max-md:shadow-[0_18px_40px_-24px_rgba(224,90,43,0.35)]' : ''
                      }`}
                    >
                      <figure className="relative aspect-[16/9] overflow-hidden bg-elevated md:aspect-[16/10]">
                        {/* oversized on mobile so the scrubbed parallax never reveals an edge */}
                        <div
                          ref={(el) => { mPhotoRefs.current[idx] = el; }}
                          className="absolute inset-x-0 -top-[7%] -bottom-[7%] md:top-0 md:bottom-0"
                        >
                        <SmartImage
                          id={stop.image}
                          region={STOP_REGION[idx]}
                          label={stop.title}
                          hue={18 + idx * 14}
                          width={1200}
                          quality={80}
                          loading="lazy"
                          alt={STOP_ALT[idx]}
                          className="h-full w-full object-cover transition-transform duration-[900ms] ease-out hover:scale-[1.04]"
                        />
                        </div>
                        <figcaption className="absolute bottom-3 left-3 md:bottom-3.5 md:left-3.5 rounded-full border border-white/15 bg-[#0A1110]/70 px-3 py-1.5 font-mono text-[0.7rem] font-semibold text-[#F5F1EA] backdrop-blur-md tnum">
                          {String(stop.km).padStart(3, '0')} KM · {stop.elev.toLocaleString('en-IN')}M ELEV
                        </figcaption>
                      </figure>

                      <div className="p-4.5 md:p-7">
                        <p className="label-mono text-accent-ink">Stop {String(idx + 1).padStart(2, '0')} · {stop.day}</p>
                        <h3 id={`stop-title-${stop.id}`} className="mt-1.5 font-display text-[1.5rem] font-semibold leading-[1.08] text-ink md:mt-2 md:text-[2.1rem] md:leading-[1.05]">
                          {stop.title}
                        </h3>
                        <p className="mt-2 text-[0.92rem] leading-relaxed text-muted md:mt-3 md:text-[0.97rem]">{stop.body}</p>
                        <ul className="mt-3 flex flex-wrap gap-1.5 md:mt-4 md:gap-2">
                          {stop.facts.map((f) => (
                            <li key={f} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink-2">{f}</li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-3.5 md:mt-6 md:gap-4 md:pt-4">
                          <p className="font-mono text-lg font-semibold text-ink tnum">
                            <span className="mr-1.5 font-sans text-xs font-medium text-muted">from</span>
                            {STOP_PRICES[stop.id]}
                          </p>
                          <LuxuryButton
                            variant={isSelected ? 'primary' : 'outline'}
                            size="sm"
                            leadingIcon={isSelected ? Check : Plus}
                            icon={null}
                            onClick={(e) => onSelectStop?.(stop.id, e.currentTarget)}
                          >
                            {isSelected ? 'In your quote' : 'Add stop to quote'}
                          </LuxuryButton>
                        </div>
                      </div>
                    </SpotlightCard>

                    {/* flanking kilometre numeral */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 flex-col gap-1 md:flex ${
                        isLeft ? 'left-[calc(73%+44px)] items-start' : 'right-[calc(73%+44px)] items-end text-right'
                      }`}
                    >
                      <span className={`font-display text-5xl font-semibold tracking-[-0.03em] transition-colors duration-500 lg:text-7xl tnum ${reached ? 'text-ink' : 'text-ink/15'}`}>
                        {stop.km.toLocaleString('en-IN')}
                      </span>
                      <span className="label-mono text-muted">{STOP_CAPTIONS[idx]}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[28px] border border-line bg-surface p-7 md:flex-row md:items-center md:p-9">
            <div>
              <p className="label-mono text-accent-ink">All four stops · 2,250 km · from ₹62,000 per adult</p>
              <p className="mt-2 max-w-xl font-display text-2xl font-semibold leading-tight text-ink md:text-3xl">
                Drive the whole corridor, Colaba to the houseboat steps.
              </p>
            </div>
            <LuxuryButton variant="primary" size="lg" leadingIcon={Ticket} onClick={(e) => onOpenFullCorridor?.(e.currentTarget)}>
              Quote the full corridor
            </LuxuryButton>
          </div>
        </div>
      </div>
    </section>
  );
}
