"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin);

const PINK = "bg-secondary-400 text-primary-900";
const CREAM = "bg-tertiary-100 text-primary-900";
const RED = "bg-primary-500 text-white ring-1 ring-secondary-500";
const GOLD = "bg-tertiary-500 text-primary-900";
const MINT = "bg-quaternary-500 text-primary-900";

const CANDY = [
  ["Branding", "/branding", PINK], ["UI/UX design", "/design", GOLD], ["Web development", "/web", CREAM],
  ["About", "/about", RED], ["Careers", "/careers", MINT], ["Case studies", "/work", PINK],
  ["Blog", "/blog", CREAM], ["FAQ", "/faq", GOLD], ["Say hello", "/contact", RED],
  ["LinkedIn", "https://linkedin.com", MINT], ["Instagram", "https://instagram.com", PINK], ["X", "https://x.com", CREAM],
];
const TILTS = [-9, 6, -4, 11, -7, 3, 8, -12, 4, -5, 9, -3];
const DRIPS = [
  "left-[3%] h-24 w-10", "left-[11%] h-12 w-14", "left-[21%] h-36 w-8", "left-[30%] h-16 w-16",
  "left-[43%] h-28 w-9", "left-[54%] h-10 w-20", "left-[66%] h-40 w-10", "left-[76%] h-20 w-14", "left-[89%] h-32 w-9",
];

export default function CakeFooter() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.set("[data-candy]", { rotation: (i) => TILTS[i] });
      Draggable.create("[data-candy]", { type: "x,y", bounds: root.current, inertia: true });

      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // Plays at its own pace; does not depend on measured scroll positions
        const tl = gsap
          .timeline({ paused: true })
          .from("[data-drip]", { height: 0, duration: 1.1, stagger: { each: 0.06, from: "random" }, ease: "power2.inOut" })
          .from("[data-title]", { y: 60, autoAlpha: 0, filter: "blur(10px)", stagger: 0.12, duration: 0.7, ease: "power3.out" }, 0.15)
          .from("[data-drop]", { y: () => -window.innerHeight * 0.7, rotation: () => gsap.utils.random(-180, 180), autoAlpha: 0, duration: 1.1, stagger: { each: 0.06, from: "random" }, ease: "bounce.out" }, 0.3)
          .from("[data-word]", { yPercent: 100, duration: 0.9, ease: "expo.out" }, 0.7)
          .from("[data-bar]", { autoAlpha: 0, y: 20, duration: 0.5 }, 1.2);

        let shown = false;
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!shown && entry.intersectionRatio >= 0.35) {
              shown = true;
              tl.timeScale(1).play();
            } else if (shown && entry.intersectionRatio < 0.2) {
              shown = false;
              tl.timeScale(1.6).reverse();
              gsap.to("[data-candy]", { x: 0, y: 0, duration: 0.6, ease: "power3.out", overwrite: true });
            }
          },
          { threshold: [0, 0.2, 0.35] },
        );
        observer.observe(root.current);
        return () => observer.disconnect();
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative isolate flex min-h-svh flex-col justify-between gap-8 overflow-hidden bg-primary-900 text-tertiary-200">
      {/* gooey frosting */}
      <svg aria-hidden="true" className="absolute h-0 w-0">
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" />
        </filter>
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-60 [filter:url(#goo)]">
        <div className="absolute -inset-x-6 -top-6 h-16 bg-secondary-400" />
        {DRIPS.map((drip) => (
          <span key={drip} data-drip className={`absolute top-6 max-h-16 rounded-b-full bg-secondary-400 md:max-h-none ${drip}`} />
        ))}
      </div>

      <div className="px-6 pt-32 text-center md:pt-52">
        <h2 data-title className="text-4xl font-black tracking-tight text-tertiary-200 md:text-7xl">
          Grab a slice.
        </h2>
        <p data-title className="mt-3 text-sm text-white/60">Every sprinkle is a link. Drag them, throw them, tap them.</p>
      </div>

      <nav aria-label="Footer" className="relative z-20 mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2.5 px-4 md:gap-4 md:px-6">
        {CANDY.map(([label, href, tone]) => (
          <span key={label} data-drop className="inline-block">
            <Link data-candy href={href} draggable={false} className={`inline-block cursor-grab select-none rounded-full px-4 py-2.5 text-sm md:px-7 md:py-4 font-bold shadow-[inset_0_-6px_0_rgba(0,0,0,0.18),0_12px_24px_rgba(0,0,0,0.35)] active:cursor-grabbing md:text-lg ${tone}`}>
              {label}
            </Link>
          </span>
        ))}
      </nav>

      <div>
        <div aria-label="Digital Cake" role="img" className="pointer-events-none overflow-hidden">
          <p data-word aria-hidden="true" className="flex flex-col items-center whitespace-nowrap text-[23vw] font-black leading-[0.85] tracking-tighter text-secondary-400 md:flex-row md:justify-center md:gap-[0.25em] md:text-[12vw]">
            <span>DIGITAL</span>
            <span>CAKE</span>
          </p>
        </div>
        <div data-bar className="flex flex-col items-center gap-2 px-6 py-4 sm:flex-row sm:justify-between text-xs text-white/50">
          <span>© {new Date().getFullYear()} Digital Cake</span>
          <span className="flex gap-5">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}