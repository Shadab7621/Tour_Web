import { useMemo, useState } from 'react';
import { REGION_FALLBACKS, fallbackImage, unsplash } from '../../data/toursData.js';

/**
 * Unsplash image that walks a same-destination fallback chain
 * (never a random stock photo), ending with a labelled SVG poster.
 */
export default function SmartImage({
  id,
  region,
  label = 'Majestic Tour',
  hue = 18,
  width = 1400,
  quality = 78,
  alt,
  className = '',
  ...rest
}) {
  const chain = useMemo(() => {
    const ids = [id, ...(REGION_FALLBACKS[region] || [])].filter(Boolean);
    return [...new Set(ids)].map((x) => unsplash(x, width, quality));
  }, [id, region, width, quality]);

  // Reset the fallback position whenever the requested photo changes.
  const [state, setState] = useState({ id, idx: 0 });
  const idx = state.id === id ? state.idx : 0;
  const src = idx < chain.length ? chain[idx] : fallbackImage(label, hue);

  return (
    <img
      src={src}
      alt={alt}
      decoding="async"
      onError={() => setState({ id, idx: idx + 1 })}
      className={className}
      {...rest}
    />
  );
}
