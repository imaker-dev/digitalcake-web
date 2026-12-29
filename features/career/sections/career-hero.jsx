"use client";

import { useId, useRef } from "react";
import { ArrowDown, Check, Eye, Hammer, Search } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Eyebrow } from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const RECIPE = [
  { label: "Curiosity", Icon: Search, tone: "bg-tertiary-400" },
  { label: "Care for detail", Icon: Eye, tone: "bg-quaternary-300" },
  { label: "Love of making", Icon: Hammer, tone: "bg-secondary-300" },
];
const SPRINKLES = [
  "bg-secondary-500",
  "bg-tertiary-500",
  "bg-quaternary-500",
  "bg-primary-500",
];

// sprinkles scattered around the hero (our take on the About page pixels)
const BITS = [
  "left-[7%] top-[22%] h-3 w-9 rotate-45 bg-secondary-400",
  "right-[8%] top-[20%] h-8 w-8 bg-quaternary-300 md:h-12 md:w-12",
  "left-[15%] top-[52%] hidden h-5 w-5 border-4 border-tertiary-500 md:block",
  "right-[15%] top-[55%] hidden h-3 w-9 -rotate-45 bg-primary-400 md:block",
  "left-[8%] bottom-[10%] h-6 w-6 bg-tertiary-400 md:h-10 md:w-10",
  "right-[7%] bottom-[14%] h-3 w-10 -rotate-12 bg-secondary-500",
];

export default function CareerHero() {
  const root = useRef(null);
  const shade = useId();

  const { contextSafe } = useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rise]", {
          yPercent: 110,
          rotate: 4,
          duration: 1.1,
          stagger: 0.12,
          ease: "power4.out",
        });
        gsap.from("[data-fade]", {
          y: 20,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          delay: 0.4,
          ease: "power2.out",
        });
        gsap.from("[data-card]", {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          delay: 0.9,
          ease: "power3.out",
        });

        // sprinkles pop in, then bob gently
        gsap.from("[data-bit]", {
          scale: 0,
          rotate: "-=90",
          duration: 0.7,
          stagger: 0.08,
          delay: 0.5,
          ease: "back.out(2)",
        });
        gsap.to("[data-bit]", {
          yPercent: (i) => (i % 2 ? 60 : -60),
          duration: 2.4,
          ease: "sine.inOut",
          stagger: 0.2,
          yoyo: true,
          repeat: -1,
        });

        // the whisk stirs forever
        gsap.fromTo(
          "[data-whisk]",
          { x: -40, rotate: 12 },
          {
            x: 40,
            rotate: -12,
            transformOrigin: "50% 75%",
            duration: 1.3,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
        );

        // each ingredient drops in, then gets ticked on the recipe card
        const stage = root.current.querySelector("[data-stage]");
        const ticks = gsap.utils.toArray("[data-tick]");
        const loop = gsap.timeline({
          repeat: -1,
          repeatDelay: 1.5,
          delay: 1.4,
        });
        loop.set(ticks, { scale: 0 });
        gsap.utils.toArray("[data-ingredient]").forEach((el, i) => {
          const at = i * 1.4;
          loop
            .fromTo(
              el,
              { y: -16, autoAlpha: 0, scale: 0.85, rotate: -6 },
              {
                y: 0,
                autoAlpha: 1,
                scale: 1,
                duration: 0.4,
                ease: "back.out(1.6)",
              },
              at,
            )
            .to(
              el,
              {
                y: () => stage.offsetHeight * 0.48,
                scale: 0.85,
                rotate: 8,
                duration: 0.85,
                ease: "power2.in",
              },
              at + 0.5,
            )
            .to(el, { autoAlpha: 0, duration: 0.12 }, at + 1.23)
            .to(
              "[data-bowl]",
              {
                scaleY: 0.96,
                scaleX: 1.02,
                transformOrigin: "50% 100%",
                duration: 0.12,
                yoyo: true,
                repeat: 1,
              },
              at + 1.3,
            )
            .to(
              ticks[i],
              { scale: 1, duration: 0.3, ease: "back.out(3)" },
              at + 1.35,
            );
        });

        const scroll = {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.to("[data-copy]", {
          y: 60,
          scale: 0.96,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: scroll,
        });
        gsap.to("[data-scene]", { y: 50, ease: "none", scrollTrigger: scroll });
        gsap.to("[data-bit]", {
          y: (i) => -80 - (i % 3) * 90,
          rotate: (i) => (i % 2 ? "+=90" : "-=90"),
          ease: "none",
          scrollTrigger: { ...scroll, scrub: 1 },
        });
      });
    },
    { scope: root },
  );

  // tap the bowl: sprinkles burst out
  const burst = contextSafe(() => {
    gsap.utils.toArray("[data-sprinkle]").forEach((el) => {
      gsap.killTweensOf(el);
      gsap
        .timeline()
        .set(el, { x: 0, y: 0, autoAlpha: 1, rotate: 0 })
        .to(
          el,
          {
            x: gsap.utils.random(-170, 170),
            rotate: gsap.utils.random(-360, 360),
            duration: 1.2,
            ease: "none",
          },
          0,
        )
        .to(
          el,
          {
            y: gsap.utils.random(-220, -90),
            duration: 0.5,
            ease: "power2.out",
          },
          0,
        )
        .to(el, { y: 60, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 0.5);
    });
  });

  return (
    <section
      ref={root}
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-tertiary-50 px-5 pb-10 pt-24 text-primary-500"
    >
      {BITS.map((bit) => (
        <span
          key={bit}
          data-bit
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full ${bit}`}
        />
      ))}

      <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center">
        <div data-copy className="flex flex-col items-center text-center">
          <Eyebrow>Career</Eyebrow>
          <h1 className="text-[clamp(3rem,13vw,4.5rem)] font-black leading-[0.95] tracking-tighter text-primary-900 md:text-[clamp(3.25rem,min(8vw,12svh),6.5rem)]">
            <span className="block overflow-hidden pb-1 md:inline-block md:align-bottom">
              <span data-rise className="block">
                Come bake
              </span>
            </span>
            <span className="block overflow-hidden px-1 py-2 md:ml-4 md:inline-block md:align-bottom">
              <span data-rise className="block">
                with{" "}
                <span className="relative inline-block px-3 text-tertiary-50">
                  <span className="absolute inset-0 -rotate-2 rounded-2xl bg-secondary-500" />
                  <span className="relative">us.</span>
                </span>
              </span>
            </span>
          </h1>
          <p
            data-fade
            className="mt-3 max-w-xl text-balance text-base leading-relaxed lg:text-lg"
          >
            We like curious people who care about details and enjoy making
            things. If that sounds like you, we would love to see your work.
          </p>
          {/* <div data-fade className="mt-5">
            <a href="#open-roles" className="btn btn-layered btn-primary">
              See open roles
              <ArrowDown className="h-4 w-4" />
            </a>
          </div> */}
        </div>

        <div data-scene className="mt-4 flex w-full flex-col items-center">
          <div className="w-full max-w-sm">
            <div data-stage className="relative h-[clamp(15rem,38svh,26rem)]">
              {RECIPE.map(({ label, Icon, tone }) => (
                <span
                  key={label}
                  data-ingredient
                  className="invisible absolute inset-x-0 top-0 z-20 flex justify-center"
                >
                  <span
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-primary-900 shadow-md md:text-sm ${tone}`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                </span>
              ))}

              {SPRINKLES.concat(SPRINKLES, SPRINKLES).map((tone, i) => (
                <span
                  key={i}
                  data-sprinkle
                  aria-hidden="true"
                  className={`invisible absolute bottom-[35%] left-1/2 z-20 h-1.5 w-4 rounded-full ${tone}`}
                />
              ))}

              <button
                type="button"
                onClick={burst}
                aria-label="Throw some sprinkles"
                className="absolute inset-x-0 bottom-0 top-8 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500"
              >
                <svg
                  data-bowl
                  aria-hidden="true"
                  viewBox="0 0 400 350"
                  preserveAspectRatio="xMidYMax meet"
                  className="h-full w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
                      <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
                      <stop offset="1" stopColor="#000" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                  <ellipse
                    cx="200"
                    cy="342"
                    rx="150"
                    ry="9"
                    className="fill-primary-900/10"
                  />
                  <ellipse
                    cx="200"
                    cy="190"
                    rx="180"
                    ry="34"
                    className="fill-primary-700"
                  />
                  <ellipse
                    cx="200"
                    cy="196"
                    rx="164"
                    ry="25"
                    className="fill-tertiary-300"
                  />
                  <g data-whisk>
                    <g
                      className="fill-none stroke-primary-400"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    >
                      <path d="M192 118C140 160 148 240 200 248C252 240 260 160 208 118" />
                      <path d="M196 118C166 165 168 242 200 248C232 242 234 165 204 118" />
                      <path d="M200 118V248" />
                    </g>
                    <rect
                      x="186"
                      y="102"
                      width="28"
                      height="20"
                      rx="4"
                      className="fill-tertiary-700"
                    />
                    <rect
                      x="189"
                      y="24"
                      width="22"
                      height="82"
                      rx="11"
                      className="fill-primary-500"
                    />
                    <rect
                      x="194"
                      y="34"
                      width="3"
                      height="56"
                      rx="1.5"
                      className="fill-tertiary-50/40"
                    />
                  </g>
                  <path
                    d="M20 190c0 100 80 140 180 140s180-40 180-140c-30 46-330 46-360 0Z"
                    className="fill-secondary-500"
                  />
                  <path
                    d="M36 236c70 36 258 36 328 0l-7 14c-70 34-244 34-314 0Z"
                    className="fill-tertiary-50"
                  />
                  <path
                    d="M20 190c0 100 80 140 180 140s180-40 180-140c-30 46-330 46-360 0Z"
                    fill={`url(#${shade})`}
                  />
                  <path
                    d="M20 190c30 46 330 46 360 0"
                    className="fill-none stroke-tertiary-50/70"
                    strokeWidth="3"
                  />
                  <rect
                    x="140"
                    y="325"
                    width="120"
                    height="16"
                    rx="8"
                    className="fill-secondary-700"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* recipe ticks off as ingredients land */}
          <ul
            data-card
            aria-label="Today’s recipe"
            className="mt-4 flex flex-wrap justify-center gap-2 md:gap-3"
          >
            {RECIPE.map(({ label }) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full border border-primary-100 bg-tertiary-50 py-1.5 pl-1.5 pr-3 text-xs font-semibold text-primary-900 shadow-sm md:text-sm"
              >
                <span className="relative h-5 w-5 rounded-full border border-primary-300">
                  <span
                    data-tick
                    className="absolute -inset-px flex items-center justify-center rounded-full bg-primary-500 text-tertiary-50"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
