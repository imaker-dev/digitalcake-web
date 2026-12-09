"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* ---------- content: edit these ---------- */
const LEAD = "Made for the moments that matter.";
const ACCENT = "Built for staying locked in to your own thing.";
const CAPTION =
  "You don't plan your best moments. You show up, and we help you stay in them.";

// Seven cards. Put your images in /public/cards (landscape on desktop, cropped to portrait on phones).
const CARDS = [
  {
    src: "/Images/test-card-1.webp",
    alt: "Gamer celebrating a win",
    label: "Gamers",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Friends on a road trip",
    label: "Road trips",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Skater mid-trick",
    label: "Skaters",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Student at a lecture",
    label: "Students",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Friends at a party",
    label: "Nights out",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Creator at work",
    label: "Creators",
  },
  {
    src: "/Images/test-card-1.webp",
    alt: "Runner at sunrise",
    label: "Athletes",
  },
];

/* ---------- motion tuning ----------
   These numbers were fitted to the reference screenshots (about 24px between neighbouring
   cards, neighbours ~20% bigger than the centre card, outer cards cropped by the screen edge).
   Every card has its own perspective, and the row loops so both sides are always full. */
const START = 1; // which card is centred when the scroll starts
const END = CARDS.length - 2; // ...and when it ends
const SCROLL_LENGTH = 2.4; // how many screen-heights the section stays pinned
const C1 = 1.0465; // distance from the centre, in card widths: C1*o + C2*o²
const C2 = 0.0416;
const G1 = 0.0486; // size compared with the centre card: 1 + G1*o + G2*o²
const G2 = 0.1815;
const TURN = 24.1; // degrees each card turns per step away from the centre
const TURN_MAX = 58;
const PERSPECTIVE = 3.175; // per-card camera distance, in card widths (smaller = stronger 3D)

export default function ServicesSection() {
  const root = useRef(null);
  const stage = useRef(null);
  const bar = useRef(null);
  const cardRefs = useRef([]);
  const labelRefs = useRef([]);

  useGSAP(
    () => {
      const cards = cardRefs.current;
      const labels = labelRefs.current;
      const N = cards.length;
      const s = { c: START, w: 0 };

      const measure = () => {
        s.w = cards[0].offsetWidth;
      };

      // place every card for the current centre position `c`
      const render = () => {
        cards.forEach((el, i) => {
          let o = i - s.c;
          o = ((((o + N / 2) % N) + N) % N) - N / 2; // wrap round so the row loops
          const ao = Math.abs(o);
          const dir = Math.sign(o);
          const x = dir * s.w * (C1 * ao + C2 * ao * ao);
          const scale = 1 + G1 * ao + G2 * ao * ao;
          const rot = -dir * Math.min(ao * TURN, TURN_MAX);
          el.style.transform = `translate3d(${x}px,0,0) perspective(${PERSPECTIVE * s.w}px) rotateY(${rot}deg) scale(${scale})`;
          el.style.zIndex = String(Math.round(ao * 10)); // outer cards sit in front
          labels[i].style.opacity = String(Math.max(0, 1 - ao * 1.8));
        });
        bar.current.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (s.c - START) / (END - START))})`;
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        measure();
        render();
        gsap.to(s, {
          c: END,
          ease: "none",
          onUpdate: render,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * SCROLL_LENGTH}`,
            pin: true,
            scrub: 0.8, // smooth, slightly lagging follow
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              measure();
              render();
            },
          },
        });
      });

      // reduced motion: no pinning or scroll animation, show the middle of the row
      mm.add("(prefers-reduced-motion: reduce)", () => {
        s.c = (START + END) / 2;
        const redraw = () => {
          measure();
          render();
        };
        redraw();
        window.addEventListener("resize", redraw);
        return () => window.removeEventListener("resize", redraw);
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative flex h-svh min-h-[34rem] flex-col items-center justify-between overflow-hidden bg-paper text-primary-500 [--ar:1.25] [--card-w:clamp(10rem,56vw,17rem)] md:[--ar:0.72] md:[--card-w:clamp(15rem,21vw,27rem)]"
    >
      {/* heading */}
      <h2 className="relative z-20 mx-auto mt-[7svh] max-w-[min(85vw,60rem)] px-4 text-center text-[length:clamp(1.6rem,3.3vw,3.4rem)] font-bold uppercase leading-[1.05] tracking-tight text-primary-500">
        {LEAD} <span className="text-secondary-500">{ACCENT}</span>
      </h2>
      {/* card row */}
      <div ref={stage} className="relative z-10 w-full flex-1">
        {CARDS.map((card, i) => (
          <figure
            key={card.src}
            ref={(el) => (cardRefs.current[i] = el)}
            className="absolute inset-0 m-auto h-[calc(var(--card-w)*var(--ar))] w-[var(--card-w)] overflow-hidden rounded-[1.4rem] bg-tertiary-300 shadow-[0_30px_60px_-28px_rgba(81,63,58,.45)] will-change-transform [backface-visibility:hidden] md:rounded-[2rem]"
          >
            <Image
              src={card.src}
              alt={card.alt}
              fill
              sizes="(min-width: 768px) 28vw, 70vw"
              priority={i < 3}
              draggable={false}
              className="select-none object-cover"
            />
            {/* label fades in on the card that is in the centre */}
            <figcaption
              ref={(el) => (labelRefs.current[i] = el)}
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-900/60 to-transparent p-4 pt-10 text-sm font-bold tracking-wide text-paper md:p-5"
            >
              {card.label}
            </figcaption>
          </figure>
        ))}
      </div>

      {/* caption + progress */}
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
  );
}
