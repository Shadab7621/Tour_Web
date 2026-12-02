import { motion, useReducedMotion } from 'framer-motion';

/**
 * Word-by-word kinetic reveal (blur 10px → 0, y 0.4em → 0, opacity 0 → 1).
 * `text` may be a string, an array of strings, or an array of
 * { text, className } objects for per-line styling.
 * The full string stays available to assistive tech via aria-label.
 */
export default function BlurSplitText({
  text,
  as = 'h1',
  className = '',
  delay = 0,
  stagger = 0.08,
  animateOnView = false,
  id,
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.h1;
  const lines = (Array.isArray(text) ? text : [text]).map((l) => (typeof l === 'string' ? { text: l } : l));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: delay } },
  };
  const word = reduce
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: '0.4em', filter: 'blur(10px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] } },
      };

  const trigger = animateOnView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.5 } }
    : { initial: 'hidden', animate: 'show' };

  return (
    <Tag id={id} className={className} aria-label={lines.map((l) => l.text).join(' ')} variants={container} {...trigger}>
      {lines.map((line, li) => {
        const words = line.text.split(' ');
        return (
          <span key={li} className={`block ${line.className || ''}`} aria-hidden="true">
            {words.map((w, wi) => (
              <motion.span key={`${li}-${wi}`} variants={word} className="inline-block will-change-transform">
                {w}
                {wi < words.length - 1 ? ' ' : ''}
              </motion.span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}
