import { Suspense, lazy } from 'react';
import { FileCheck, Languages, MessageCircle, PlaneLanding, ShieldCheck } from 'lucide-react';
import BlurSplitText from './ui/BlurSplitText.jsx';

const IndiaCorridor3D = lazy(() => import('./ui/IndiaCorridor3D.jsx'));
import LuxuryButton from './ui/LuxuryButton.jsx';
import { CONCIERGE_PILLARS, CONTACT } from '../data/toursData.js';

const ICONS = { PlaneLanding, FileCheck, Languages, MessageCircle };

export default function ConciergeSection({ theme, onOpenConcierge }) {
  const waText = encodeURIComponent('Hello Majestic Tour, this is my first trip to India and I have a few questions.');
  return (
    <section id="concierge" aria-labelledby="concierge-title" className="px-3 pb-24 md:pb-32">
      <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-[#162120] text-[#F5F1EA] dark:bg-[#111B19] dark:ring-1 dark:ring-white/10">
        <Suspense fallback={null}>
          <IndiaCorridor3D theme={theme} variant="concierge" showBeacons={false} className="pointer-events-none absolute inset-0 -z-10 opacity-90" />
        </Suspense>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#162120_0%,rgba(22,33,32,0.92)_38%,rgba(22,33,32,0.35)_100%)] dark:bg-[linear-gradient(90deg,#111B19_0%,rgba(17,27,25,0.92)_38%,rgba(17,27,25,0.35)_100%)]" />
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10" />

        <div className="container-x grid gap-14 py-20 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label-mono text-[#FFB089]">First trip to India?</p>
            <BlurSplitText
              as="h2"
              id="concierge-title"
              animateOnView
              text={['Our concierge desk', 'has you from arrivals']}
              className="mt-4 font-display text-[clamp(2.2rem,4.6vw,4rem)] font-semibold leading-[1] tracking-[-0.03em] text-[#F5F1EA]"
            />
            <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-[#F5F1EA]/80">
              One team in Mumbai handles the visa paperwork, the airport pickup and the guide, and answers
              WhatsApp at 3am if the train is late.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <LuxuryButton variant="primary" size="lg" leadingIcon={ShieldCheck} onClick={(e) => onOpenConcierge?.(e.currentTarget)}>
                Add concierge to my pass
              </LuxuryButton>
              <LuxuryButton
                as="a"
                variant="light"
                size="lg"
                leadingIcon={MessageCircle}
                icon={null}
                href={`https://wa.me/${CONTACT.whatsapp}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {CONTACT.phoneDisplay}
              </LuxuryButton>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-px self-end overflow-hidden rounded-[26px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {CONCIERGE_PILLARS.map((p) => {
              const Icon = ICONS[p.icon] || MessageCircle;
              return (
                <li key={p.id} className="bg-[#162120]/80 p-6 backdrop-blur-md transition-colors duration-200 ease-out hover:bg-[#1F2D2B]/90 dark:bg-[#111B19]/80 dark:hover:bg-[#172422]/90 md:p-7">
                  <span className="grid size-10 place-items-center rounded-full border border-white/15 text-[#FFB089]">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-[1.35rem] font-semibold text-[#F5F1EA]">{p.title}</h3>
                  <p className="mt-2 text-[0.93rem] leading-relaxed text-[#F5F1EA]/75">{p.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
