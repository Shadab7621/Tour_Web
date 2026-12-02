import { forwardRef, useCallback } from 'react';

/**
 * Cursor-tracking radial spotlight card. Writes --spot-x / --spot-y on the
 * element; the glow itself is painted by `.spot-card::before` in index.css.
 */
const SpotlightCard = forwardRef(function SpotlightCard(
  { as: Tag = 'div', className = '', children, onPointerMove, ...rest },
  ref
) {
  const handleMove = useCallback(
    (e) => {
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
      onPointerMove?.(e);
    },
    [onPointerMove]
  );

  return (
    <Tag ref={ref} className={`spot-card ${className}`} onPointerMove={handleMove} {...rest}>
      {children}
    </Tag>
  );
});

export default SpotlightCard;
