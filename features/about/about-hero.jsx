"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PIXELS = [
  "left-[6%] top-[18%] h-10 w-10 bg-secondary-500 md:h-16 md:w-16",
  "left-[14%] top-[30%] h-4 w-4 bg-primary-500",
  "right-[10%] top-[14%] h-6 w-6 bg-primary-500 md:h-10 md:w-10",
  "right-[5%] top-[40%] h-12 w-12 bg-tertiary-500 md:h-20 md:w-20",
  "left-[9%] bottom-[14%] h-8 w-8 bg-quaternary-500 md:h-12 md:w-12",
  "right-[18%] bottom-[10%] h-4 w-4 bg-secondary-500 md:h-6 md:w-6",
];

const Line = ({ children }) => (
  <span className="block overflow-hidden pb-2">
    <span data-line className="block">
      {children}
    </span>
  </span>
);

export default function AboutHero() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // entrance
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-line]", {
            yPercent: 110,
            rotate: 4,
            duration: 1.1,
            stagger: 0.12,
          })
          .from(
            "[data-fade]",
            { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.1 },
            0.4,
          )
          .from(
            "[data-pixel]",
            {
              scale: 0,
              rotate: -90,
              duration: 0.7,
              stagger: 0.08,
              ease: "back.out(2)",
            },
            0.5,
          );

        // pixels drift at different speeds while the headline leaves
        gsap.to("[data-pixel]", {
          y: (i) => -80 - (i % 3) * 90,
          rotate: (i) => (i % 2 ? 90 : -90),
          ease: "none",
          scrollTrigger: {
            trigger: "[data-hero]",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
        gsap.to("[data-title]", {
          y: 120,
          scale: 0.92,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-hero]",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-hidden bg-tertiary-50 text-primary-500">
      <section
        data-hero
        className="relative flex min-h-svh flex-col items-center justify-center px-5 py-24 text-center"
      >
        {PIXELS.map((pixel) => (
          <span
            key={pixel}
            data-pixel
            aria-hidden="true"
            className={`absolute rounded-md ${pixel}`}
          />
        ))}

        <div data-title className="relative max-w-5xl">
          <p
            data-fade
            className="mb-5 text-xs font-bold uppercase tracking-[0.35em] text-secondary-600"
          >
            About
          </p>
          <h1 className="text-[13vw] font-black leading-[0.95] tracking-tighter sm:text-7xl lg:text-9xl">
            <Line>The people</Line>
            <Line>behind the</Line>
            <Line>
              <span className="relative inline-block px-3 text-tertiary-50">
                <span className="absolute inset-0 -rotate-2 rounded-2xl bg-primary-500" />
                <span className="relative">pixels.</span>
              </span>
            </Line>
          </h1>
        </div>
      </section>
    </div>
  );
}
