"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG } from "@/config/site";

gsap.registerPlugin(useGSAP);

/* ---------- theme (matches the hero) ---------- */
const THEME = {
  accent: "#e07a86",
  blob: "#c6a5b6",
  pixel: "#5b3a36",
  bgTop: "#f9ddd2",
  bgBottom: "#f3cabd",
};

/**
 * Full-screen splash that simply stays on screen.
 * Your logo image already contains the icon, name and tagline, so nothing else is added.
 *
 * Props
 *  logoSrc  path to your logo (put it in /public), default "/logo.png"
 *  alt      accessible name for the logo
 */
export default function SplashScreen() {
  const root = useRef(null);

  // no scrolling behind the splash
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // opening animation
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
            "<0.2",
          )
          .from("[data-glow]", { scale: 0.6, opacity: 0, duration: 1.4 }, 0.1)
          .from(
            "[data-intro]",
            {
              scale: 0.8,
              y: 24,
              opacity: 0,
              duration: 1.1,
              ease: "back.out(1.5)",
            },
            0.2,
          );

        // continuous motion
        gsap.to("[data-float]", {
          y: -10,
          duration: 2.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to("[data-breathe]", {
          scale: 1.12,
          opacity: 0.75,
          duration: 2.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        gsap.to("[data-pixel]", {
          y: -8,
          duration: 2.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.4,
          stagger: 0.35,
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden px-6"
      style={{
        backgroundColor: THEME.bgTop,
        backgroundImage: [
          "radial-gradient(42% 52% at 50% 48%, rgba(222,126,140,0.4) 0%, rgba(222,126,140,0) 70%)",
          "radial-gradient(55% 70% at 18% 72%, rgba(255,240,233,0.9) 0%, rgba(255,240,233,0) 70%)",
          `linear-gradient(180deg, ${THEME.bgTop} 0%, ${THEME.bgBottom} 100%)`,
        ].join(","),
      }}
    >
      {/* top-left blob + pixels (same motif as the hero) */}
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left scale-[0.6] sm:scale-75 lg:scale-100">
        <svg
          data-blob
          aria-hidden="true"
          width="170"
          height="300"
          viewBox="0 0 170 300"
        >
          <path
            d="M0 0H165C170 70 110 100 70 140C30 180 45 250 0 300Z"
            fill={THEME.blob}
          />
        </svg>
        <span
          data-pixel
          className="absolute left-[112px] top-[152px] block h-6 w-6"
          style={{ backgroundColor: THEME.pixel }}
        />
        <span
          data-pixel
          className="absolute left-[148px] top-[114px] block h-[26px] w-[26px]"
          style={{ backgroundColor: THEME.pixel }}
        />
        <span
          data-pixel
          className="absolute left-[185px] top-[72px] block h-[30px] w-[30px]"
          style={{ backgroundColor: THEME.pixel }}
        />
      </div>

      {/* logo */}
      <div className="relative flex items-center justify-center">
        <div data-glow aria-hidden="true" className="absolute">
          <div
            data-breathe
            className="h-[70vmin] max-h-[640px] w-[70vmin] max-w-[640px] rounded-full blur-3xl"
            style={{
              background: `radial-gradient(circle, ${THEME.accent} 0%, rgba(224,122,134,0) 68%)`,
              opacity: 0.55,
            }}
          />
        </div>

        <div data-intro className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-float
            src={SITE_CONFIG.logo.vertical}
            alt={SITE_CONFIG.name}
            draggable={false}
            decoding="async"
            fetchPriority="high"
            className="block h-auto max-h-[38svh] w-[min(62vw,220px)] select-none object-contain drop-shadow-[0_20px_34px_rgba(59,36,39,0.22)] sm:w-[260px] lg:w-[300px]"
          />
        </div>
      </div>
    </div>
  );
}
