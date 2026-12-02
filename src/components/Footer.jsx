import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { CONTACT, REGIONS } from '../data/toursData.js';

export default function Footer({ onSelectRegion }) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line pt-20 pb-10">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-[clamp(2.2rem,4.4vw,3.6rem)] font-semibold leading-[1] tracking-[-0.03em] text-ink">
              Planned in Mumbai.
              <span className="block italic [font-weight:480] text-accent-ink">Driven all the way north.</span>
            </p>
            <p className="mt-5 max-w-sm text-[0.97rem] leading-relaxed text-muted">
              Private overland journeys and heritage tours across India since 2009.
            </p>
          </div>

          <div className="lg:col-span-3 lg:col-start-7">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Regions</h2>
            <ul className="mt-4 grid gap-1">
              {REGIONS.map((r) => (
                <li key={r.id}>
                  <a
                    href="#curated-tours"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectRegion?.(r.id);
                    }}
                    className="group inline-flex min-h-10 items-center gap-2 text-[0.97rem] text-muted transition-colors duration-200 ease-out hover:text-ink"
                  >
                    {r.name}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <address className="not-italic lg:col-span-3">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Mumbai desk</h2>
            <ul className="mt-4 grid gap-3 text-[0.97rem]">
              <li className="flex gap-3 text-muted">
                <MapPin className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>
                  {CONTACT.address.slice(1).map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                  <span className="block">Colaba &amp; Kala Ghoda</span>
                </span>
              </li>
              <li>
                <a href={`tel:${CONTACT.phoneTel}`} className="flex min-h-10 items-center gap-3 text-ink transition-colors hover:text-accent-ink">
                  <Phone className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="font-mono tnum">{CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="flex min-h-10 items-center gap-3 text-ink transition-colors hover:text-accent-ink">
                  <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                  {CONTACT.email}
                </a>
              </li>
            </ul>
          </address>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row">
          <p>© {year} Majestic Tour. Prices are per adult and include taxes.</p>
          <p className="font-mono tnum">18.9322° N, 72.8264° E</p>
        </div>
      </div>
    </footer>
  );
}
