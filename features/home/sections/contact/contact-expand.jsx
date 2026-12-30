"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PageWrapper from "@/features/layout/page-wrapper";
import {
  ArrowUpRight,
  Check,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site"; // adjust to your config file

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- content ---------- */
export const CONTENT = {
  collapsed: {
    before: "Let’s build something",
    highlight: "great together.",
    text: "Tell us what you’re planning. We’ll help you work out the right mix.",
  },
  form: {
    before: "Start a",
    highlight: "project",
    text: "Tell us a little about what you’re building. We usually reply within one working day.",
  },
  services: ["Design", "Create", "Innovate", "Market", "Manage", "Deliver"],
};

/* ---------- shared styles ---------- */
const inputBase =
  "peer w-full border-0 border-b border-tertiary-100/30 bg-transparent px-0 pb-3 pt-6 text-base text-tertiary-50 outline-none transition-colors duration-300 placeholder-transparent focus:border-tertiary-500";

const labelBase =
  "pointer-events-none absolute left-0 top-6 origin-left -translate-y-5 scale-75 text-base text-tertiary-100/70 transition-all duration-300 " +
  "peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 " +
  "peer-focus:-translate-y-5 peer-focus:scale-75 peer-focus:text-tertiary-500";

const roundBtn =
  "flex h-24 w-24 items-center justify-center rounded-full bg-secondary-500 text-sm font-semibold tracking-wide text-primary-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4";

// on white, point the light text colours at dark theme colours
const LIGHT =
  "[--color-tertiary-50:var(--color-primary-900)] [--color-tertiary-100:var(--color-primary-500)] [--color-tertiary-500:var(--color-secondary-700)]";

const ICON_DOT =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-tertiary-100/30";
const CONTACT_LINK = "transition-colors hover:text-secondary-500";

/* ---------- form field ---------- */
function Field({
  label,
  name,
  type = "text",
  required = false,
  as = "input",
  options = [],
}) {
  const id = `contact-${name}`;

  return (
    <div data-item className="relative min-w-0">
      {as === "select" ? (
        <>
          <select
            id={id}
            name={name}
            required={required}
            defaultValue=""
            className={`${inputBase} peer cursor-pointer appearance-none pr-8`}
          >
            <option value="" disabled hidden />
            {options.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-primary-700 text-tertiary-50"
              >
                {option}
              </option>
            ))}
          </select>

          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-1 top-8 h-4 w-4 text-tertiary-100/70 transition-transform duration-300 peer-focus:rotate-180"
            fill="currentColor"
          >
            <path d="M5.5 7.5 10 12l4.5-4.5z" />
          </svg>

          <label
            htmlFor={id}
            className="pointer-events-none absolute left-0 top-6 origin-left translate-y-0 scale-100 text-base text-tertiary-100/70 transition-all duration-300 peer-focus:-translate-y-5 peer-focus:scale-75 peer-focus:text-tertiary-500 peer-valid:-translate-y-5 peer-valid:scale-75"
          >
            {label}
            {required && <span className="text-tertiary-500"> *</span>}
          </label>
        </>
      ) : as === "textarea" ? (
        <>
          <textarea
            id={id}
            name={name}
            required={required}
            placeholder=" "
            rows={1}
            className={`${inputBase} min-h-[3.75rem] resize-none overflow-y-auto leading-6`}
          />
          <label htmlFor={id} className={labelBase}>
            {label}
            {required && <span className="text-tertiary-500"> *</span>}
          </label>
        </>
      ) : (
        <>
          <input
            id={id}
            name={name}
            type={type}
            required={required}
            placeholder=" "
            autoComplete="off"
            className={inputBase}
          />
          <label htmlFor={id} className={labelBase}>
            {label}
            {required && <span className="text-tertiary-500"> *</span>}
          </label>
        </>
      )}
    </div>
  );
}

/* measure a hidden panel's natural height without showing it */
const measure = (el) => {
  const prev = el.style.cssText;
  el.style.cssText =
    "position:absolute;left:0;right:0;top:0;visibility:hidden;";
  const h = el.offsetHeight;
  el.style.cssText = prev;
  return h;
};

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- section ---------- */
// alwaysOpen: show the form straight away, with no expand or close
export default function ContactExpand({ onSubmit, alwaysOpen = false }) {
  const root = useRef(null);
  const cardRef = useRef(null);
  const collapsedRef = useRef(null);
  const expandedRef = useRef(null);
  const expandBtn = useRef(null);
  const closeBtn = useRef(null);

  const busy = useRef(false);
  const openRef = useRef(false); // stays false when alwaysOpen, so Escape does nothing
  const closeFnRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const { contextSafe } = useGSAP(
    () => {
      if (closeBtn.current) {
        gsap.set(closeBtn.current, {
          xPercent: -50,
          scale: 0,
          opacity: 0,
          pointerEvents: "none",
        });
      }

      if (prefersReduced()) return;

      gsap.from(root.current.querySelector("[data-shell]"), {
        y: 48,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  const openPanel = contextSafe(() => {
    if (busy.current || openRef.current) return;
    busy.current = true;
    openRef.current = true;
    setOpen(true);

    const k = prefersReduced() ? 0 : 1;
    const card = cardRef.current;
    const c = collapsedRef.current;
    const e = expandedRef.current;
    const items = e.querySelectorAll("[data-item]");

    const h0 = card.offsetHeight;
    const h1 = measure(e);
    gsap.set(card, { height: h0 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(card, { height: "auto" });
          busy.current = false;
          e.querySelector("input")?.focus({ preventScroll: true });
          ScrollTrigger.refresh();
        },
      })
      .to(c, { opacity: 0, y: -24, duration: 0.35 * k, ease: "power2.in" })
      .add(() => {
        c.style.display = "none";
        e.style.display = "";
        gsap.set(items, { opacity: 0, y: 28 });
      })
      .to(card, { height: h1, duration: 0.9 * k, ease: "power3.inOut" })
      .to(
        items,
        {
          opacity: 1,
          y: 0,
          duration: 0.6 * k,
          ease: "power3.out",
          stagger: 0.05 * k,
        },
        "<0.25",
      )
      .to(
        closeBtn.current,
        {
          opacity: 1,
          scale: 1,
          pointerEvents: "auto",
          duration: 0.5 * k,
          ease: "back.out(1.7)",
        },
        "<0.2",
      );
  });

  const closePanel = contextSafe(() => {
    if (busy.current || !openRef.current) return;
    busy.current = true;
    openRef.current = false;
    setOpen(false);

    const k = prefersReduced() ? 0 : 1;
    const card = cardRef.current;
    const c = collapsedRef.current;
    const e = expandedRef.current;
    const items = e.querySelectorAll("[data-item]");

    const h0 = card.offsetHeight;
    const h1 = measure(c);
    gsap.set(card, { height: h0 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(card, { height: "auto" });
          busy.current = false;
          setStatus((s) => (s === "sent" || s === "error" ? "idle" : s));
          expandBtn.current?.focus({ preventScroll: true });
          ScrollTrigger.refresh();
        },
      })
      .to(closeBtn.current, {
        opacity: 0,
        scale: 0,
        pointerEvents: "none",
        duration: 0.25 * k,
        ease: "power2.in",
      })
      .to(
        items,
        {
          opacity: 0,
          y: -16,
          duration: 0.3 * k,
          ease: "power2.in",
          stagger: { each: 0.02 * k, from: "end" },
        },
        "<",
      )
      .add(() => {
        e.style.display = "none";
        c.style.display = "";
        gsap.set(c, { opacity: 0, y: 24 });
      })
      .to(card, { height: h1, duration: 0.8 * k, ease: "power3.inOut" })
      .to(
        c,
        { opacity: 1, y: 0, duration: 0.6 * k, ease: "power3.out" },
        "<0.3",
      );
  });

  // Escape closes
  closeFnRef.current = closePanel;
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === "Escape" && openRef.current) closeFnRef.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (status === "sending") return;
    const form = ev.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      setStatus("sending");
      // connect your API route or server action through the onSubmit prop.
      // Without it, nothing is actually sent.
      if (onSubmit) await onSubmit(data);
      else await new Promise((r) => setTimeout(r, 900));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  const sendLabel =
    status === "sending"
      ? "Sending…"
      : status === "sent"
        ? "Sent — thank you!"
        : status === "error"
          ? "Failed — try again"
          : "Start a project";

  return (
    <PageWrapper className={alwaysOpen ? "bg-white !pt-0" : "bg-tertiary-50"}>
      <div ref={root}>
        {/* mb-12 leaves room for the Close button that hangs below the card */}
        <div data-shell className={`relative ${alwaysOpen ? "" : "mb-12"}`}>
          <div
            ref={cardRef}
            className={
              alwaysOpen
                ? "relative bg-white text-primary-900"
                : "relative overflow-hidden rounded-[2rem] bg-linear-to-br from-primary-700 via-primary-500 to-primary-800 text-tertiary-50 shadow-[0_40px_90px_-30px] shadow-primary-500/55"
            }
          >
            {!alwaysOpen && (
              <>
                <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-secondary-500/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-quaternary-500/25 blur-3xl" />
                <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-tertiary-100/15" />

                {/* brand pixel motif */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-7 top-7 hidden sm:block"
                >
                  <span className="absolute right-0 top-0 block h-3 w-3 bg-tertiary-500/45" />
                  <span className="absolute right-[1.1rem] top-[1.1rem] block h-2.5 w-2.5 bg-tertiary-500/30" />
                  <span className="absolute right-[2.1rem] top-[2.1rem] block h-2 w-2 bg-tertiary-500/20" />
                </div>
              </>
            )}

            {/* ---------- collapsed ---------- */}
            {!alwaysOpen && (
              <div
                ref={collapsedRef}
                className="relative z-10 flex flex-col items-center gap-8 px-7 py-12 text-center sm:px-12 sm:py-14 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:px-14 lg:py-16 lg:text-left"
              >
                <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-tertiary-50 sm:text-5xl lg:text-[clamp(2.6rem,3.6vw,3.5rem)]">
                  {CONTENT.collapsed.before} {CONTENT.collapsed.highlight}
                </h2>

                <div className="relative shrink-0 lg:justify-self-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-secondary-500/35 [animation-duration:2.6s] motion-reduce:animate-none" />
                  <button
                    ref={expandBtn}
                    type="button"
                    onClick={openPanel}
                    aria-expanded={open}
                    aria-controls="contact-form-panel"
                    className={`${roundBtn} relative shadow-[0_16px_40px_-12px] shadow-primary-950/50 transition-transform duration-300 hover:scale-110 focus-visible:outline-tertiary-50 active:scale-95 sm:h-28 sm:w-28`}
                  >
                    Expand
                  </button>
                </div>

                <p className="max-w-sm text-base leading-relaxed text-tertiary-100/80 sm:text-lg lg:justify-self-end">
                  {CONTENT.collapsed.text}
                </p>
              </div>
            )}

            {/* ---------- expanded ---------- */}
            <div
              ref={expandedRef}
              id="contact-form-panel"
              style={{ display: alwaysOpen ? undefined : "none" }}
              className={`relative z-10 ${alwaysOpen ? "pb-12 pt-0 md:pb-20" : "px-7 pb-24 pt-12 sm:px-12 md:px-14 md:pb-28 md:pt-16"}`}
            >
              <div className="grid gap-10 md:grid-cols-5 md:gap-16">
                <div
                  data-item
                  className={`md:col-span-2 ${alwaysOpen ? LIGHT : ""}`}
                >
                  <h2 className="text-5xl font-semibold leading-[1.02] tracking-tight text-tertiary-50 md:text-6xl lg:text-7xl">
                    {CONTENT.form.before} {CONTENT.form.highlight}
                  </h2>
                  <p className="mt-6 max-w-sm text-base leading-relaxed text-tertiary-100/75">
                    {CONTENT.form.text}
                  </p>
                  <address className="mt-8 space-y-4 text-base not-italic text-tertiary-50">
                    <div className="flex items-start gap-4">
                      <span aria-hidden="true" className={ICON_DOT}>
                        <Mail className="h-4 w-4" />
                      </span>
                      <a
                        href={`mailto:${SITE_CONFIG.contact.email}`}
                        className={`${CONTACT_LINK} min-w-0 break-words pt-2`}
                      >
                        {SITE_CONFIG.contact.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className={`${ICON_DOT} shrink-0`}
                      >
                        <Phone className="h-4 w-4" />
                      </span>

                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1">
                        {SITE_CONFIG.contact.mobileNumbers.map((number, i) => (
                          <span key={number} className="whitespace-nowrap">
                            <a
                              href={`tel:${number.replace(/\s/g, "")}`}
                              className={CONTACT_LINK}
                            >
                              {number}
                            </a>
                            {i < SITE_CONFIG.contact.mobileNumbers.length - 1 &&
                              ","}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <span aria-hidden="true" className={ICON_DOT}>
                        <MapPin className="h-4 w-4" />
                      </span>
                      <a
                        href={SITE_CONFIG.address.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${CONTACT_LINK} max-w-xs pt-2 leading-relaxed`}
                      >
                        {SITE_CONFIG.address.full}
                      </a>
                    </div>
                  </address>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-6 md:col-span-3"
                >
                  <div
                    className={`grid gap-x-8 gap-y-7 sm:grid-cols-2 ${alwaysOpen ? `${LIGHT} [&_option]:bg-white` : ""}`}
                  >
                    <Field label="Name" name="name" required />
                    <Field label="Business name" name="businessName" />
                    <Field label="Phone" name="phone" type="tel" />
                    <Field label="Email" name="email" type="email" required />
                    <Field
                      label="What do you need?"
                      name="service"
                      as="select"
                      options={CONTENT.services}
                      required
                    />
                    <Field
                      label="Message"
                      name="message"
                      as="textarea"
                      required
                    />
                  </div>

                  <label
                    data-item
                    className={`group flex cursor-pointer items-center gap-3 pt-2 text-sm leading-relaxed text-tertiary-100/75 transition-colors duration-200 hover:text-tertiary-50 ${alwaysOpen ? LIGHT : ""}`}
                  >
                    <span className="relative flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        name="consent"
                        required
                        className="peer h-[18px] w-[18px] cursor-pointer appearance-none rounded-[4px] border border-secondary-500/60 bg-secondary-500/5 transition-all duration-200 checked:border-secondary-500 checked:bg-secondary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500"
                      />

                      <Check
                        size={13}
                        strokeWidth={3}
                        className="pointer-events-none absolute text-primary-900 opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
                      />
                    </span>

                    <span>
                      I agree to the processing of my personal data in
                      accordance with the{" "}
                      <a
                        href="/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="font-medium text-tertiary-50 underline decoration-tertiary-100/40 underline-offset-4 transition-colors hover:text-secondary-500 hover:decoration-secondary-500"
                      >
                        privacy policy
                      </a>
                      .
                    </span>
                  </label>

                  <div data-item className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="btn btn-layered btn-secondary"
                    >
                      <span>{sendLabel}</span>

                      {status === "sending" ? (
                        <LoaderCircle className="btn-arrow h-5 w-5 animate-spin" />
                      ) : (
                        <ArrowUpRight className="btn-arrow h-5 w-5" />
                      )}
                    </button>
                  </div>
                  <p aria-live="polite" className="sr-only">
                    {status === "sent" ? "Your request was sent." : ""}
                  </p>
                </form>
              </div>
            </div>
          </div>

          {/* close button sits on the bottom edge, outside the clipped card */}
          {!alwaysOpen && (
            <button
              ref={closeBtn}
              type="button"
              onClick={closePanel}
              aria-label="Close contact form"
              className={`${roundBtn} absolute -bottom-12 left-1/2 z-20 shadow-[0_16px_40px_-12px] shadow-primary-500/70 transition-[background-color] duration-300 hover:bg-secondary-400 focus-visible:outline-primary-500`}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
