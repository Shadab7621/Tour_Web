import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Minus, Plus, Send, X } from 'lucide-react';
import LuxuryButton from './ui/LuxuryButton.jsx';
import {
  ADVENTURES,
  CONCIERGE_ADDONS,
  CONTACT,
  CORRIDOR_STOPS,
  FESTIVE_SURCHARGE,
  REGIONS,
  TOURS,
  formatINR,
  formatUSD,
  isFestive,
} from '../data/toursData.js';

const EXTRA_NIGHT_RATE = 5500;

const SPECIAL_PACKAGES = [
  { id: 'corridor-full', title: 'The Grand Corridor, Mumbai to Kashmir', days: 14, priceINR: 62000, code: 'SXR' },
  { id: 'custom-circuit', title: 'Custom Multi-Region Circuit', days: 10, priceINR: 45000, code: 'IN' },
];

const STOP_PACKAGES = CORRIDOR_STOPS.map((s, i) => ({
  id: s.id,
  title: `Corridor Stop 0${i + 1}: ${s.title}`,
  days: i >= 2 ? 4 : 2,
  priceINR: [4500, 6800, 38500, 42000][i],
  code: s.code,
}));

function parseDays(durationStr) {
  const m = String(durationStr || '').match(/(\d+)\s*night/i);
  if (m) return Number(m[1]) + 1;
  return 1;
}

const REGION_CODE_MAP = Object.fromEntries(REGIONS.map((r) => [r.id, r.code]));

const ALL_PACKAGES = [
  ...TOURS.map((t) => ({
    id: t.id,
    title: t.title,
    days: parseDays(t.duration),
    priceINR: t.priceINR,
    code: REGION_CODE_MAP[t.region] || 'IN',
  })),
  ...STOP_PACKAGES,
  ...SPECIAL_PACKAGES,
];

/** Deterministic bar widths seeded from the quote text, so the barcode redraws as the trip changes. */
function barcodeFrom(text, count = 44) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const out = [];
  for (let i = 0; i < count; i += 1) {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    out.push(1 + (Math.abs(h) % 4));
  }
  return out;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const addDays = (iso, n) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + n);
  return d;
};

const fmtLongDate = (d) =>
  d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

const fmtPassDate = (iso) => {
  if (!iso) return '--';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '--';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function BoardingPassDrawer({
  open,
  onClose,
  quoteState,
  setQuoteState,
  lastTriggerRef,
}) {
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const [emailError, setEmailError] = useState(false);
  const [copied, setCopied] = useState(false);

  const todayISO = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
      document.documentElement.style.overflow = 'hidden';
      if (bodyRef.current) bodyRef.current.scrollTop = 0;
    } else if (!open && dialog.open) {
      dialog.close();
      document.documentElement.style.overflow = '';
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      document.documentElement.style.overflow = '';
      onClose?.();
      const trg = lastTriggerRef?.current;
      if (trg && document.contains(trg) && typeof trg.focus === 'function') {
        trg.focus({ preventScroll: true });
      }
    };
    const handleCancel = (e) => {
      e.preventDefault();
      onClose?.();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      document.documentElement.style.overflow = '';
    };
  }, [onClose, lastTriggerRef]);

  const pkg = useMemo(
    () => ALL_PACKAGES.find((p) => p.id === quoteState.tourId) || ALL_PACKAGES[0],
    [quoteState.tourId]
  );

  const calc = useMemo(() => {
    const { adults, children, extraNights, date, adventures, addons } = quoteState;
    const guests = adults + children;
    const units = adults + children * 0.5;
    const lines = [];

    lines.push({
      label: `${pkg.title} × ${plural(adults, 'adult', 'adults')}`,
      value: pkg.priceINR * adults,
    });
    if (children > 0) {
      lines.push({
        label: `Children at 50% × ${children}`,
        value: pkg.priceINR * 0.5 * children,
      });
    }

    let core = pkg.priceINR * units;
    if (extraNights > 0) {
      const ext = EXTRA_NIGHT_RATE * extraNights * units;
      lines.push({
        label: `${plural(extraNights, 'extra night', 'extra nights')} × ${formatINR(EXTRA_NIGHT_RATE)}`,
        value: ext,
      });
      core += ext;
    }

    const festive = isFestive(date);
    if (festive) {
      lines.push({
        label: 'Festive season departure (+12%)',
        value: Math.round(core * FESTIVE_SURCHARGE),
      });
    }

    ADVENTURES.forEach((a) => {
      if (adventures.has(a.id)) {
        lines.push({
          label: `${a.title} × ${plural(guests, 'guest', 'guests')}`,
          value: a.priceINR * guests,
        });
      }
    });

    CONCIERGE_ADDONS.forEach((c) => {
      if (addons.has(c.id)) {
        lines.push({
          label: c.label,
          value: c.priceINR,
          text: c.priceINR === 0 ? 'Included' : undefined,
        });
      }
    });

    const total = lines.reduce((sum, l) => sum + l.value, 0);
    const totalDays = pkg.days + extraNights;
    const depDate = addDays(date, 0);
    const retDate = addDays(date, Math.max(totalDays - 1, 0));

    return { lines, total, totalDays, depDate, retDate, festive, guests };
  }, [pkg, quoteState]);

  const whatsappText = useMemo(() => {
    const travelers = [
      plural(quoteState.adults, 'adult', 'adults'),
      quoteState.children > 0 ? plural(quoteState.children, 'child', 'children') : null,
    ]
      .filter(Boolean)
      .join(', ');

    const chosenAdvs = ADVENTURES.filter((a) => quoteState.adventures.has(a.id)).map((a) => a.title);
    const chosenConcierge = CONCIERGE_ADDONS.filter((c) => quoteState.addons.has(c.id)).map((c) => c.label);

    const out = [
      'Hello Majestic Tour, I would like a bespoke quote for this trip.',
      '',
      `Tour: ${pkg.title} (${plural(calc.totalDays, 'day', 'days')})`,
      `Departure: ${calc.depDate ? fmtLongDate(calc.depDate) : 'Flexible'}${
        calc.retDate && calc.totalDays > 1 ? `, returning ${fmtLongDate(calc.retDate)}` : ''
      }`,
      `Travelers: ${travelers}`,
      `Adventures: ${chosenAdvs.length ? chosenAdvs.join(', ') : 'None'}`,
      `Guide language: ${quoteState.language}`,
      `Concierge: ${chosenConcierge.length ? chosenConcierge.join(', ') : 'Standard'}`,
      `Estimated total: ${formatINR(calc.total)} (≈ ${formatUSD(calc.total)})`,
    ];

    const cleanName = quoteState.name.trim();
    const cleanEmail = quoteState.email.trim();
    if (cleanName || (cleanEmail && EMAIL_RE.test(cleanEmail))) {
      out.push('');
      if (cleanName) out.push(`Name: ${cleanName}`);
      if (cleanEmail && EMAIL_RE.test(cleanEmail)) out.push(`Email: ${cleanEmail}`);
    }
    return out.join('\n');
  }, [pkg, calc, quoteState]);

  const barcode = useMemo(() => barcodeFrom(whatsappText), [whatsappText]);
  const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(whatsappText)}`;

  const toggleSetField = (key, value) => {
    setQuoteState((prev) => {
      const next = new Set(prev[key]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return { ...prev, [key]: next };
    });
  };

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(whatsappText);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = whatsappText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      dialogRef.current?.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="quote-drawer"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose?.();
      }}
      className="pass-dialog"
      style={{ '--pass-cutout': 'rgba(8, 14, 13, 0.55)' }}
    >
      <div className="pass-panel flex h-full flex-col border-l border-line bg-bg text-ink shadow-2xl">
        {/* Ticket Header */}
        <header className="shrink-0 bg-contrast px-6 pt-6 pb-5 text-on-contrast">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="badge-mono text-[#FFB089]">BOM → {pkg.code} • BESPOKE PASS</p>
              <h2 id="drawer-title" className="mt-1 font-display text-3xl font-semibold leading-none text-on-contrast">
                Your boarding pass
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close boarding pass"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-on-contrast transition-colors hover:border-white/40 hover:bg-white/10"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-5 grid grid-cols-4 gap-3">
            <div>
              <dt className="text-[0.68rem] text-on-contrast-muted">From</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold">BOM</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] text-on-contrast-muted">To</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold">{pkg.code}</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] text-on-contrast-muted">Depart</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold tnum">{fmtPassDate(quoteState.date)}</dd>
            </div>
            <div>
              <dt className="text-[0.68rem] text-on-contrast-muted">Guests</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold tnum">{calc.guests}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-on-contrast-muted">
            Passenger{' '}
            <span className="ml-1.5 font-semibold text-on-contrast">
              {quoteState.name.trim() || 'Guest of Majestic Tour'}
            </span>
          </p>
        </header>

        <div
          className="perforation shrink-0"
          aria-hidden="true"
          style={{ background: 'linear-gradient(var(--contrast) 0 50%, var(--bg) 50% 100%)' }}
        />

        {/* Scrollable Builder Form */}
        <form
          ref={bodyRef}
          onSubmit={(e) => e.preventDefault()}
          data-lenis-prevent
          noValidate
          className="flex-1 overflow-y-auto overscroll-contain px-6 pt-2 pb-6"
        >
          <fieldset className="mb-7 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">Tour</legend>
            <label htmlFor="q-tour" className="mb-1.5 block text-xs font-semibold text-muted">
              Selected tour or base package
            </label>
            <select
              id="q-tour"
              value={quoteState.tourId}
              onChange={(e) => setQuoteState((p) => ({ ...p, tourId: e.target.value }))}
              className="field cursor-pointer"
            >
              {REGIONS.map((r) => (
                <optgroup key={r.id} label={r.name}>
                  {TOURS.filter((t) => t.region === r.id).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({formatINR(t.priceINR)})
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label="The Grand Corridor">
                {STOP_PACKAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({formatINR(s.priceINR)})
                  </option>
                ))}
                <option value="corridor-full">
                  The Grand Corridor, Mumbai to Kashmir ({formatINR(62000)})
                </option>
              </optgroup>
              <optgroup label="Bespoke">
                <option value="custom-circuit">Custom Multi-Region Circuit (from ₹45,000)</option>
              </optgroup>
            </select>
            <p className="mt-2 text-xs text-muted">
              {plural(pkg.days, 'day', 'days')} packaged · {formatINR(pkg.priceINR)} per adult.
            </p>
          </fieldset>

          <fieldset className="mb-7 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">Signature adventures</legend>
            <div className="grid gap-2">
              {ADVENTURES.map((a) => {
                const checked = quoteState.adventures.has(a.id);
                return (
                  <label
                    key={a.id}
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-line-strong'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSetField('adventures', a.id)}
                        className="size-4 accent-[var(--accent)]"
                      />
                      <span className="text-sm font-medium text-ink">{a.title}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted tnum">
                      {formatINR(a.priceINR)}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted">Priced per guest, children included.</p>
          </fieldset>

          <fieldset className="mb-7 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">Travel dates</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="q-date" className="mb-1.5 block text-xs font-semibold text-muted">
                  Departure date
                </label>
                <input
                  id="q-date"
                  type="date"
                  min={todayISO}
                  value={quoteState.date}
                  onChange={(e) => setQuoteState((p) => ({ ...p, date: e.target.value }))}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="q-length" className="mb-1.5 block text-xs font-semibold text-muted">
                  Trip length
                </label>
                <select
                  id="q-length"
                  value={quoteState.extraNights}
                  onChange={(e) => setQuoteState((p) => ({ ...p, extraNights: Number(e.target.value) }))}
                  className="field cursor-pointer"
                >
                  <option value={0}>Package length</option>
                  <option value={1}>+1 extra night</option>
                  <option value={2}>+2 extra nights</option>
                  <option value={3}>+3 extra nights</option>
                </select>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">
              {calc.depDate
                ? `${plural(calc.totalDays, 'day', 'days')}${
                    calc.totalDays > 1 ? `, returning ${fmtLongDate(calc.retDate)}` : ', back same evening'
                  }.${calc.festive ? ' Festive-season departures carry a 12% supplement.' : ''}`
                : 'Choose a departure date to calculate your return.'}
            </p>
          </fieldset>

          <fieldset className="mb-7 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">Travelers</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="q-adults" className="mb-1.5 block text-xs font-semibold text-muted">
                  Adults
                </label>
                <div className="grid grid-cols-[44px_1fr_44px] gap-1.5">
                  <button
                    type="button"
                    aria-label="Remove one adult"
                    disabled={quoteState.adults <= 1}
                    onClick={() =>
                      setQuoteState((p) => ({ ...p, adults: Math.max(1, p.adults - 1) }))
                    }
                    className="grid h-11 cursor-pointer place-items-center rounded-xl border border-line-strong bg-surface text-ink hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <input
                    id="q-adults"
                    type="number"
                    min={1}
                    max={12}
                    value={quoteState.adults}
                    onChange={(e) =>
                      setQuoteState((p) => ({
                        ...p,
                        adults: Math.min(12, Math.max(1, Number(e.target.value) || 1)),
                      }))
                    }
                    className="field text-center font-mono font-semibold tnum"
                  />
                  <button
                    type="button"
                    aria-label="Add one adult"
                    disabled={quoteState.adults >= 12}
                    onClick={() =>
                      setQuoteState((p) => ({ ...p, adults: Math.min(12, p.adults + 1) }))
                    }
                    className="grid h-11 cursor-pointer place-items-center rounded-xl border border-line-strong bg-surface text-ink hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="q-children" className="mb-1.5 block text-xs font-semibold text-muted">
                  Children (under 12, 50% off)
                </label>
                <div className="grid grid-cols-[44px_1fr_44px] gap-1.5">
                  <button
                    type="button"
                    aria-label="Remove one child"
                    disabled={quoteState.children <= 0}
                    onClick={() =>
                      setQuoteState((p) => ({ ...p, children: Math.max(0, p.children - 1) }))
                    }
                    className="grid h-11 cursor-pointer place-items-center rounded-xl border border-line-strong bg-surface text-ink hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <input
                    id="q-children"
                    type="number"
                    min={0}
                    max={8}
                    value={quoteState.children}
                    onChange={(e) =>
                      setQuoteState((p) => ({
                        ...p,
                        children: Math.min(8, Math.max(0, Number(e.target.value) || 0)),
                      }))
                    }
                    className="field text-center font-mono font-semibold tnum"
                  />
                  <button
                    type="button"
                    aria-label="Add one child"
                    disabled={quoteState.children >= 8}
                    onClick={() =>
                      setQuoteState((p) => ({ ...p, children: Math.min(8, p.children + 1) }))
                    }
                    className="grid h-11 cursor-pointer place-items-center rounded-xl border border-line-strong bg-surface text-ink hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </fieldset>

          <fieldset className="mb-7 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">Language &amp; concierge</legend>
            <label htmlFor="q-language" className="mb-1.5 block text-xs font-semibold text-muted">
              Preferred guide language
            </label>
            <select
              id="q-language"
              value={quoteState.language}
              onChange={(e) => setQuoteState((p) => ({ ...p, language: e.target.value }))}
              className="field cursor-pointer"
            >
              <option>English</option>
              <option>French</option>
              <option>Japanese</option>
              <option>Spanish</option>
            </select>

            <div className="mt-3 grid gap-2">
              {CONCIERGE_ADDONS.map((c) => {
                const checked = quoteState.addons.has(c.id);
                return (
                  <label
                    key={c.id}
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-line-strong'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSetField('addons', c.id)}
                        className="size-4 accent-[var(--accent)]"
                      />
                      <span className="text-sm font-medium text-ink">{c.label}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted tnum">
                      {c.priceINR === 0 ? 'Included' : formatINR(c.priceINR)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mb-6 border-0 p-0">
            <legend className="mb-3 font-display text-2xl font-semibold text-ink">
              About you <span className="font-sans text-sm font-normal text-muted">(optional)</span>
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="q-name" className="mb-1.5 block text-xs font-semibold text-muted">
                  Name
                </label>
                <input
                  id="q-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Aanya Mehta"
                  value={quoteState.name}
                  onChange={(e) => setQuoteState((p) => ({ ...p, name: e.target.value }))}
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="q-email" className="mb-1.5 block text-xs font-semibold text-muted">
                  Email
                </label>
                <input
                  id="q-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={emailError ? 'true' : 'false'}
                  aria-describedby={emailError ? 'q-email-error' : undefined}
                  value={quoteState.email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuoteState((p) => ({ ...p, email: val }));
                    if (emailError && (!val.trim() || EMAIL_RE.test(val.trim()))) setEmailError(false);
                  }}
                  onBlur={() => {
                    const v = quoteState.email.trim();
                    setEmailError(Boolean(v) && !EMAIL_RE.test(v));
                  }}
                  className="field"
                />
                {emailError && (
                  <p id="q-email-error" className="mt-1.5 text-xs font-medium text-[#C2341B] dark:text-[#FF7A5C]">
                    Enter an email like name@example.com, or leave it blank.
                  </p>
                )}
              </div>
            </div>
          </fieldset>

          <div className="perforation" aria-hidden="true" />

          {/* Fare Stub & WhatsApp Preview */}
          <section aria-labelledby="stub-title" className="pt-2">
            <h3 id="stub-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              Fare breakdown
            </h3>
            <dl className="mt-2 divide-y divide-line text-sm">
              {calc.lines.map((l) => (
                <div key={l.label} className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-muted">{l.label}</dt>
                  <dd className="font-mono font-medium text-ink tnum">{l.text || formatINR(l.value)}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 py-2.5 font-semibold">
                <dt className="text-ink">Estimated total</dt>
                <dd className="font-mono text-ink tnum">{formatINR(calc.total)}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <h3 id="preview-title" className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                WhatsApp preview ({CONTACT.phoneDisplay})
              </h3>
              <pre
                aria-labelledby="preview-title"
                tabIndex={0}
                className="mt-2 max-h-56 overflow-auto rounded-2xl rounded-bl-sm border border-line bg-elevated p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-ink"
              >
                {whatsappText}
              </pre>
            </div>

            <div className="barcode mt-5 opacity-80" aria-hidden="true">
              {barcode.map((w, i) => (
                <span key={i} style={{ width: `${w}px`, flexGrow: i % 5 === 0 ? 1 : 0 }} />
              ))}
            </div>
          </section>
        </form>

        {/* Pinned Total & Actions */}
        <footer className="shrink-0 border-t border-line bg-surface px-6 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Estimated total</p>
            <div className="flex items-baseline gap-2.5">
              <p className="font-mono text-2xl font-semibold text-ink tnum" aria-live="polite">
                {formatINR(calc.total)}
              </p>
              <p className="font-mono text-xs text-muted tnum">≈ {formatUSD(calc.total)}</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1.35fr]">
            <LuxuryButton
              variant="outline"
              size="md"
              leadingIcon={copied ? Check : Copy}
              icon={null}
              onClick={handleCopy}
            >
              {copied ? 'Copied' : 'Copy Message'}
            </LuxuryButton>
            <LuxuryButton
              as="a"
              variant="primary"
              size="md"
              leadingIcon={Send}
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send on WhatsApp
            </LuxuryButton>
          </div>
          <p role="status" aria-live="polite" className="mt-1.5 min-h-[1rem] text-xs font-semibold text-accent-ink">
            {copied ? 'Inquiry copied to clipboard.' : ''}
          </p>
        </footer>
      </div>
    </dialog>
  );
}
