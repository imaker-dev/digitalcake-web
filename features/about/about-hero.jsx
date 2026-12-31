"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eyebrow } from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PIXELS = [
  "left-[6%] top-[18%] size-10 bg-secondary-500 md:size-16",
  "left-[14%] top-[32%] size-4 bg-primary-500",
  "right-[10%] top-[16%] size-6 bg-primary-500 md:size-10",
  "right-[5%] top-[44%] size-10 bg-tertiary-500 md:size-20",
  "left-[8%] bottom-[12%] size-8 bg-quaternary-500 md:size-12",
  "right-[16%] bottom-[10%] size-4 bg-secondary-500 md:size-6",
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
            { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.06 },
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

        const scrollTrigger = {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        };
        gsap.to("[data-pixel]", {
          y: (i) => -80 - (i % 3) * 90,
          rotate: (i) => (i % 2 ? 90 : -90),
          ease: "none",
          scrollTrigger,
        });
        gsap.to("[data-title]", {
          y: 100,
          scale: 0.94,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger,
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-tertiary-50 px-5 py-28 text-center text-primary-500"
    >
      {PIXELS.map((pixel) => (
        <span
          key={pixel}
          data-pixel
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-md ${pixel}`}
        />
      ))}

      <div data-title className="relative flex max-w-5xl flex-col items-center">
        <div data-fade>
          <Eyebrow>About</Eyebrow>
        </div>
        <h1 className="text-[clamp(2.75rem,11vw,4.5rem)] font-black leading-[0.98] tracking-tighter text-primary-900 md:text-[clamp(3.25rem,min(7.5vw,12svh),6.5rem)]">
          <Line>The people behind</Line>
          <Line>
            the{" "}
            <span className="relative inline-block px-3 text-tertiary-50">
              <span className="absolute inset-0 -rotate-2 rounded-2xl bg-secondary-500" />
              <span className="relative">pixels.</span>
            </span>
          </Line>
        </h1>
        <p
          data-fade
          className="mt-5 max-w-xl text-balance text-[clamp(1rem,0.93rem+0.25vw,1.1875rem)] leading-relaxed"
        >
          We mix strategy, design, content, technology and performance marketing
          to help businesses get noticed.
        </p>
      </div>
    </section>
  );
}
