"use client";

import { useRef } from "react";
import { Lightbulb, Search, Sparkles, Target, Workflow } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// first idea is the bottom layer
const IDEAS = [
  { text: "Ideas shaped around your brand and goals", Icon: Lightbulb, layer: "w-full bg-primary-500 text-tertiary-50" },
  { text: "Attention to detail on every project and platform", Icon: Search, layer: "w-[88%] bg-secondary-500 text-primary-900" },
  { text: "Reliable workflows that keep projects moving", Icon: Workflow, layer: "w-[76%] bg-quaternary-400 text-primary-900" },
  { text: "Creative decisions tied to business objectives", Icon: Target, layer: "w-[64%] bg-tertiary-500 text-primary-900" },
  { text: "Brands built to stay relevant and memorable", Icon: Sparkles, layer: "w-[52%] bg-secondary-400 text-primary-900" },
];

export default function HowWeThink() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const texts = gsap.utils.toArray("[data-text]");
        const layers = gsap.utils.toArray("[data-layer]");

        gsap.set([texts.slice(1), layers.slice(1), "[data-candle]"], { autoAlpha: 0 });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=300%", pin: true, scrub: 0.8 },
        });

        for (let i = 1; i < IDEAS.length; i++) {
          tl.to(texts[i - 1], { autoAlpha: 0, y: -50, duration: 0.4 }, i)
            .fromTo(texts[i], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.4 }, i + 0.3)
            // layer drops in and squashes as it lands
            .fromTo(layers[i], { autoAlpha: 0, y: -260, rotate: i % 2 ? 8 : -8 }, { autoAlpha: 1, y: 0, rotate: 0, duration: 0.6, ease: "power2.in" }, i)
            .to(layers[i], { scaleY: 0.8, scaleX: 1.04, transformOrigin: "50% 100%", duration: 0.12, yoyo: true, repeat: 1 }, i + 0.6);
        }

        tl.fromTo("[data-candle]", { autoAlpha: 0, y: -80 }, { autoAlpha: 1, y: 0, duration: 0.5 }, IDEAS.length)
          .to({}, { duration: 0.5 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="flex min-h-svh items-center overflow-hidden bg-tertiary-100 px-5 py-20 text-primary-500">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-16">
        <div className="text-center md:text-left">
          <h2 className="text-5xl font-black tracking-tighter md:text-7xl">
            How we <span className="italic text-secondary-600">think</span>
          </h2>

          <ol className="mt-6 grid md:mt-10">
            {IDEAS.map(({ text }, i) => (
              <li key={text} data-text className="[grid-area:1/1] motion-reduce:mb-6 motion-reduce:[grid-area:auto]">
                <span className="text-sm font-bold tracking-[0.3em] text-secondary-600">0{i + 1} / 0{IDEAS.length}</span>
                <p className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-primary-900 md:text-4xl">{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div aria-hidden="true" className="flex flex-col items-center">
          <div data-candle className="flex flex-col items-center">
            <span className="h-5 w-3.5 animate-pulse rounded-full bg-secondary-500 motion-reduce:animate-none" />
            <span className="h-10 w-2.5 rounded-t-sm bg-primary-500" />
          </div>

          {/* reversed so the first layer sits at the bottom */}
          <div className="flex w-full max-w-md flex-col-reverse items-center">
            {IDEAS.map(({ text, Icon, layer }) => (
              <div key={text} data-layer className={`flex h-14 items-center justify-center rounded-2xl border-t-8 border-tertiary-50/60 md:h-20 ${layer}`}>
                <Icon className="h-5 w-5 md:h-7 md:w-7" />
              </div>
            ))}
          </div>
          <span className="mt-1 h-3 w-full max-w-lg rounded-full bg-primary-200" />
        </div>
      </div>
    </section>
  );
}