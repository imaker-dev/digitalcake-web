"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(useGSAP);

// three.js only loads in the browser, in its own chunk
const RobotScene = dynamic(() => import("./robot-scene"), { ssr: false });

/* ---------- content + theme (single source of truth) ---------- */
const THEME = {
  ink: "#3b2427", // text + primary button
  accent: "#cf4f5b", // highlighted headline line
  blob: "#c6a5b6",
  pixel: "#5b3a36",
};

const CONTENT = {
  eyebrow: "Creative digital studio",
  title: ["Ideas that", "come alive", "on screen."], // last line is highlighted
  text: "A short supporting line goes here — say what you do and who you do it for.",
  primary: { label: "Start a project", href: "#contact" },
  secondary: { label: "See our work", href: "#work" },
};

// swap the placeholder links for your real ones
const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/", icon: "instagram" },
  { label: "LinkedIn", href: "https://linkedin.com/", icon: "linkedin" },
  { label: "WhatsApp", href: "https://wa.me/910000000000", icon: "whatsapp" },
  { label: "Call us", href: "tel:+910000000000", icon: "phone" },
];

/* ---------- icons ---------- */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Icon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5",
    "aria-hidden": true,
  };
  switch (name) {
    case "instagram":
      return (
        <svg {...common} {...stroke}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common} fill="currentColor">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.75 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.03c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4V9.75Z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common} {...stroke}>
          <path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5Z" />
          <path d="M9.2 8.6c.3 2.5 2.4 4.6 4.9 4.9l1.1-1.1-1.7-1-.8.7a3.4 3.4 0 0 1-1.5-1.5l.7-.8-1-1.7-1.7 1.5Z" />
        </svg>
      );
    default:
      return (
        <svg {...common} {...stroke}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      );
  }
}

/* ---------- hero ---------- */
const HeroSection = () => {
  const root = useRef(null);
  const [heroEl, setHeroEl] = useState(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);

  const setRoot = useCallback((el) => {
    root.current = el;
    setHeroEl(el);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  // pause the 3D loop while the hero is off-screen
  useEffect(() => {
    if (!heroEl) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      {
        threshold: 0.05,
      },
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, [heroEl]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-blob]", { x: -90, y: -90, opacity: 0, duration: 1.2 })
          .from(
            "[data-pixel]",
            {
              scale: 0,
              opacity: 0,
              duration: 0.5,
              stagger: 0.12,
              ease: "back.out(2.2)",
            },
            "<0.3",
          )
          .from("[data-eyebrow]", { y: 16, opacity: 0, duration: 0.7 }, "<0.1")
          .from(
            "[data-line]",
            { yPercent: 110, duration: 1, stagger: 0.12 },
            "<0.1",
          )
          .from(
            "[data-fade]",
            { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 },
            "-=0.6",
          )
          .from(
            "[data-social]",
            { x: 30, opacity: 0, duration: 0.7, stagger: 0.08 },
            "-=0.9",
          );

        // gentle floating pixels
        gsap.to("[data-pixel]", {
          y: -9,
          duration: 2.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.6,
          stagger: 0.35,
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={setRoot}
      className="relative isolate min-h-[100svh] overflow-hidden"
      style={{
        color: THEME.ink,
        backgroundColor: "#f7d9cd",
        backgroundImage: [
          "radial-gradient(42% 55% at 72% 40%, rgba(222,126,140,0.55) 0%, rgba(222,126,140,0) 70%)",
          "radial-gradient(55% 70% at 22% 62%, rgba(255,240,233,0.95) 0%, rgba(255,240,233,0) 70%)",
          "linear-gradient(180deg, #f9ddd2 0%, #f3cabd 100%)",
        ].join(","),
      }}
    >


      {/* 3D robot */}
      <div
        className={`absolute inset-x-0 bottom-0 z-0 h-[56svh] transition-opacity duration-700 lg:inset-y-0 lg:left-[30%] lg:right-[5%] lg:h-auto ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        {heroEl && (
          <RobotScene eventSource={heroEl} active={inView} onReady={onReady} />
        )}
      </div>

      {/* loader while the FBX streams in */}
      {!ready && (
        <div
          aria-hidden="true"
          className="absolute bottom-[22svh] left-1/2 z-0 h-10 w-10 -translate-x-1/2 animate-pulse rounded-full border-2 border-[#3b2427]/30 lg:bottom-1/2 lg:left-[62%]"
        />
      )}

      {/* headline column */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] container flex-col justify-start px-6 pt-28 sm:px-10 lg:justify-center lg:px-14 lg:py-28">
        <div className="max-w-[44rem]">
          <span
            data-eyebrow
            className="inline-flex items-center gap-2 rounded-full bg-white/60 px-3.5 py-1.5 text-[0.8rem] font-medium tracking-wide backdrop-blur ring-1 ring-black/5"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: THEME.accent }}
            />
            {CONTENT.eyebrow}
          </span>

          {/* size follows both width AND height, so it fits short laptop screens too */}
          <h1 className="mt-5 text-[clamp(2.4rem,min(8.5vw,8.2vh),4.5rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
            {CONTENT.title.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.1em]">
                <span
                  data-line
                  className="block"
                  style={
                    i === CONTENT.title.length - 1
                      ? { color: THEME.accent }
                      : undefined
                  }
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p
            data-fade
            className="mt-5 hidden max-w-[26rem] text-[1.05rem] leading-relaxed text-[#3b2427]/70 sm:block"
          >
            {CONTENT.text}
          </p>

          <div
            data-fade
            className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href={CONTENT.primary.href}
              className="btn btn-layered btn-primary"
              style={{ backgroundColor: THEME.ink }}
            >
              {CONTENT.primary.label}

              <ArrowUpRight className="w-4 h-4"/>
            </Link>
            
          </div>
        </div>
      </div>

      {/* social rail (right edge on desktop, bottom row on mobile) */}
      <nav
        aria-label="Social links"
        className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-3 lg:bottom-auto lg:left-auto lg:right-6 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:flex-col"
      >
        {SOCIALS.map((s) => (
          <a
            key={s.label}
            data-social
            href={s.href}
            target={s.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            aria-label={s.label}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-white/70 shadow-sm ring-1 ring-black/5 backdrop-blur transition-colors duration-300 hover:bg-[#3b2427] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b2427]"
          >
            <Icon name={s.icon} />
            <span className="pointer-events-none absolute right-full mr-3 hidden translate-x-2 whitespace-nowrap rounded-full bg-[#3b2427] px-3 py-1 text-xs font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 lg:block">
              {s.label}
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
};

export default HeroSection;
