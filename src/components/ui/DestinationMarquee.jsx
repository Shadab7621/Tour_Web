import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

const PLACES = [
  { name: 'Mumbai', coord: '19.0760° N' },
  { name: 'Goa', coord: '15.4909° N' },
  { name: 'Kerala', coord: '9.9312° N' },
  { name: 'Kashmir', coord: '34.0837° N' },
  { name: 'Rajasthan', coord: '26.9124° N' },
  { name: 'Delhi', coord: '28.6139° N' },
  { name: 'Gujarat', coord: '23.0225° N' },
  { name: 'Kolkata', coord: '22.5726° N' },
];

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Row() {
  return (
    <div className="flex shrink-0 items-baseline">
      {PLACES.map((p) => (
        <span key={p.name} className="flex items-baseline gap-4 pr-12 md:pr-16">
          <span className="font-display text-[clamp(2.4rem,5.6vw,5rem)] [font-weight:480] italic leading-none tracking-[-0.02em] text-ink">
            {p.name}
          </span>
          <span className="label-mono text-muted">{p.coord}</span>
          <span aria-hidden="true" className="ml-8 size-1.5 self-center rounded-full bg-accent md:ml-12" />
        </span>
      ))}
    </div>
  );
}

/**
 * ReactBits-style scroll-velocity ribbon. Base drift is slow; scrolling
 * speeds it up and scrolling upward reverses it.
 */
export default function DestinationMarquee({ baseVelocity = -2.2 }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 300 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-4, 0, 4], { clamp: false });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = direction.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    move += direction.current * move * f;
    baseX.set(baseX.get() + move);
  });

  return (
    <section aria-label="Destinations we cover" className="border-y border-line py-7 md:py-9">
      <p className="sr-only">{PLACES.map((p) => p.name).join(', ')}</p>
      <div className="marquee-mask overflow-hidden" aria-hidden="true">
        <motion.div className="flex w-max will-change-transform" style={{ x }}>
          <Row />
          <Row />
        </motion.div>
      </div>
    </section>
  );
}
