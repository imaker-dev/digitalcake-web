"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* ---------- content: edit these ---------- */
const LEAD = "Made for brands of";
const ACCENT = "every flavour.";
const CAPTION =
  "Different industries, one goal: get you seen, remembered and chosen";

// files go in public/Images/industries/
const CARDS = [
  {
    label: "Healthcare & Pharma",
    file: "healthcare",
    alt: "Healthcare and pharmaceutical professionals",
  },
  {
    label: "Hospitality & Travel",
    file: "hospitality",
    alt: "Luxury hospitality and travel experience",
  },
  {
    label: "Real Estate",
    file: "real-estate",
    alt: "Modern residential and commercial properties",
  },
  {
    label: "Manufacturing",
    file: "manufacturing",
    alt: "Advanced manufacturing and industrial production",
  },
  {
    label: "Finance",
    file: "finance",
    alt: "Finance and business professionals",
  },
  {
    label: "Education",
    file: "education",
    alt: "Students learning in a modern classroom",
  },
  {
    label: "Government",
    file: "government",
    alt: "Government and public administration",
  },
  {
    label: "Retail & Lifestyle",
    file: "retail",
    alt: "Retail shopping and lifestyle products",
  },
  {
    label: "Events & Entertainment",
    file: "events",
    alt: "Live events and entertainment experience",
  },
  // ].map((card) => ({ ...card, src: `/Images/industries/${card.file}.webp` }));
].map((card) => ({ ...card, src: `/Images/test-card-1.webp` }));

/* ---------- motion tuning ---------- */
const START = 1; // centred card when scrolling starts
const END = CARDS.length - 2; // ...and when it ends
const SCROLL_LENGTH = 3; // screen-heights the cards stay pinned (higher = slower)
const C1 = 1.0465; // spacing between cards
const C2 = 0.0416;
const G1 = 0.0486; // outer cards get bigger
const G2 = 0.1815;
const TURN = 24.1; // degrees per step from the centre
const TURN_MAX = 58;
const PERSPECTIVE = 3.175; // smaller = stronger 3D

export default function IndustriesSection() {
  const wrap = useRef(null);
  const section = useRef(null);
  const heading = useRef(null);
  const bar = useRef(null);
  const cardRefs = useRef([]);
  const labelRefs = useRef([]);

  useGSAP(
    () => {
      const cards = cardRefs.current;
      const N = cards.length;
      // c = centred card, e = how far the sheet has risen (0 to 1), w = card width
      const s = { c: START, e: 0, w: 0 };

      const render = () => {
        const settle = 1 - Math.pow(1 - s.e, 3); // fast, then soft landing
        const dome = 1 - Math.pow(s.e, 3); // stays round, flattens at the end
        const spread = 1 + (1 - settle) * 0.22; // cards start apart, then gather
        const lift = (1 - settle) * window.innerHeight * 0.14;

        // rounded top on tablet and desktop only, flat on phones
        const wide = window.matchMedia("(min-width: 768px)").matches;
        const radius = wide ? `${30 * dome}% ${46 * dome}%` : "0px";
        section.current.style.borderTopLeftRadius = radius;
        section.current.style.borderTopRightRadius = radius;

        // soft shadow that appears with the dome, so nothing shows before scrolling
        const glow = wide ? Math.min(s.e * 4, 1) * dome : 0;
        section.current.style.boxShadow = glow
          ? `0 -24px 70px rgba(81,63,58,${0.14 * glow})`
          : "none";
        heading.current.style.transform = `translate3d(0,${lift * 0.45}px,0)`;

        cards.forEach((el, i) => {
          let o = i - s.c;
          o = ((((o + N / 2) % N) + N) % N) - N / 2; // loop the row
          const ao = Math.abs(o);
          const dir = Math.sign(o);
          const x = dir * s.w * (C1 * ao + C2 * ao * ao) * spread;
          const y = lift * (1 + Math.min(ao, 2) * 0.35);
          const scale = 1 + G1 * ao + G2 * ao * ao;
          const rot = -dir * Math.min(ao * TURN, TURN_MAX);
          el.style.transform = `translate3d(${x}px,${y}px,0) perspective(${PERSPECTIVE * s.w}px) rotateY(${rot}deg) scale(${scale})`;
          el.style.zIndex = String(Math.round(ao * 10));
          labelRefs.current[i].style.opacity = String(
            Math.max(0, 1 - ao * 1.8),
          );
        });

        bar.current.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (s.c - START) / (END - START))})`;
      };

      const redraw = () => {
        s.w = cards[0].offsetWidth;
        render();
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        s.c = START;
        s.e = 0;
        redraw();
        ScrollTrigger.addEventListener("refresh", redraw);

        // 1. hold the hero still while this section slides over it
        const hero = wrap.current.previousElementSibling;
        if (hero) {
          ScrollTrigger.create({
            trigger: hero,
            start: "bottom bottom",
            endTrigger: wrap.current,
            end: "top top",
            pin: hero,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });
        }

        // 2. while rising: dome flattens, cards gather into place
        gsap.to(s, {
          e: 1,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: wrap.current,
            start: "clamp(top bottom)",
            end: "top top",
            scrub: true,
          },
        });

        // 3. only once it fills the screen: pin and move the cards
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section.current,
              start: "top top",
              end: () => `+=${window.innerHeight * SCROLL_LENGTH}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          .to(
            s,
            { c: END, duration: 1, ease: "sine.inOut", onUpdate: render },
            0.08,
          )
          .to({}, { duration: 0.08 }); // short rest before the page moves on

        return () => ScrollTrigger.removeEventListener("refresh", redraw);
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        s.c = (START + END) / 2;
        s.e = 1;
        redraw();
        window.addEventListener("resize", redraw);
        return () => window.removeEventListener("resize", redraw);
      });
    },
    { scope: wrap },
  );

  return (
    // starts just below the hero, so it stays hidden until you scroll
    <div ref={wrap} className="relative z-30">
      <section
        ref={section}
        className="relative flex h-svh min-h-[34rem] flex-col items-center justify-between overflow-hidden bg-paper text-primary-500 [--ar:1.25] [--card-w:clamp(10rem,56vw,17rem)] md:[--ar:0.72] md:[--card-w:clamp(15rem,21vw,27rem)]"
      >
        <h2
          ref={heading}
          className="relative z-20 mx-auto mt-[9svh] max-w-[min(85vw,60rem)] px-4 text-center text-[length:clamp(1.8rem,4.2vw,4.5rem)] font-bold uppercase leading-[1.02] tracking-tight"
        >
          {LEAD} <span className="text-secondary-500">{ACCENT}</span>
        </h2>

        <div className="relative z-10 w-full flex-1">
          {CARDS.map((card, i) => (
            <figure
              key={card.label}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="absolute inset-0 m-auto h-[calc(var(--card-w)*var(--ar))] w-[var(--card-w)] overflow-hidden rounded-[1.4rem] bg-tertiary-300 shadow-[0_30px_60px_-28px_rgba(81,63,58,.45)] will-change-transform [backface-visibility:hidden] md:rounded-[2rem]"
            >
              <Image
                src={card.src}
                alt={card.alt}
                fill
                sizes="(min-width: 768px) 40vw, 90vw"
                loading="eager"
                draggable={false}
                className="select-none object-cover"
              />
              <figcaption
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-900/60 to-transparent p-4 pt-10 text-sm font-bold tracking-wide text-paper md:p-5"
              >
                {card.label}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="relative z-20 mb-[6svh] flex flex-col items-center gap-4 px-6">
          <p className="max-w-[26rem] text-center text-[0.85rem] font-bold leading-snug sm:text-base">
            {CAPTION}
          </p>
          <div
            className="h-[3px] w-28 overflow-hidden rounded-full bg-primary-500/10"
            aria-hidden="true"
          >
            <div
              ref={bar}
              className="h-full origin-left rounded-full bg-secondary-500"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
