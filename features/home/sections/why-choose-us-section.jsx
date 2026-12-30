"use client";

import { useRef } from "react";
import { Caprasimo } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const groovy = Caprasimo({ subsets: ["latin"], weight: "400" });

/* ---------- content: edit these ---------- */
// [title, text, number and title colour]
const REASONS = [
  [
    "Creative thinking",
    "Ideas shaped around your brand, not a template.",
    "text-secondary-600",
  ],
  [
    "Quality execution",
    "Care over every detail, on every platform.",
    "text-quaternary-800",
  ],
  [
    "Timely delivery",
    "Clear workflows that keep projects moving.",
    "text-secondary-700",
  ],
  [
    "Growth focus",
    "Every creative choice tied to a business goal.",
    "text-secondary-800",
  ],
  [
    "Versatile team",
    "Design, content, marketing and production together.",
    "text-quaternary-700",
  ],
  [
    "Long-term value",
    "Brands that stay relevant and memorable.",
    "text-primary-500",
  ],
];

const SCROLL_PER_CARD = 65; // screen-height % of scrolling per card
const SIDE_OPACITY = 0.8; // the two cards beside the centre one
const HOLD_PREVIOUS = false; // desktop: keep the section above still while this rises

export default function WhyChooseUsSection() {
  const wrap = useRef(null);
  const section = useRef(null);
  const bar = useRef(null);
  const cards = useRef([]);
  const last = REASONS.length - 1;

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
      id="why-choose-us"
      className="relative z-30 motion-safe:h-[var(--track)]"
      style={{ "--track": `calc(100lvh + ${last * SCROLL_PER_CARD}svh)` }}
    >
      <section
        ref={section}
        className="isolate flex flex-col items-center overflow-hidden bg-secondary-500 text-primary-800 motion-safe:sticky motion-safe:top-0 motion-safe:h-dvh motion-reduce:py-16"
      >
        {/* colour mesh: overlapping blurred clouds from the theme palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <span className="absolute -left-[20vmax] -top-[25vmax] size-[60vmax] rounded-full bg-quaternary-700 blur-[90px]" />
          <span className="absolute left-[22%] -top-[28vmax] size-[50vmax] rounded-full bg-secondary-600 blur-[90px]" />
          <span className="absolute -right-[18vmax] -top-[15vmax] size-[50vmax] rounded-full bg-secondary-700 blur-[90px]" />
          <span className="absolute -left-[12vmax] top-[30%] size-[38vmax] rounded-full bg-quaternary-400 blur-[80px]" />
          <span className="absolute left-[30%] top-[38%] size-[36vmax] rounded-full bg-secondary-400 blur-[80px]" />
          <span className="absolute -bottom-[25vmax] left-[5%] size-[50vmax] rounded-full bg-tertiary-500 blur-[90px]" />
          <span className="absolute -bottom-[22vmax] -right-[10vmax] size-[52vmax] rounded-full bg-tertiary-400 blur-[90px]" />
          <span className="absolute right-[4%] top-[35%] size-[28vmax] rounded-full bg-tertiary-600 blur-[80px]" />
        </div>

        <div className="relative mt-[7svh] w-full shrink-0 px-5">
          <h2
            className={`${groovy.className} text-center uppercase leading-none text-tertiary-50 text-balance text-[length:clamp(2.25rem,min(6vw,9svh),5.75rem)]`}
          >
            Why choose us
          </h2>
        </div>

        <ul className="relative my-[4svh] min-h-0 w-full flex-1 motion-reduce:mx-auto motion-reduce:grid motion-reduce:max-w-5xl motion-reduce:gap-4 motion-reduce:px-5 motion-reduce:md:grid-cols-2">
          {REASONS.map(([title, text, color], i) => (
            <li
              key={title}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className={`@container absolute inset-0 m-auto h-[min(94%,38rem)] w-[min(78vw,max(20rem,31vw))] rounded-[2rem] shadow-xl shadow-primary-900/20 will-change-[transform,opacity] max-md:h-[min(56svh,30rem)] motion-reduce:relative motion-reduce:inset-auto motion-reduce:h-96 motion-reduce:w-full bg-tertiary-50`}
            >
              {/* sizes use cqw, so every card keeps the same proportions at any width */}
              <div className="flex h-full flex-col p-[6.5cqw]">
                <div className={color}>
                  <span
                    aria-hidden="true"
                    className={`${groovy.className} block text-[length:min(22cqw,15svh)] leading-none tracking-tight`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {/* font set on the h3 itself, so global heading styles cannot replace it */}
                  <h3
                    className={`${groovy.className} mt-[3cqw] text-balance text-[length:min(9cqw,6svh)] uppercase leading-none`}
                  >
                    {title}
                  </h3>
                </div>
                <p className="mt-auto text-[length:clamp(1rem,4.4cqw,1.6rem)] font-medium leading-snug">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div
          aria-hidden="true"
          className="relative mb-[4svh] h-[3px] w-32 shrink-0 overflow-hidden rounded-full bg-tertiary-50/40 motion-reduce:hidden"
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
