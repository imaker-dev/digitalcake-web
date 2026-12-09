'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- content + theme (single source of truth) ---------- */
const THEME = {
  card: 'linear-gradient(135deg, #2b2fa3 0%, #4a3bd8 48%, #7b3fe4 100%)',
  accent: '#ffc857', // buttons, highlighted words, focus lines
  accentInk: '#1a1240', // text on top of accent
  page: '#f8f9fb',
};

const CONTENT = {
  collapsed: {
    before: 'Looking for a',
    highlight: 'digital strategy?',
    text: 'Find out how to improve your digital strategy and reach your company’s business goals.',
  },
  form: {
    before: 'Start a',
    highlight: 'project',
    text: 'Tell us a little about what you’re building. We usually reply within one working day.',
    email: 'hello@yourdomain.com',
  },
  budgets: ['Under $5k', '$5k – $15k', '$15k – $50k', '$50k+'],
  services: ['Website / Web app', 'Branding & UI design', 'Digital marketing', 'Something else'],
};

/* ---------- small reusable pieces ---------- */
const inputBase =
  'peer w-full border-0 border-b border-white/30 bg-transparent px-0 pb-3 pt-6 text-base text-white outline-none transition-colors duration-300 placeholder-transparent focus:border-[var(--accent)]';

const labelBase =
  'pointer-events-none absolute left-0 top-6 origin-left -translate-y-5 scale-75 text-base text-white/70 transition-all duration-300 ' +
  'peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 ' +
  'peer-focus:-translate-y-5 peer-focus:scale-75 peer-focus:text-[var(--accent)]';

function Field({ label, name, type = 'text', required, as = 'input', options }) {
  const id = `contact-${name}`;

  return (
    <div data-item className="relative">
      {as === 'select' ? (
        <>
          <select
            id={id}
            name={name}
            required={required}
            defaultValue=""
            className={`${inputBase} cursor-pointer appearance-none pr-8 [&>option]:text-slate-900`}
          >
            <option value="" disabled hidden />
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-1 top-8 h-4 w-4 text-white/70"
            fill="currentColor"
          >
            <path d="M5.5 7.5 10 12l4.5-4.5z" />
          </svg>
        </>
      ) : as === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          required={required}
          placeholder=" "
          rows={3}
          className={`${inputBase} resize-none`}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          placeholder=" "
          autoComplete="off"
          className={inputBase}
        />
      )}
      <label htmlFor={id} className={labelBase}>
        {label}
        {required && <span className="text-[var(--accent)]"> *</span>}
      </label>
    </div>
  );
}

/* measure a hidden panel's natural height without showing it */
const measure = (el) => {
  const prev = el.style.cssText;
  // no "display" here on purpose: the panel keeps the display its classes give it
  el.style.cssText = 'position:absolute;left:0;right:0;top:0;visibility:hidden;';
  const h = el.offsetHeight;
  el.style.cssText = prev;
  return h;
};

const prefersReduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- section ---------- */
export default function ContactExpand({ onSubmit }) {
  const root = useRef(null);
  const cardRef = useRef(null);
  const collapsedRef = useRef(null);
  const expandedRef = useRef(null);
  const expandBtn = useRef(null);
  const closeBtn = useRef(null);

  const busy = useRef(false);
  const openRef = useRef(false);
  const closeFnRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const { contextSafe } = useGSAP(
    () => {
      gsap.set(closeBtn.current, {
        xPercent: -50,
        scale: 0,
        opacity: 0,
        pointerEvents: 'none',
      });

      if (prefersReduced()) return;

      gsap.from(root.current.querySelector('[data-shell]'), {
        y: 48,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 80%', once: true },
      });
    },
    { scope: root }
  );

  /* ---- open ---- */
  const openPanel = contextSafe(() => {
    if (busy.current || openRef.current) return;
    busy.current = true;
    openRef.current = true;
    setOpen(true);

    const k = prefersReduced() ? 0 : 1;
    const card = cardRef.current;
    const c = collapsedRef.current;
    const e = expandedRef.current;
    const items = e.querySelectorAll('[data-item]');

    const h0 = card.offsetHeight;
    const h1 = measure(e);
    gsap.set(card, { height: h0 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(card, { height: 'auto' });
          busy.current = false;
          e.querySelector('input')?.focus({ preventScroll: true });
        },
      })
      .to(c, { opacity: 0, y: -24, duration: 0.35 * k, ease: 'power2.in' })
      .add(() => {
        c.style.display = 'none';
        e.style.display = ''; // restore the class-defined display
        gsap.set(items, { opacity: 0, y: 28 });
      })
      .to(card, { height: h1, duration: 0.9 * k, ease: 'power3.inOut' })
      .to(
        items,
        { opacity: 1, y: 0, duration: 0.6 * k, ease: 'power3.out', stagger: 0.05 * k },
        '<0.25'
      )
      .to(
        closeBtn.current,
        {
          opacity: 1,
          scale: 1,
          pointerEvents: 'auto',
          duration: 0.5 * k,
          ease: 'back.out(1.7)',
        },
        '<0.2'
      );
  });

  /* ---- close ---- */
  const closePanel = contextSafe(() => {
    if (busy.current || !openRef.current) return;
    busy.current = true;
    openRef.current = false;
    setOpen(false);

    const k = prefersReduced() ? 0 : 1;
    const card = cardRef.current;
    const c = collapsedRef.current;
    const e = expandedRef.current;
    const items = e.querySelectorAll('[data-item]');

    const h0 = card.offsetHeight;
    const h1 = measure(c);
    gsap.set(card, { height: h0 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(card, { height: 'auto' });
          busy.current = false;
          expandBtn.current?.focus({ preventScroll: true });
        },
      })
      .to(closeBtn.current, {
        opacity: 0,
        scale: 0,
        pointerEvents: 'none',
        duration: 0.25 * k,
        ease: 'power2.in',
      })
      .to(
        items,
        {
          opacity: 0,
          y: -16,
          duration: 0.3 * k,
          ease: 'power2.in',
          stagger: { each: 0.02 * k, from: 'end' },
        },
        '<'
      )
      .add(() => {
        e.style.display = 'none';
        c.style.display = ''; // back to flex (title · button · text), not block
        gsap.set(c, { opacity: 0, y: 24 });
      })
      .to(card, { height: h1, duration: 0.8 * k, ease: 'power3.inOut' })
      .to(c, { opacity: 1, y: 0, duration: 0.6 * k, ease: 'power3.out' }, '<0.3');
  });

  // Escape closes
  closeFnRef.current = closePanel;
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === 'Escape' && openRef.current) closeFnRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---- submit ---- */
  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (status === 'sending') return;
    const form = ev.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      setStatus('sending');
      // wire this to your API route / server action via the onSubmit prop
      if (onSubmit) await onSubmit(data);
      else await new Promise((r) => setTimeout(r, 900));
      setStatus('sent');
      form.reset();
    } catch {
      setStatus('error');
    }
  };

  const sendLabel =
    status === 'sending'
      ? 'Sending…'
      : status === 'sent'
        ? 'Sent — thank you!'
        : status === 'error'
          ? 'Failed — try again'
          : 'Send request';

  return (
    <section
      ref={root}
      style={{
        '--accent': THEME.accent,
        '--accent-ink': THEME.accentInk,
        backgroundColor: THEME.page,
      }}
      className="px-4 pb-28 pt-16 sm:px-6 md:pt-24"
    >
      <div data-shell className="relative mx-auto max-w-6xl">
        <div
          ref={cardRef}
          style={{ background: THEME.card }}
          className="relative overflow-hidden rounded-[2rem] text-white shadow-[0_40px_90px_-30px_rgba(74,59,216,0.6)]"
        >
          {/* ambient light */}
          <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-pink-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/20" />

          {/* ---------- collapsed: title left · button center · text right ---------- */}
          <div
            ref={collapsedRef}
            className="relative z-10 flex flex-col gap-8 px-7 py-12 sm:px-12 md:flex-row md:items-center md:gap-10 md:px-14 md:py-16"
          >
            <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl md:flex-1 lg:text-6xl">
              {CONTENT.collapsed.before}{' '}
              <span className="text-[var(--accent)]">{CONTENT.collapsed.highlight}</span>
            </h2>

            <div className="relative shrink-0 self-start md:self-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/25 [animation-duration:2.6s]" />
              <button
                ref={expandBtn}
                type="button"
                onClick={openPanel}
                aria-expanded={open}
                aria-controls="contact-form-panel"
                className="relative flex h-28 w-28 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold tracking-wide text-[var(--accent-ink)] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-95"
              >
                Expand
              </button>
            </div>

            <p className="max-w-sm text-lg leading-relaxed text-white/80 md:flex-1 md:justify-self-end">
              {CONTENT.collapsed.text}
            </p>
          </div>

          {/* ---------- expanded ---------- */}
          <div
            ref={expandedRef}
            id="contact-form-panel"
            style={{ display: 'none' }}
            className="relative z-10 px-7 pb-24 pt-12 sm:px-12 md:px-14 md:pb-28 md:pt-16"
          >
            <div className="grid gap-10 md:grid-cols-5 md:gap-16">
              <div data-item className="md:col-span-2">
                <h2 className="text-5xl font-semibold leading-[1.02] tracking-tight text-white md:text-6xl lg:text-7xl">
                  {CONTENT.form.before}{' '}
                  <span className="text-[var(--accent)]">{CONTENT.form.highlight}</span>
                </h2>
                <p className="mt-6 max-w-sm text-base leading-relaxed text-white/75">
                  {CONTENT.form.text}
                </p>
                <a
                  href={`mailto:${CONTENT.form.email}`}
                  className="mt-8 inline-block border-b border-white/40 pb-1 text-base text-white transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  {CONTENT.form.email}
                </a>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 md:col-span-3">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Name" name="name" required />
                  <Field label="Company" name="company" />
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Email" name="email" type="email" required />
                  <Field label="Phone" name="phone" type="tel" />
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Service" name="service" as="select" options={CONTENT.services} />
                  <Field label="Budget" name="budget" as="select" options={CONTENT.budgets} />
                </div>
                <Field label="How can we help you?" name="message" as="textarea" required />

                <label
                  data-item
                  className="flex cursor-pointer items-start gap-3 pt-2 text-sm text-white/75"
                >
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-white/40 bg-transparent accent-[var(--accent)]"
                  />
                  <span>
                    I agree to the processing of my personal data in accordance with the privacy
                    policy.
                  </span>
                </label>

                <div data-item className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="rounded-full bg-[var(--accent)] px-9 py-3.5 text-base font-semibold text-[var(--accent-ink)] shadow-[0_12px_30px_-12px_rgba(0,0,0,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
                  >
                    {sendLabel}
                  </button>
                </div>
                <p aria-live="polite" className="sr-only">
                  {status === 'sent' ? 'Your request was sent.' : ''}
                </p>
              </form>
            </div>
          </div>
        </div>

        {/* close button — sits on the bottom edge, outside the clipped card */}
        <button
          ref={closeBtn}
          type="button"
          onClick={closePanel}
          aria-label="Close contact form"
          className="absolute -bottom-12 left-1/2 z-20 flex h-24 w-24 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold tracking-wide text-[var(--accent-ink)] shadow-[0_16px_40px_-12px_rgba(74,59,216,0.7)] transition-[filter] duration-300 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
        >
          Close
        </button>
      </div>
    </section>
  );
}