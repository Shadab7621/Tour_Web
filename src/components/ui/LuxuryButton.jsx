import { forwardRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const SIZES = {
  sm: 'h-11 px-4 text-sm',
  md: 'h-12 px-6 text-[0.95rem]',
  lg: 'h-14 px-7 text-base',
};

/**
 * Premium, ROCK-STEADY button.
 *
 * Fix for the "dancing" hover bug: the button's own box is never translated
 * on hover, so getBoundingClientRect() stays constant under a still cursor and
 * no feedback loop can form. The only transform is a press scale (whileTap).
 *
 * Polish layers (all inside the box):
 *  - ::before conic border-beam + ::after specular sweep  (primary)
 *  - .lux-spot radial spotlight following --mx / --my     (all variants)
 *  - .lux-icon-swap kinetic arrow glide on the inner glyph only
 */
const LuxuryButton = forwardRef(function LuxuryButton(
  {
    as = 'button',
    variant = 'primary',
    size = 'md',
    icon: Icon = ArrowRight,
    iconSwap = true,
    leadingIcon: Lead,
    active = false,
    className = '',
    children,
    onPointerMove,
    ...rest
  },
  ref
) {
  const reduce = useReducedMotion();

  const handleMove = (e) => {
    const el = e.currentTarget;
    // offsetX-free measurement: rect is stable because nothing moves it.
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
    onPointerMove?.(e);
  };

  const Comp = motion[as] ?? motion.button;
  const classes = [
    'lux-btn',
    `lux-btn--${variant}`,
    active ? 'lux-btn--active' : '',
    SIZES[size] ?? SIZES.md,
    className,
  ].join(' ');

  return (
    <Comp
      ref={ref}
      className={classes}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 520, damping: 30 }}
      onPointerMove={handleMove}
      {...(as === 'button' && !rest.type ? { type: 'button' } : {})}
      {...rest}
    >
      <span className="lux-spot" aria-hidden="true" />
      {Lead ? <Lead aria-hidden="true" className="lux-label size-[1.05em] shrink-0" strokeWidth={2} /> : null}
      <span className="lux-label">{children}</span>
      {Icon ? (
        iconSwap ? (
          <span className="lux-icon-swap" aria-hidden="true">
            <Icon className="size-full" strokeWidth={2.2} />
            <Icon className="size-full" strokeWidth={2.2} />
          </span>
        ) : (
          <Icon aria-hidden="true" className="lux-label size-[1.1em] shrink-0" strokeWidth={2.2} />
        )
      ) : null}
    </Comp>
  );
});

export default LuxuryButton;
