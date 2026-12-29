"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  Code2,
  Handshake,
  Megaphone,
  Palette,
  PenLine,
  Share2,
  Video,
  RotateCw,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeader from "@/features/layout/section-header";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const AREAS = [
  {
    name: "Design",
    text: "Identities, layouts and creatives that make a brand easy to recognise.",
    Icon: Palette,
    tone: "bg-secondary-300",
  },
  {
    name: "Video and photography",
    text: "Shoots and edits that show products, people and places at their best.",
    Icon: Video,
    tone: "bg-tertiary-500",
  },
  {
    name: "Content writing",
    text: "Clear words for websites, captions, scripts and campaigns.",
    Icon: PenLine,
    tone: "bg-quaternary-300",
  },
  {
    name: "Social media",
    text: "Planning, posting and community that keep a brand in the conversation.",
    Icon: Share2,
    tone: "bg-secondary-500",
  },
  {
    name: "Performance marketing",
    text: "Paid campaigns, measured and tuned around real results.",
    Icon: Megaphone,
    tone: "bg-quaternary-400",
  },
  {
    name: "Development",
    text: "Websites and digital experiences built to be fast and easy to use.",
    Icon: Code2,
    tone: "bg-tertiary-400",
  },
  {
    name: "Client servicing",
    text: "The people who keep briefs, timelines and feedback on track.",
    Icon: Handshake,
    tone: "bg-secondary-400",
  },
];

export default function WorkAreas() {
  const root = useRef(null);
  const [open, setOpen] = useState(null);
  const [hover, setHover] = useState(null);

  // the chosen card steps out straight, and its neighbours make room
  useLayoutEffect(() => {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const active = AREAS.findIndex((a) => a.name === (hover ?? open));
    const mid = (AREAS.length - 1) / 2;
    gsap.utils.toArray("[data-lift]", root.current).forEach((el, i) => {
      const on = i === active;
      const away = active < 0 || on ? 0 : i < active ? -36 : 36;
      gsap.to(el, {
        x: away,
        y: on ? -36 : 0,
        rotation: on ? -(i - mid) * 5 : 0,
        scale: on ? 1.12 : 1,
        duration: 0.45,
        ease: "back.out(1.6)",
        overwrite: true,
      });
      gsap.set(el.parentElement, { zIndex: on ? 30 : i });
    });
  }, [hover, open]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const cards = gsap.utils.toArray("[data-card]");
      const scroll = {
        trigger: "[data-deck]",
        start: "top 90%",
        end: "center 55%",
        scrub: 1,
        invalidateOnRefresh: true,
      };
      const mid = (AREAS.length - 1) / 2;

      // desktop: a fanned hand of cards
      mm.add(
        {
          wide: "(min-width: 768px)",
          calm: "(prefers-reduced-motion: reduce)",
        },
        ({ conditions }) => {
          if (!conditions.wide) return;
          const gap = () => {
            const width = root.current.querySelector("[data-deck]").clientWidth;
            return Math.min(
              182,
              (width - cards[0].offsetWidth) / (AREAS.length - 1),
            );
          };
          const fan = {
            x: (i) => (i - mid) * gap(),
            y: (i) => (i - mid) ** 2 * 9,
            rotation: (i) => (i - mid) * 5,
          };
          if (conditions.calm) gsap.set(cards, fan);
          else
            gsap.fromTo(
              cards,
              { x: 0, y: 120, rotation: (i) => (i - mid) * 0.8 },
              { ...fan, ease: "power2.out", scrollTrigger: scroll },
            );
        },
      );

      // phones: cards are dealt in from alternate sides
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          cards.forEach((card, i) => {
            gsap.from(card, {
              x: i % 2 ? 80 : -80,
              rotation: i % 2 ? 12 : -12,
              autoAlpha: 0,
              duration: 0.7,
              ease: "back.out(1.4)",
              scrollTrigger: {
                trigger: card,
                start: "top 90%",
                toggleActions: "play none none reverse",
              },
            });
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root}>
      <PageWrapper
        className="overflow-hidden bg-tertiary-100 text-primary-900 md:min-h-svh"
        containerClassName="flex flex-col justify-center"
      >
        <SectionHeader
          title={"What we bake"}
          highlight={"bake"}
          description={"The areas we work in. Tap a card to find out more."}
          align="center"
        />
        <ul
          data-deck
          className="mt-10 grid w-full grid-cols-2 gap-3 md:relative md:block md:h-[26rem]"
        >
          {AREAS.map(({ name, text, Icon, tone }, i) => {
            const flipped = open === name;
            return (
              <li
                key={name}
                data-card
                className="h-52 last:col-span-2 md:absolute md:left-1/2 md:top-4 md:-ml-[6.5rem] md:h-80 md:w-52"
              >
                <div
                  data-lift
                  className="h-full [perspective:1000px]"
                  onPointerEnter={() => setHover(name)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(name)}
                  onBlur={() => setHover(null)}
                >
                  <button
                    type="button"
                    aria-pressed={flipped}
                    onClick={() => setOpen(flipped ? null : name)}
                    className="block h-full w-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
                  >
                    <span
                      className={`relative block h-full transition-transform duration-700 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
                    >
                      <span
                        aria-hidden={flipped}
                        className={`absolute inset-0 flex flex-col justify-between rounded-3xl border-4 border-tertiary-50 p-4 text-left shadow-xl [backface-visibility:hidden] ${tone}`}
                      >
                        <span className="max-w-[9rem] break-words text-base font-black leading-tight sm:text-lg md:text-xl">
                          {name}
                        </span>
                        <Icon
                          aria-hidden="true"
                          className="h-14 w-14 self-center md:h-24 md:w-24"
                          strokeWidth={1.25}
                        />
                        <span className="flex items-center justify-between text-xs font-black tracking-[0.2em]">
                          0{i + 1}
                          <RotateCw aria-hidden="true" className="h-4 w-4" />
                        </span>
                      </span>

                      <span
                        aria-hidden={!flipped}
                        className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border-4 border-tertiary-50 bg-primary-900 p-4 text-left text-tertiary-50 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)] md:p-5"
                      >
                        <Icon
                          aria-hidden="true"
                          className="absolute -bottom-6 -right-6 h-32 w-32 text-primary-700"
                          strokeWidth={1}
                        />
                        <span
                          className={`relative flex h-10 w-10 items-center justify-center rounded-full text-primary-900 ${tone}`}
                        >
                          <Icon aria-hidden="true" className="h-5 w-5" />
                        </span>
                        <span className="relative block">
                          <span className="block text-sm font-black leading-tight text-secondary-400 md:text-lg">
                            {name}
                          </span>
                          <span className="mt-2 block text-xs leading-relaxed md:text-sm">
                            {text}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </PageWrapper>
    </section>
  );
}
