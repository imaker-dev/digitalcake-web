"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* ---------- content: edit these ---------- */
const STEPS = [
  [
    "Discover",
    "We learn your brand, audience and goals.",
    "text-secondary-700",
  ],
  [
    "Strategize",
    "We plan content, campaigns and a growth roadmap.",
    "text-quaternary-800",
  ],
  [
    "Design",
    "We shape identity, graphics, UI and creatives.",
    "text-tertiary-800",
  ],
  ["Create", "We shoot, write and produce.", "text-secondary-600"],
  [
    "Promote",
    "We run Meta Ads, Google Ads, SEO and performance campaigns.",
    "text-primary-500",
  ],
  ["Grow", "We track, optimize and scale.", "text-quaternary-950"],
];

const SCROLL_PER_STEP = 65; // screen-height % of scrolling per card
const SIDE_OPACITY = 0.68; // the two cards beside the centre one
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
        {
          motion: "(prefers-reduced-motion: no-preference)",
          wide: "(min-width: 768px)",
        },
        ({ conditions: { motion, wide } }) => {
          if (!motion) return;

          const s = { p: 0 };
          let w = 0;

          const render = () => {
            cards.current.forEach((el, i) => {
              const o = i - s.p;
              const ao = Math.abs(o);
              // solid in the middle, soft at the sides, gone beyond that (3 cards at most)
              const t = gsap.utils.clamp(0, 1, (ao - 0.15) / 0.85);
              let alpha = 1 - t * (1 - SIDE_OPACITY);
              // passed cards fade out sooner than upcoming ones arrive
              if (ao > 1)
                alpha =
                  SIDE_OPACITY *
                  gsap.utils.clamp(0, 1, 1 - (ao - 1) / (o < 0 ? 0.35 : 0.45));

              el.style.transform = `translate3d(${o * w * 1.1}px,${Math.min(o * o, 4) * w * 0.07}px,0) rotate(${o * 8}deg) scale(${1 - Math.min(ao, 1) * 0.04})`;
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
              scrollTrigger: {
                trigger: wrap.current,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.3,
              },
            })
            .to(
              s,
              { p: last, duration: 1, ease: "none", onUpdate: render },
              0.04,
            )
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
              const k = 1 - Math.pow(self.progress, 4);
              section.current.style.borderTopLeftRadius = `${26 * k}% ${52 * k}%`;
              section.current.style.borderTopRightRadius = `${26 * k}% ${52 * k}%`;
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
      className="relative z-30 max-md:bg-secondary-600 motion-safe:h-[var(--track)]"
      style={{ "--track": `calc(100lvh + ${last * SCROLL_PER_STEP}svh)` }}
    >
      <section
        ref={section}
        className="flex flex-col items-center isolate overflow-hidden bg-secondary-600 text-tertiary-50 motion-safe:sticky motion-safe:top-0 motion-safe:h-dvh motion-reduce:py-16"
      >
        {/* colour mesh: deeper behind the title, warm and light below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="absolute -left-[25vmax] -top-[30vmax] size-[75vmax] bg-radial from-quaternary-700 to-transparent to-70%" />
          <div className="absolute -top-[40vmax] left-[25%] size-[75vmax] bg-radial from-secondary-800 to-transparent to-70%" />
          <div className="absolute -right-[25vmax] -top-[20vmax] size-[70vmax] bg-radial from-secondary-700 to-transparent to-70%" />
          <div className="absolute -bottom-[35vmax] -left-[15vmax] size-[70vmax] bg-radial from-tertiary-500 to-transparent to-70%" />
          <div className="absolute -bottom-[45vmax] left-[30%] size-[70vmax] bg-radial from-secondary-400 to-transparent to-70%" />
          <div className="absolute -bottom-[30vmax] -right-[20vmax] size-[70vmax] bg-radial from-tertiary-400 to-transparent to-70%" />
        </div>

        <header className="relative mt-[7svh] shrink-0 px-5 text-center">
          <p className="inline-block rounded-full border border-tertiary-50/40 bg-tertiary-50/15 px-4 py-1.5 text-sm">
            How we work
          </p>
          <h2
            className="mx-auto mt-3 max-w-[68rem] text-balance text-[length:clamp(1.9rem,min(4.2vw,7.5svh),4.25rem)] font-bold leading-[1.05] tracking-tight text-tertiary-50"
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
              className="absolute inset-0 m-auto flex h-[min(94%,36rem)] w-[min(76vw,max(20rem,30vw))] flex-col rounded-3xl bg-tertiary-50 p-7 shadow-2xl shadow-primary-900/30 will-change-[transform,opacity] max-md:h-[min(52svh,30rem)] motion-reduce:relative motion-reduce:inset-auto motion-reduce:h-72 motion-reduce:w-full md:p-9"
            >
              <span
                className={`text-[length:clamp(3.5rem,min(8vw,13svh),7.5rem)] font-bold leading-none tracking-tight ${ink}`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3
                className={`mt-3 text-2xl font-bold uppercase leading-tight md:text-4xl ${ink}`}
              >
                {title}
              </h3>
              <p className="mt-auto text-base font-medium leading-snug text-primary-800 md:text-lg">
                {text}
              </p>
            </li>
          ))}
        </ol>

        <div
          aria-hidden="true"
          className="relative mb-[4svh] h-[3px] w-32 shrink-0 overflow-hidden rounded-full bg-tertiary-50/30 motion-reduce:hidden"
        >
          <div
            ref={bar}
            className="h-full origin-left rounded-full bg-tertiary-50"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </section>
    </div>
  );
}
