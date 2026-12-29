"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { Instagram, LinkedIn, WhatsApp } from "@/app/icons/social";
import PageWrapper from "@/features/layout/page-wrapper";
import { Eyebrow } from "@/features/layout/section-header";
import { SITE_CONFIG } from "@/config/site";
gsap.registerPlugin(useGSAP);

// three.js only loads in the browser, in its own chunk
const RobotScene = dynamic(() => import("./robot-scene"), { ssr: false });

/* ---------- content ---------- */
const CONTENT = {
  eyebrow: "Your all in one creative house",
  title: ["Every ingredient", "your brand needs."], // last line is highlighted
  text: "Strategy, design, content, technology and performance marketing, all under one roof.",
  primary: { label: "Start a project", href: "#contact" },
  secondary: { label: "See what we do", href: "#work" },
};

const SOCIALS = [
  {
    label: "Instagram",
    href: SITE_CONFIG.social.instagram,
    icon: Instagram,
    size: 21,
  },
  {
    label: "LinkedIn",
    href: SITE_CONFIG.social.linkedin,
    icon: LinkedIn,
    size: 19,
  },
  {
    label: "WhatsApp",
    href: `https://wa.me/${SITE_CONFIG.contact.whatsapp}`,
    icon: WhatsApp,
    size: 22,
  },
  ...SITE_CONFIG.contact.mobileNumbers.map((number, index) => ({
    label: index === 0 ? "Call us" : "Call us (2)",
    href: `tel:${number.replace(/\s/g, "")}`,
    icon: Phone,
    size: 20,
  })),
].filter((item) => item.href);


// floating pixels around the mascot (l / t are % of the mascot stage)
// colors are full Tailwind class names so Tailwind can see them
const PIXELS = [
  { l: "8%", t: "18%", s: 14, c: "bg-primary-500" },
  { l: "86%", t: "14%", s: 10, c: "bg-secondary-500" },
  { l: "93%", t: "46%", s: 16, c: "bg-primary-500" },
  { l: "4%", t: "56%", s: 10, c: "bg-secondary-500" },
  { l: "78%", t: "74%", s: 12, c: "bg-secondary-500" },
  { l: "16%", t: "80%", s: 14, c: "bg-primary-500" },
];

/*
  Where the mascot lives (shared by the environment and the 3D canvas so they
  always line up):
  - phones / tablets: a band at the bottom, full width. The robot is framed high
    inside it, so there is empty desk space under the laptop for the social icons
  - desktop: the right ~65% of the hero, full height
*/
const STAGE =
  "absolute inset-x-0 bottom-0 h-[56svh] sm:h-[54svh] lg:inset-y-0 lg:left-[30%] lg:right-[5%] lg:h-auto";

/* ---------- mascot environment (pure CSS, sits behind the 3D robot) ---------- */
function MascotEnvironment() {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-0 overflow-hidden lg:overflow-visible ${STAGE}`}
    >
      {/* soft light falling from above */}
      <div
        className="absolute left-1/2 top-0 h-full w-[70%] -translate-x-1/2 bg-linear-to-b from-tertiary-100/90 to-transparent to-75% opacity-70 blur-xl"
        style={{ clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)" }}
      />

      {/* rose halo + orbit rings, centred on the mascot */}
      <div className="absolute inset-0 grid place-items-center">
        <div
          data-depth="14"
          className="aspect-square h-[88%] rounded-full bg-radial from-secondary-400/80 via-secondary-300/50 via-40% to-transparent to-70%"
        />
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <div
          data-depth="-10"
          className="aspect-square h-[76%] rounded-full border border-primary-500/15"
        />
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <div data-depth="-20" className="aspect-square h-[60%]">
          {/* slow orbiting dot */}
          <div
            data-orbit
            className="relative h-full w-full rounded-full border border-dashed border-secondary-500/50"
          >
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary-500 shadow-[0_0_14px_3px] shadow-secondary-500/70" />
          </div>
        </div>
      </div>

      {/* floor grid (the laptop has its own shadow, so no extra platform here) */}
      <div className="absolute inset-x-0 bottom-0 h-[36%]">
        <div
          className="absolute inset-0 bg-[linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] bg-[size:52px_52px] text-primary-500/15"
          style={{
            transform: "perspective(420px) rotateX(62deg)",
            transformOrigin: "50% 100%",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 85% at 50% 100%, #000 20%, transparent 75%)",
            maskImage:
              "radial-gradient(ellipse 60% 85% at 50% 100%, #000 20%, transparent 75%)",
          }}
        />
      </div>

      {/* floating pixels */}
      {PIXELS.map((p, i) => (
        <span
          key={i}
          data-pixel
          className={`absolute rounded-[3px] ${p.c}`}
          style={{ left: p.l, top: p.t, width: p.s, height: p.s }}
        />
      ))}
    </div>
  );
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

  /* entrance + floating pixels + orbit */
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

        // slow orbiting dot on the dashed ring
        gsap.to("[data-orbit]", {
          rotation: 360,
          duration: 40,
          ease: "none",
          repeat: -1,
        });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [] },
  );

  /* rose glow that follows the mouse + subtle parallax (mouse devices only) */
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const glow = el.querySelector("[data-glow]");
          const light = el.querySelector("[data-glow-light]");
          const core = el.querySelector("[data-glow-core]");
          if (!glow || !light || !core) return;

          const layers = [glow, light, core];
          gsap.set(layers, { xPercent: -50, yPercent: -50, opacity: 0 });

          const gx = gsap.quickTo(glow, "x", {
            duration: 0.9,
            ease: "power3.out",
          });
          const gy = gsap.quickTo(glow, "y", {
            duration: 0.9,
            ease: "power3.out",
          });
          const lx = gsap.quickTo(light, "x", {
            duration: 0.6,
            ease: "power3.out",
          });
          const ly = gsap.quickTo(light, "y", {
            duration: 0.6,
            ease: "power3.out",
          });
          const cx = gsap.quickTo(core, "x", {
            duration: 0.18,
            ease: "power2.out",
          });
          const cy = gsap.quickTo(core, "y", {
            duration: 0.18,
            ease: "power2.out",
          });

          const depthEls = gsap.utils.toArray("[data-depth]", el).map((d) => ({
            k: parseFloat(d.dataset.depth) || 0,
            x: gsap.quickTo(d, "x", { duration: 1.3, ease: "power3.out" }),
            y: gsap.quickTo(d, "y", { duration: 1.3, ease: "power3.out" }),
          }));

          let visible = false;

          const onMove = (e) => {
            const r = el.getBoundingClientRect();
            const px = e.clientX - r.left;
            const py = e.clientY - r.top;

            if (!visible) {
              visible = true;
              gsap.set(layers, { x: px, y: py });
              gsap.to(layers, { opacity: 1, duration: 0.5, overwrite: "auto" });
            }

            gx(px);
            gy(py);
            lx(px);
            ly(py);
            cx(px);
            cy(py);

            const nx = px / r.width - 0.5;
            const ny = py / r.height - 0.5;
            depthEls.forEach((d) => {
              d.x(nx * d.k * 2);
              d.y(ny * d.k * 2);
            });
          };

          const onLeave = () => {
            visible = false;
            gsap.to(layers, { opacity: 0, duration: 0.6, overwrite: "auto" });
            depthEls.forEach((d) => {
              d.x(0);
              d.y(0);
            });
          };

          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);

          return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [] },
  );

  return (
    <section
      ref={setRoot}
      className="relative isolate min-h-[100svh] overflow-hidden bg-secondary-200 text-primary-700"
    >
      {/* background: dusty-rose base, stronger rose glow behind the mascot, soft light on the text side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-tertiary-200 via-secondary-200 to-secondary-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial-[70%_42%_at_50%_72%] from-secondary-500/55 via-secondary-400/25 via-45% to-transparent to-75% lg:bg-radial-[48%_62%_at_68%_46%] lg:from-secondary-500/60 lg:via-secondary-400/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-radial-[75%_40%_at_25%_22%] from-secondary-50/95 to-transparent to-70% lg:bg-radial-[55%_70%_at_20%_60%]"
      />

      {/* mauve blob, top-left corner */}
      <div
        aria-hidden="true"
        data-depth="10"
        className="pointer-events-none absolute -left-32 -top-32 z-0 h-[30rem] w-[30rem]"
      >
        <div
          data-blob
          className="h-full w-full rounded-full bg-radial-[at_60%_60%] from-quaternary-500 via-quaternary-400 via-45% to-transparent to-72% opacity-80 blur-2xl"
        />
      </div>

      {/* environment around the mascot */}
      <MascotEnvironment />

      {/* rose glow behind the robot (follows the mouse; hidden until the mouse moves) */}
      <div
        aria-hidden="true"
        data-glow
        className="pointer-events-none absolute left-0 top-0 z-0 h-[34rem] w-[34rem] rounded-full bg-radial from-secondary-500/55 via-secondary-400/30 via-35% to-transparent to-68% opacity-0 blur-sm"
      />

      {/* 3D robot */}
      <div
        className={`z-0 transition-opacity duration-700 ${STAGE} ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        {heroEl && (
          <RobotScene eventSource={heroEl} active={inView} onReady={onReady} />
        )}
      </div>

      {/* rose light that falls on the robot itself */}
      <div
        aria-hidden="true"
        data-glow-light
        className="pointer-events-none absolute left-0 top-0 z-[5] h-[22rem] w-[22rem] rounded-full mix-blend-soft-light bg-radial from-secondary-500 via-secondary-400/50 via-40% to-transparent to-70% opacity-0"
      />

      {/* loader while the FBX streams in */}
      {!ready && (
        <div
          aria-hidden="true"
          className="absolute bottom-[26svh] left-1/2 z-0 h-10 w-10 -translate-x-1/2 animate-pulse rounded-full border-2 border-primary-700/30 lg:bottom-1/2 lg:left-[62%]"
        />
      )}

      {/* headline column */}
      {/* <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] container flex-col justify-start px-5 pt-28 sm:px-10 sm:pt-32 lg:justify-center lg:px-14 lg:py-28"> */}
      <PageWrapper
        as="div"
        className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col"
        containerClassName="relative flex w-full flex-1 flex-col justify-start pt-20 sm:pt-24 lg:justify-center lg:pt-0"
      >
        {/* Social navigation */}
        <nav
          aria-label="Social links"
          className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2.5 rounded-full border border-primary-700/10 bg-white/70 p-2 shadow-[0_4px_18px_rgba(60,35,35,0.08)] lg:bottom-8 lg:left-auto lg:right-0 lg:translate-x-0 lg:flex-col lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        >
          {SOCIALS.map((s, i) => {
            const Icon = s.icon;

            return (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel={
                  s.href.startsWith("http") ? "noopener noreferrer" : undefined
                }
                style={{ animationDelay: `${0.9 + i * 0.08}s` }}
                className="group relative flex h-11 w-11 shrink-0 animate-[social-in_0.7s_ease-out_both] items-center justify-center rounded-full border border-primary-700/10 bg-white/80 text-primary-800 shadow-[0_2px_8px_rgba(60,35,35,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.04] hover:bg-primary-700 hover:text-white active:scale-95 lg:h-12 lg:w-12"
              >
                <Icon size={s.size} />

                <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-primary-700 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100 lg:block">
                  {s.label}
                </span>
              </a>
            );
          })}
        </nav>

        <Eyebrow animate={false}>{CONTENT.eyebrow}</Eyebrow>

        {/* <span
          data-eyebrow
          className="inline-flex items-center gap-2 self-start rounded-full bg-white/60 px-3 py-1.5 text-[0.75rem] font-medium tracking-wide backdrop-blur ring-1 ring-black/5 sm:px-3.5 sm:text-[0.8rem]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-secondary-700" />
          {CONTENT.eyebrow}
        </span> */}

        {/* size follows both width AND height, so it fits phones and short laptop screens too */}
        <h1 className="mt-4 text-[clamp(1.75rem,min(7.4vw,8.2vh),4.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] sm:mt-5 sm:leading-[1.04]">
          {CONTENT.title.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.1em]">
              <span
                data-line
                className={`block ${
                  i === CONTENT.title.length - 1 ? "text-secondary-700" : ""
                }`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>

        {/* hidden on very short phones so the robot never collides with the text */}
        <p
          data-fade
          className="mt-3 max-w-[26rem] text-[0.95rem] leading-relaxed text-primary-700/70 sm:mt-5 sm:text-[1.05rem] max-sm:[@media(max-height:720px)]:hidden"
        >
          {CONTENT.text}
        </p>

        {/* two buttons side by side on phones, natural size from tablets up */}
        <div
          data-fade
          className="pointer-events-auto mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap sm:items-center"
        >
          <Link
            href={CONTENT.primary.href}
            className="btn btn-layered btn-primary bg-primary-700 max-sm:w-full max-sm:justify-center max-sm:!px-3 max-sm:!py-3 max-sm:!text-[0.8rem]"
          >
            {CONTENT.primary.label}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href={CONTENT.secondary.href}
            className="btn btn-layered btn-primary bg-secondary-700 max-sm:w-full max-sm:justify-center max-sm:!px-3 max-sm:!py-3 max-sm:!text-[0.8rem]"
          >
            {CONTENT.secondary.label}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </PageWrapper>
      {/* </div> */}

      <style>{`@keyframes social-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}`}</style>

      {/* rose dot at the cursor (mouse devices only; hidden until the mouse moves) */}
      <div
        aria-hidden="true"
        data-glow-core
        className="pointer-events-none absolute left-0 top-0 z-30 h-3 w-3 rounded-full bg-secondary-500 opacity-0 shadow-[0_0_16px_6px] shadow-secondary-500/60 ring-2 ring-secondary-300/80"
      />
    </section>
  );
};

export default HeroSection;
