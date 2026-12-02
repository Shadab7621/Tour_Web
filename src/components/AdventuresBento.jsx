import { Anchor, Check, Plus, Ticket, Waves, Wind } from 'lucide-react';
import BlurSplitText from './ui/BlurSplitText.jsx';
import LuxuryButton from './ui/LuxuryButton.jsx';
import SmartImage from './ui/SmartImage.jsx';
import SpotlightCard from './ui/SpotlightCard.jsx';
import { ADVENTURES, formatINR, formatUSD } from '../data/toursData.js';

const META = {
  'colaba-speedboat': { icon: Anchor, region: 'mumbai', layout: 'md:col-span-2 lg:col-span-4 lg:row-span-2', tall: true,
    alt: 'A speed boat cutting across open water, leaving a white wake' },
  'grande-scuba': { icon: Waves, region: 'goa', layout: 'lg:col-span-2',
    alt: 'A scuba diver swimming above a reef in clear blue water' },
  'solang-paragliding': { icon: Wind, region: 'kashmir', layout: 'lg:col-span-2',
    alt: 'A paraglider flying over green mountain slopes' },
};

function AdventureTile({ adv, selected, onToggle }) {
  const m = META[adv.id];
  const Icon = m.icon;
  return (
    <SpotlightCard
      as="article"
      aria-labelledby={`adv-${adv.id}`}
      className={`group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[26px] ${m.tall ? 'lg:min-h-[640px]' : ''} ${m.layout}`}
    >
      <SmartImage
        id={adv.image}
        region={m.region}
        label={adv.title}
        width={m.tall ? 1400 : 900}
        loading="lazy"
        alt={m.alt}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.05]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0A1110]/95 via-[#0A1110]/45 to-[#0A1110]/5" />

      <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#0A1110]/60 py-1.5 pr-3.5 pl-2 text-[#F5F1EA] backdrop-blur-md">
        <span className="grid size-6 place-items-center rounded-full bg-[#F06A3B]/90 text-[#0A1110]">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
        <span className="text-xs font-medium">{adv.place}</span>
      </div>

      <div className="relative z-10 p-6 text-[#F5F1EA] md:p-7">
        <p className="label-mono text-[#F5F1EA]/80">{adv.duration}</p>
        <h3 id={`adv-${adv.id}`} className={`mt-1.5 font-display font-semibold leading-[1.02] text-[#F5F1EA] ${m.tall ? 'text-[2.2rem] md:text-[3rem]' : 'text-[1.7rem]'}`}>
          {adv.title}
        </h3>
        <p className={`mt-2.5 leading-relaxed text-[#F5F1EA]/85 ${m.tall ? 'max-w-[46ch] text-[1rem]' : 'text-[0.92rem]'}`}>{adv.body}</p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <p className="flex items-baseline gap-2">
            <span className="font-mono text-xl font-semibold tnum">{formatINR(adv.priceINR)}</span>
            <span className="font-mono text-xs text-[#F5F1EA]/75 tnum">≈ {formatUSD(adv.priceINR)} pp</span>
          </p>
          <LuxuryButton
            variant={selected ? 'primary' : 'light'}
            size="sm"
            leadingIcon={selected ? Check : Plus}
            icon={null}
            aria-pressed={selected}
            onClick={(e) => onToggle?.(adv.id, e.currentTarget)}
          >
            {selected ? 'On your boarding pass' : 'Add to boarding pass'}
          </LuxuryButton>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default function AdventuresBento({ selectedAdventures, onToggleAdventure, onOpenDrawer }) {
  const chosen = ADVENTURES.filter((a) => selectedAdventures.has(a.id));
  const subtotal = chosen.reduce((s, a) => s + a.priceINR, 0);

  return (
    <section id="adventures" aria-labelledby="adv-title" className="py-24 md:py-32">
      <div className="container-x">
        <header className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="label-mono text-accent-ink">Add-ons for any itinerary</p>
            <BlurSplitText
              as="h2"
              id="adv-title"
              animateOnView
              text={['Sea, reef and sky,', 'between the sightseeing']}
              className="mt-4 font-display text-[clamp(2.3rem,5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-ink"
            />
          </div>
          <p className="max-w-md text-[1.0625rem] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
            Certified operators only, with gear, transfers and insurance included. Priced per person.
          </p>
        </header>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {ADVENTURES.map((a) => (
            <AdventureTile key={a.id} adv={a} selected={selectedAdventures.has(a.id)} onToggle={onToggleAdventure} />
          ))}
        </div>

        {/* live boarding-pass tally */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[26px] border border-dashed border-line-strong p-5 sm:flex-row sm:items-center md:px-7">
          <p className="text-[0.95rem] text-ink-2" aria-live="polite">
            {chosen.length === 0
              ? 'Nothing added yet. Each adventure goes straight onto your boarding pass.'
              : <>
                  <span className="font-semibold text-ink">{chosen.length} of 3 added</span>
                  <span className="text-muted">, {chosen.map((c) => c.title).join(', ')}. </span>
                  <span className="font-mono font-semibold text-ink tnum">{formatINR(subtotal)}</span>
                  <span className="text-muted"> per person.</span>
                </>}
          </p>
          <LuxuryButton variant="outline" size="sm" leadingIcon={Ticket} icon={null} onClick={(e) => onOpenDrawer?.(e.currentTarget)}>
            Open boarding pass
          </LuxuryButton>
        </div>
      </div>
    </section>
  );
}
