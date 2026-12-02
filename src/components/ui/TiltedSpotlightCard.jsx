import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

/**
 * ReactBits-style tilted spotlight card.
 *
 * Jitter-free: the tilt is measured from the OUTER wrapper, which never
 * transforms. Only the INNER surface rotates, so the measured rect is
 * independent of the tilt and no hover feedback loop can occur.
 */
export default function TiltedSpotlightCard({
  as: Tag = 'article',
  maxTilt = 5,
  className = '',
  innerClassName = '',
  children,
  ...rest
}) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 22, mass: 0.6 });
  const sry = useSpring(ry, { stiffness: 180, damping: 22, mass: 0.6 });

  const onMove = (e) => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;
    const r = wrap.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    inner.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
    inner.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
    if (!reduce && e.pointerType === 'mouse') {
      ry.set((px - 0.5) * maxTilt * 2);
      rx.set(-(py - 0.5) * maxTilt * 2);
    }
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <Tag
      ref={wrapRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`[perspective:1200px] ${className}`}
      {...rest}
    >
      <motion.div
        ref={innerRef}
        style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
        className={`spot-card h-full will-change-transform ${innerClassName}`}
      >
        {children}
      </motion.div>
    </Tag>
  );
}
