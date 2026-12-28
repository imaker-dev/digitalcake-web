"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* ---------- content: edit these ---------- */
const STEPS = [
  ["Discover", "We learn your brand, audience and goals.", "text-secondary-800"],
  ["Strategize", "We plan content, campaigns and a growth roadmap.", "text-primary-500"],
  ["Design", "We shape identity, graphics, UI and creatives.", "text-quaternary-900"],
  ["Create", "We shoot, write and produce.", "text-secondary-900"],
  ["Promote", "We run Meta Ads, Google Ads, SEO and performance campaigns.", "text-tertiary-900"],
  ["Grow", "We track, optimize and scale.", "text-primary-700"],
];

const SCROLL_PER_STEP = 65; // screen-height % of scrolling per card
const NEXT_OPACITY = 0.25; // upcoming card
const PREVIOUS_OPACITY = 0.14; // passed card
const HOLD_PREVIOUS = true; // desktop: keep the section above still while this rises

export default function HowWeWorkSection() {
  const wrap = useRef(null);
  const section = useRef(null);
  const bar = useRef(null);
  const cards = useRef([]);
  const last = STEPS.length - 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" },
        ({ conditions: { motion, wide } }) => {
          if (!motion) return;

          const s = { p: 0 };
          let w = 0;

          const render = () => {
            cards.current.forEach((el, i) => {
              const o = i - s.p;
              const ao = Math.abs(o);
              const side = o < 0 ? PREVIOUS_OPACITY : NEXT_OPACITY;

              // solid in the middle, ghost at the sides, gone beyond that (3 cards at most)
              const t = gsap.utils.clamp(0, 1, (ao - 0.1) / 0.8);
              let alpha = 1 - t * (1 - side);
              if (ao > 1) alpha = side * gsap.utils.clamp(0, 1, 1 - (ao - 1) / 0.45);

              el.style.transform = `translate3d(${o * w * 1.1}px,${Math.min(o * o, 4) * w * 0.07}px,0) rotate(${o * 7}deg) scale(${1 - Math.min(ao, 1) * 0.12})`;
              el.style.opacity = String(alpha);
              el.style.visibility = alpha > 0.01 ? "visible" : "hidden";
              el.style.zIndex = String(20 - Math.round(ao * 4));
            });
            bar.current.style.transform = `scaleX(${s.p / last})`;
          };

          const measure = () => {
            w = cards.current[0].offsetWidth;
            render();
          };
          measure();
          ScrollTrigger.addEventListener("refresh", measure);

          // the section is held by CSS sticky; GSAP only reads the scroll position
          gsap
            .timeline({
              scrollTrigger: { trigger: wrap.current, start: "top top", end: "bottom bottom", scrub: 0.3 },
            })
            .to(s, { p: last, duration: 1, ease: "none", onUpdate: render }, 0.04)
            .to({}, { duration: 0.04 });

          if (wide) {
            const previous = wrap.current.previousElementSibling;
            if (HOLD_PREVIOUS && previous) {
              ScrollTrigger.create({
                trigger: previous,
                start: "bottom bottom",
                endTrigger: wrap.current,
                end: "top top",
                pin: previous,
                pinSpacing: false,
              });
            }

            // rounded top that flattens as the section arrives
            const round = (self) => {
              const k = 1 - Math.pow(self.progress, 3);
              section.current.style.borderTopLeftRadius = `${30 * k}% ${46 * k}%`;
              section.current.style.borderTopRightRadius = `${30 * k}% ${46 * k}%`;
            };
            ScrollTrigger.create({
              trigger: wrap.current,
              start: "top bottom",
              end: "top top",
              onUpdate: round,
              onRefresh: round,
            });
          }

          return () => {
            ScrollTrigger.removeEventListener("refresh", measure);
            section.current.style.borderRadius = "";
          };
        },
      );
    },
    { scope: wrap },
  );

  return (
    // the tall wrapper reserves the scroll distance, so the next section cannot arrive early
    <div
      ref={wrap}
      id="how-we-work"
      className="relative z-30 max-md:bg-primary-900 motion-safe:h-[var(--track)]"
      style={{ "--track": `calc(100lvh + ${last * SCROLL_PER_STEP}svh)` }}
    >
      <section
        ref={section}
        className="flex flex-col items-center overflow-hidden bg-primary-900 text-tertiary-100 motion-safe:sticky motion-safe:top-0 motion-safe:h-dvh motion-reduce:py-16"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_45%_at_50%_110%,color-mix(in_srgb,var(--color-secondary-700)_45%,transparent),transparent)]" />

        <header className="relative mt-[7svh] shrink-0 px-5 text-center">
          <p className="inline-block rounded-full border border-secondary-500/40 px-4 py-1.5 text-sm text-secondary-400">
            How we work
          </p>
          <h2
            className="mx-auto mt-3 max-w-[68rem] text-balance text-[length:clamp(1.9rem,min(4.2vw,7.5svh),4.25rem)] font-bold leading-[1.05] tracking-tight text-tertiary-100"
            style={{ textTransform: "uppercase" }}
          >
            From first chat to real growth.
          </h2>
        </header>

        <ol className="relative my-[4svh] min-h-0 w-full flex-1 motion-reduce:mx-auto motion-reduce:grid motion-reduce:max-w-5xl motion-reduce:gap-4 motion-reduce:px-5 motion-reduce:md:grid-cols-2">
          {STEPS.map(([title, text, ink], i) => (
            <li
              key={title}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className="absolute inset-0 m-auto flex h-[min(92%,32rem)] w-[min(76vw,30rem)] flex-col rounded-[1.75rem] bg-tertiary-50 p-7 shadow-[0_40px_80px_-35px_rgba(0,0,0,.6)] will-change-[transform,opacity] motion-reduce:relative motion-reduce:inset-auto motion-reduce:h-72 motion-reduce:w-full md:p-9"
            >
              <span className={`text-[length:clamp(3.5rem,min(8vw,13svh),7.5rem)] font-bold leading-none tracking-tight ${ink}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className={`mt-3 text-2xl font-bold uppercase leading-tight md:text-4xl ${ink}`}>{title}</h3>
              <p className="mt-auto text-base font-medium leading-snug text-primary-800 md:text-lg">{text}</p>
            </li>
          ))}
        </ol>

        <div aria-hidden="true" className="relative mb-[4svh] h-[3px] w-32 shrink-0 overflow-hidden rounded-full bg-tertiary-100/15 motion-reduce:hidden">
          <div ref={bar} className="h-full origin-left rounded-full bg-secondary-500" style={{ transform: "scaleX(0)" }} />
        </div>
      </section>
    </div>
  );
}