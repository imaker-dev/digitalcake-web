"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PageWrapper from "@/features/layout/page-wrapper";
import { Eyebrow } from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STITCH = "M0 70C90 10 170 110 260 70S360 0 420 45s-40 85-70 40 60-75 160-35 190 50 290-10";
const STEPS = 400;

export default function ThreadsHero() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rise]", { yPercent: 120, rotate: 5, duration: 1.1, stagger: 0.12, ease: "power4.out" });
        gsap.from("[data-fade]", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.1, delay: 0.4 });

        // the line only ever exists up to the dot
        const guide = root.current.querySelector("[data-guide]");
        const line = root.current.querySelector("[data-stitch]");
        const dot = root.current.querySelector("[data-dot]");
        const length = guide.getTotalLength();
        const points = Array.from({ length: STEPS + 1 }, (_, i) => guide.getPointAtLength((length * i) / STEPS));
        const state = { t: 0 };

        const place = () => {
          const tip = guide.getPointAtLength(length * state.t);
          const passed = points.slice(0, Math.floor(state.t * STEPS) + 1);
          line.setAttribute("d", `M${[...passed, tip].map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L")}`);
          gsap.set(dot, { attr: { cx: tip.x, cy: tip.y } });
        };
        place();

        gsap.to(state, {
          t: 1,
          duration: 3.5,
          delay: 0.6,
          ease: "power1.inOut",
          onUpdate: place,
          scrollTrigger: { trigger: "[data-thread]", start: "top 95%", toggleActions: "play none none none" },
        });

        const scroll = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to("[data-copy]", { y: -90, autoAlpha: 0.2, ease: "none", scrollTrigger: scroll });
        gsap.to("[data-thread]", { y: 70, ease: "none", scrollTrigger: scroll });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-tertiary-50 text-center text-primary-500">
      <PageWrapper>
        <div data-copy className="mx-auto max-w-5xl">
          <Eyebrow>Threads</Eyebrow>
          <h1 className="mt-5 text-[clamp(3rem,min(9vw,17svh),8rem)] font-black leading-none tracking-tighter text-primary-900">
            <span className="inline-block overflow-hidden pb-3 align-bottom">
              <span data-rise className="block">Fresh from our</span>
            </span>{" "}
            <span className="inline-block overflow-hidden px-2 pb-3 align-bottom">
              <span data-rise className="block -rotate-2 rounded-2xl bg-secondary-500 px-3 text-tertiary-50">kitchen.</span>
            </span>
          </h1>
          <p data-fade className="mx-auto mt-5 max-w-lg text-base leading-relaxed md:text-xl">
            Notes on design, content, marketing and the new tools we are trying out.
          </p>
        </div>

        <div data-thread aria-hidden="true" className="mx-auto mt-8 w-full max-w-4xl md:mt-12">
          <svg viewBox="0 0 800 130" className="w-full overflow-visible fill-none">
            <path data-guide d={STITCH} />
            <path data-stitch d={STITCH} className="stroke-secondary-500 [stroke-dasharray:14_10]" strokeWidth="4" strokeLinecap="round" />
            <circle data-dot cx="800" cy="40" r="9" className="fill-primary-900" />
          </svg>
        </div>
      </PageWrapper>
    </div>
  );
}