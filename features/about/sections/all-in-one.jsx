"use client";

import { useRef } from "react";
import { ArrowRight, Bot, Clapperboard, Megaphone, Palette, PenLine, Share2 } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeader from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SERVICES = [
  { label: "Branding", Icon: Palette, tone: "bg-secondary-500" },
  { label: "Content", Icon: PenLine, tone: "bg-tertiary-500" },
  { label: "Social media", Icon: Share2, tone: "bg-quaternary-500" },
  { label: "Advertising", Icon: Megaphone, tone: "bg-secondary-400" },
  { label: "AI solutions", Icon: Bot, tone: "bg-quaternary-400" },
  { label: "Media production", Icon: Clapperboard, tone: "bg-tertiary-400" },
];

const STEPS = [
  { word: "Create.", fill: "from-secondary-300 to-secondary-400" },
  { word: "Connect.", fill: "from-tertiary-400 to-tertiary-500" },
  { word: "Convert.", fill: "from-quaternary-300 to-quaternary-500" },
  { word: "Grow.", fill: "from-secondary-400 to-secondary-500" },
];

// scattered start positions, as a fraction of the screen
const SCATTER = [[-0.35, -0.3], [0.1, -0.45], [0.38, -0.2], [-0.4, 0.3], [0.05, 0.45], [0.4, 0.28]];

export default function AllInOne() {
  const root = useRef(null);
  const steps = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            defaults: { ease: "power3.inOut" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=220%",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          // scattered services come together
          .from("[data-chip]", {
            x: (i) => SCATTER[i][0] * window.innerWidth,
            y: (i) => SCATTER[i][1] * window.innerHeight,
            rotate: (i) => (i % 2 ? 30 : -30),
            scale: 1.25,
            duration: 1.4,
            stagger: 0.08,
          })
          .from("[data-copy]", { autoAlpha: 0, y: 24, duration: 0.6 }, "-=0.4")
          // the content starts centred, then makes room for the steps
          .from("[data-top]", { y: () => steps.current.offsetHeight / 2 + 24, duration: 0.8 })
          // cards are completely hidden until their turn
          .from("[data-step]", { autoAlpha: 0, y: 60, scale: 0.94, duration: 0.6, stagger: 0.45 }, "-=0.3")
          .from("[data-fill]", { scaleY: 0, duration: 0.6, stagger: 0.45 }, "<0.1")
          .to({}, { duration: 0.5 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden bg-primary-900 px-4 pb-8 text-center text-tertiary-50 md:gap-12 md:py-20"
    >
      {/* soft ambient light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-[20vmax] -top-[30vmax] size-[70vmax] bg-radial from-quaternary-800/60 to-transparent to-70%" />
        <div className="absolute -bottom-[40vmax] -right-[15vmax] size-[75vmax] bg-radial from-secondary-800/60 to-transparent to-70%" />
      </div>


      <div data-top className="flex w-full flex-col items-center gap-5 md:gap-9">
<SectionHeader title={`Why all-in-one`} highlight={'all-in-one'} description={'Branding, content, social media, advertising, AI solutions and media production work best when they are planned together. Here they are.'} align="center" theme="dark"/>
        {/* <h2 className="text-4xl font-black tracking-tighter sm:text-6xl lg:text-7xl">
          Why <span className="italic text-secondary-400">&ldquo;all-in-one&rdquo;?</span>
        </h2>

        <p data-copy className="max-w-2xl text-balance text-sm leading-relaxed text-primary-200 md:text-xl">
          Branding, content, social media, advertising, AI solutions and media production work best when they are planned together. Here they are.
        </p> */}

        <ul className="flex max-w-3xl flex-wrap justify-center gap-2 md:gap-3">
          {SERVICES.map(({ label, Icon, tone }) => (
            <li
              key={label}
              data-chip
              className="flex items-center gap-2.5 rounded-full border border-tertiary-50/15 bg-primary-800 py-1.5 pl-1.5 pr-4 text-sm font-semibold shadow-xl shadow-primary-950/40 md:py-2 md:pl-2 md:pr-6 md:text-base"
            >
              <span className={`grid size-8 place-items-center rounded-full text-primary-900 md:size-10 ${tone}`}>
                <Icon className="size-4 md:size-5" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>

      <ol ref={steps} className="grid w-full max-w-5xl grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
        {STEPS.map(({ word, fill }, i) => (
          <li
            key={word}
            data-step
            className="relative flex h-28 flex-col justify-between overflow-hidden rounded-3xl bg-primary-800 p-4 text-left shadow-2xl shadow-primary-950/50 md:h-48 md:p-6"
          >
            <span data-fill aria-hidden="true" className={`absolute inset-0 origin-bottom bg-linear-to-br ${fill}`} />
            <span className="relative flex items-center justify-between text-primary-900">
              <span className="text-xs font-bold tracking-widest">0{i + 1}</span>
              <ArrowRight className="size-4 -rotate-45 md:size-5" />
            </span>
            <span className="relative text-2xl font-black tracking-tight text-primary-900 lg:text-4xl">{word}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}