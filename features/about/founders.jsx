"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// image: e.g. "/team/heni.webp" (portrait, 3:4). Initial shows until then.
const FOUNDERS = [
  {
    name: "Heni Chauhan",
    initials: "HC",
    line: "Growth & creative marketing",
    highlight: ["150+", "apps and games"],
    image: "/Images/Founders/dummy.webp",
    tone: "from-secondary-300 to-secondary-500",
    bio: "Heni is a growth and creative marketer who has been in the field since 2018, across apps, games, hospitality, wellness and creator brands. She brings strategy and storytelling together: planning the idea, shaping the content and growing it with performance marketing. Since 2023 she has worked as a consultant with brands, resorts, artists and creators.",
    stats: [
      { value: 150, suffix: "+", label: "mobile apps and games" },
      { value: 100, suffix: "M+", label: "ad budget managed" },
      { value: 90, suffix: "M+", label: "conversions" },
      { value: 50, suffix: "+", label: "brands as creative consultant" },
    ],
    link: {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/heni-chauhan",
    },
  },
  {
    name: "Parthi Chauhan",
    initials: "PC",
    line: "Design & creative content",
    highlight: ["43K+", "on Instagram"],
    image: "/Images/Founders/dummy.webp",
    tone: "from-quaternary-300 to-quaternary-500",
    bio: "Parthi has been designing and creating for brands and clients since 2020. With an eye for detail and a love for fresh ideas, Parthi turns briefs into visuals and content that feel true to each brand, from the first concept to the final creative. She is also a content creator and influencer in Ahmedabad with a community of 43K+ on Instagram, and a wedding choreographer who brings sangeet nights to life, from couple entries to full-stage performances. That mix means she knows what makes a moment work on camera and on stage.",
    focus: [
      "Design",
      "Creative content",
      "Visual storytelling",
      "Influencer collaborations",
      "Wedding choreography",
    ],
    link: {
      label: "Instagram",
      href: "https://www.instagram.com/parthi_chauhan",
    },
  },
];

/* portrait, with a monogram until a photo is added */
function Portrait({ founder }) {
  return (
    <span
      data-portrait
      className={`absolute inset-0 block overflow-hidden bg-gradient-to-br ${founder.tone}`}
    >
      {founder.image ? (
        <img
          src={founder.image}
          alt={founder.name}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pb-[15%]"
        >
          <span className="flex aspect-square w-1/2 items-center justify-center rounded-full border border-primary-900/20 text-3xl font-light tracking-[0.15em] text-primary-900 md:text-6xl">
            {founder.initials}
          </span>
        </span>
      )}
    </span>
  );
}

export default function Founders() {
  const root = useRef(null);
  const dialog = useRef(null);
  const panel = useRef(null);
  const [active, setActive] = useState(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const at = (trigger) => ({
          trigger,
          start: "top 82%",
          toggleActions: "play none none reverse",
        });

        // each arch unveils on its own, so it also works when cards are stacked
        gsap.utils.toArray("[data-card]").forEach((card, i) => {
          const q = gsap.utils.selector(card);
          const delay = window.innerWidth >= 640 ? i * 0.18 : 0;
          gsap.fromTo(
            q("[data-frame]"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              delay,
              duration: 1.2,
              ease: "power4.inOut",
              scrollTrigger: at(card),
            },
          );
          gsap.from(q("[data-portrait]"), {
            scale: 1.35,
            delay,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: at(card),
          });
          gsap.from(q("[data-caption]"), {
            y: 30,
            autoAlpha: 0,
            delay: delay + 0.5,
            duration: 0.7,
            scrollTrigger: at(card),
          });
        });
        gsap.from("[data-head]", {
          y: 50,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: at(root.current),
        });
      });
    },
    { scope: root },
  );

  useLayoutEffect(() => {
    if (!active) return;
    const el = dialog.current;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(panel.current, {
        y: 80,
        scale: 0.94,
        autoAlpha: 0,
        duration: 0.5,
        ease: "power3.out",
      });
      gsap.from("[data-item]", {
        y: 24,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.07,
        delay: 0.15,
      });
      gsap.utils.toArray("[data-count]").forEach((n) =>
        gsap.from(n, {
          textContent: 0,
          snap: { textContent: 1 },
          duration: 1.4,
          delay: 0.3,
        }),
      );
    }, panel);

    return () => {
      ctx.revert();
      el.close();
      document.body.style.overflow = overflow;
    };
  }, [active]);

  const close = () =>
    gsap.to(panel.current, {
      y: 60,
      autoAlpha: 0,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => setActive(null),
    });

  return (
    <section
      ref={root}
      className="overflow-hidden bg-tertiary-50 px-4 py-16 text-primary-500 md:px-8 md:py-20"
    >
      <h2
        data-head
        className="text-center text-5xl font-black leading-none tracking-tighter text-primary-900 sm:text-6xl lg:text-8xl"
      >
        Meet the <span className="italic text-secondary-600">founders</span>
      </h2>

      <div className="mx-auto mt-8 grid max-w-7xl gap-6 sm:grid-cols-2 md:mt-12 md:gap-8">
        {FOUNDERS.map((f) => (
          <button
            key={f.name}
            data-card
            type="button"
            aria-haspopup="dialog"
            onClick={() => setActive(f)}
            className="group block w-full border-0 bg-transparent rounded-[2rem] text-left outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none"
          >
            <span
              data-frame
              className="relative block aspect-[4/5] overflow-hidden rounded-[2rem] md:aspect-auto md:h-[min(38rem,68svh)]"
            >
              <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                <Portrait founder={f} />
              </span>
              <span className="absolute bottom-4 left-4 rounded-full bg-tertiary-50 px-4 py-2 text-sm text-primary-900 shadow-lg">
                <b>{f.highlight[0]}</b> {f.highlight[1]}
              </span>
            </span>

            <span
              data-caption
              className="flex items-center justify-between gap-4 px-2 pt-4"
            >
              <span className="block">
                <span className="block text-2xl font-black tracking-tight text-primary-900 lg:text-4xl">
                  {f.name}
                </span>
                <span className="mt-1 block text-sm text-primary-400">
                  Co-founder · {f.line}
                </span>
              </span>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-500 text-tertiary-50 transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        aria-label={active?.name}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto max-h-[100svh] w-full max-w-none overflow-visible bg-transparent p-3 backdrop:bg-primary-950/75 backdrop:backdrop-blur-sm md:max-w-5xl md:p-6"
      >
        {active && (
          <div ref={panel} className="relative">
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-tertiary-50 shadow-lg transition-transform hover:rotate-90 md:-right-4 md:-top-4 md:h-12 md:w-12"
            >
              <X className="h-5 w-5" />
            </button>

            {/* sized to the screen; overflow is only a safety net for very short phones */}
            <div
              data-lenis-prevent
              className="flex max-h-[calc(100svh-1.5rem)] flex-col overflow-y-auto rounded-[1.75rem] bg-tertiary-100 p-4 text-primary-500 md:grid md:h-[min(38rem,calc(100svh-3rem))] md:grid-cols-[5fr_7fr] md:grid-rows-1 md:gap-8"
            >
              <div className="relative h-[18svh] w-32 shrink-0 overflow-hidden rounded-2xl md:h-full md:w-full">
                <Portrait founder={active} />
              </div>

              <div className="flex flex-col gap-[1.6svh] pt-3 md:min-h-0 md:gap-5 md:py-2 md:pr-3">
                <div data-item>
                  <h3 className="text-[clamp(1.6rem,5svh,3rem)] font-black uppercase leading-none tracking-tighter text-primary-900">
                    {active.name}
                  </h3>
                  <p className="mt-1.5 text-[0.7rem] font-bold uppercase tracking-[0.25em] text-secondary-600">
                    Co-founder
                  </p>
                </div>

                <p
                  data-item
                  className="text-[clamp(0.75rem,1.75svh,1rem)] leading-[1.55] md:text-[clamp(0.9rem,2.1svh,1.15rem)]"
                >
                  {active.bio}
                </p>

                {active.stats && (
                  <dl
                    data-item
                    className="grid grid-cols-4 gap-1.5 md:flex-1 md:auto-rows-fr md:grid-cols-2 md:gap-3"
                  >
                    {active.stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="flex flex-col justify-center rounded-xl bg-tertiary-300 p-2 md:rounded-2xl md:px-5"
                      >
                        <dt className="order-2 text-[0.6rem] leading-tight md:text-sm">
                          {stat.label}
                        </dt>
                        <dd className="text-base font-black text-primary-900 md:text-4xl">
                          <span data-count>{stat.value}</span>
                          {stat.suffix}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {active.focus && (
                  <ul
                    data-item
                    className="flex flex-wrap gap-1.5 md:grid md:flex-1 md:auto-rows-fr md:grid-cols-2 md:gap-3"
                  >
                    {active.focus.map((t) => (
                      <li
                        key={t}
                        className="flex items-center rounded-full bg-quaternary-300 px-3 py-1 text-[0.7rem] font-medium text-primary-900 md:rounded-2xl md:px-5 md:text-base md:last:col-span-2"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                )}

                <a
                  data-item
                  href={active.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-primary-500 px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-primary-500 hover:text-tertiary-50"
                >
                  {active.link.label}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
