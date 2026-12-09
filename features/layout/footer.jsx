"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SITE_CONFIG } from "@/config/site";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ============================================================
   CONTENT + THEME (single source of truth)
   ============================================================ */

const THEME = {
  ink: "#3b2427",
  accent: "#cf4f5b",
  page: "#fbf1ec", // the footer fades in from this color
};

// x / y are percentages of the map. Move them anywhere you like.
const POINTS = [
  {
    id: "branding",
    x: 24,
    y: 36,
    label: "Branding",
    role: "BRAND IDENTITY",
    title: "Brands people remember",
    text: "Logos and identity systems that look sharp everywhere.",
    tags: ["Logo", "Guidelines", "Packaging"],
    cta: "Explore branding",
    href: "#",
    gradient: ["#7a3b46", "#d27c88"],
    image: null,
  },
  {
    id: "design",
    x: 41,
    y: 68,
    label: "UI / UX",
    role: "PRODUCT DESIGN",
    title: "Interfaces that feel effortless",
    text: "Clear, modern design built around how people really use it.",
    tags: ["UI design", "UX research", "Prototyping"],
    cta: "Explore design",
    href: "#",
    gradient: ["#4b3340", "#b58aa2"],
    image: null,
  },
  {
    id: "web",
    x: 63,
    y: 30,
    label: "Web",
    role: "WEB DEVELOPMENT",
    title: "Websites built to perform",
    text: "Fast, responsive and animated, from landing pages to platforms.",
    tags: ["Next.js", "Web apps", "E-commerce"],
    cta: "Explore web",
    href: "#",
    gradient: ["#5b3a36", "#d29a85"],
    image: null,
  },
  {
    id: "marketing",
    x: 77,
    y: 63,
    label: "Marketing",
    role: "DIGITAL MARKETING",
    title: "Growth that you can measure",
    text: "Campaigns and content that turn attention into customers.",
    tags: ["Social", "SEO", "Ads"],
    cta: "Explore marketing",
    href: "#",
    gradient: ["#3b2427", "#b4606d"],
    image: null,
  },
  {
    id: "motion",
    x: 17,
    y: 67,
    label: "Motion",
    role: "MOTION & VIDEO",
    title: "Motion that tells the story",
    text: "Short-form video and animation that makes your brand move.",
    tags: ["Animation", "Video", "3D"],
    cta: "Explore motion",
    href: "#",
    gradient: ["#6b4a5e", "#e0a3ae"],
    image: null,
  },
  {
    id: "content",
    x: 56,
    y: 79,
    label: "Content",
    role: "CONTENT STUDIO",
    title: "Stories worth sharing",
    text: "Photography, copy and social content with a clear voice.",
    tags: ["Photo", "Copywriting", "Social"],
    cta: "Explore content",
    href: "#",
    gradient: ["#7b4a3f", "#e3b39a"],
    image: null,
  },
];

// center ring (like the START ring in the reference)
const START = { x: 50, y: 55, label: "LET'S TALK", href: "#contact" };

// swap for your real links
const SOCIALS = [
  { label: "LinkedIn", href: "https://linkedin.com/", icon: "linkedin" },
  { label: "Instagram", href: "https://instagram.com/", icon: "instagram" },
  { label: "X", href: "https://x.com/", icon: "x" },
];

const LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

/* ============================================================
   GENERATED ISOMETRIC CITY (used when you don't pass `mapSrc`)
   Deterministic, so server and browser render the same markup.
   ============================================================ */

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const t = amt < 0 ? 0 : 255;
    return Math.round(v + (t - v) * Math.abs(amt));
  });
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

const f = (n) => n.toFixed(1);

let CITY_MARKUP = null;
function getCityMarkup() {
  if (CITY_MARKUP) return CITY_MARKUP;

  const rand = mulberry32(20261208);
  const H = 900;
  const bases = [
    ["#f7e8de", 25],
    ["#f0d5c6", 20],
    ["#e6b3b9", 15],
    ["#cdb0c0", 12],
    ["#e8c3ae", 13],
    ["#d98f9a", 5],
    ["#8f6468", 5],
    ["#f4efe9", 5],
  ];
  const pick = () => {
    let r = rand() * 100;
    for (const [c, w] of bases) {
      r -= w;
      if (r <= 0) return c;
    }
    return bases[0][0];
  };

  const cells = [];
  for (let i = 0; i < 48; i++) {
    for (let j = 0; j < 48; j++) {
      const cx = 800 + (i - j) * 50;
      const cy = -80 + (i + j) * 25;
      if (cx < -110 || cx > 1710 || cy > H + 10) continue;
      cells.push({ i, j, cx, cy });
    }
  }
  cells.sort((a, b) => a.i + a.j - (b.i + b.j) || a.i - b.i);

  const diamond = (cx, cy, s) =>
    `${f(cx)},${f(cy + 25 - 25 * s)} ${f(cx + 50 * s)},${f(cy + 25)} ${f(cx)},${f(
      cy + 25 + 25 * s,
    )} ${f(cx - 50 * s)},${f(cy + 25)}`;

  let out = `<rect width="1600" height="900" fill="#efd9cc"/>`;
  const stroke = `stroke="rgba(59,36,39,0.14)" stroke-width="0.7" stroke-linejoin="round"`;

  for (const { cx, cy } of cells) {
    const water = cx - cy * 0.9 > 1050;
    const sand = !water && cx - cy * 0.9 > 985;

    if (water) {
      const w = rand() < 0.5 ? "#c3d4e8" : "#b8cce3";
      out += `<polygon points="${diamond(cx, cy, 1.02)}" fill="${w}"/>`;
      continue;
    }

    // road tile
    out += `<polygon points="${diamond(cx, cy, 1.02)}" fill="#f2e0d5"/>`;

    if (sand) {
      out += `<polygon points="${diamond(cx, cy, 0.9)}" fill="#f0dcbc"/>`;
      continue;
    }

    const roll = rand();

    if (roll < 0.13) {
      // park with trees
      out += `<polygon points="${diamond(cx, cy, 0.8)}" fill="#d3dcbb"/>`;
      const trees = 2 + Math.floor(rand() * 3);
      for (let t = 0; t < trees; t++) {
        const tx = cx + (rand() - 0.5) * 46;
        const ty = cy + 25 + (rand() - 0.5) * 22;
        const r = 5 + rand() * 4;
        out += `<circle cx="${f(tx)}" cy="${f(ty - r * 0.6)}" r="${f(r)}" fill="${
          rand() < 0.5 ? "#9fb58a" : "#8aa578"
        }"/>`;
      }
      continue;
    }

    if (roll < 0.22) {
      // empty plaza
      out += `<polygon points="${diamond(cx, cy, 0.76)}" fill="#f7eadf"/>`;
      continue;
    }

    // building
    const s = 0.6 + rand() * 0.18;
    const tall = rand() < 0.1;
    const h = tall ? 120 + rand() * 90 : 16 + rand() * 90;
    const base = pick();

    const T = [cx, cy + 25 - 25 * s];
    const R = [cx + 50 * s, cy + 25];
    const B = [cx, cy + 25 + 25 * s];
    const L = [cx - 50 * s, cy + 25];
    const p = (a, dy = 0) => `${f(a[0])},${f(a[1] - dy)}`;

    out += `<polygon points="${p(L)} ${p(B)} ${p(B, h)} ${p(L, h)}" fill="${shade(
      base,
      -0.1,
    )}" ${stroke}/>`;
    out += `<polygon points="${p(B)} ${p(R)} ${p(R, h)} ${p(B, h)}" fill="${shade(
      base,
      -0.2,
    )}" ${stroke}/>`;
    out += `<polygon points="${p(T, h)} ${p(R, h)} ${p(B, h)} ${p(L, h)}" fill="${shade(
      base,
      0.05,
    )}" ${stroke}/>`;
  }

  CITY_MARKUP = out;
  return out;
}

/* ============================================================
   SMALL PIECES
   ============================================================ */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Icon({ name }) {
  const common = { viewBox: "0 0 24 24", className: "h-[18px] w-[18px]", "aria-hidden": true };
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
    default:
      return (
        <svg {...common} fill="currentColor">
          <path d="M18.9 2H22l-7.2 8.2L23 22h-6.4l-5-6.5L5.8 22H2.7l7.7-8.8L1 2h6.5l4.5 5.9L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
        </svg>
      );
  }
}

/* the card that opens from a pointer */
function PointCard({ point, onClose, posRef, innerRef, closeRef }) {
  return (
    <div
      ref={posRef}
      className="absolute bottom-[4.75rem] left-3 right-3 z-40 md:bottom-auto md:left-0 md:right-auto md:top-0 md:w-[340px]"
    >
      <div
        ref={innerRef}
        role="dialog"
        aria-label={point.title}
        className="rounded-[1.75rem] bg-white p-2.5 shadow-[0_30px_80px_-20px_rgba(59,36,39,0.55)] ring-1 ring-black/5"
      >
        {/* media */}
        <div
          className="relative aspect-[16/9] overflow-hidden rounded-[1.25rem]"
          style={{
            background: `linear-gradient(135deg, ${point.gradient[0]}, ${point.gradient[1]})`,
          }}
        >
          {point.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={point.image}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {!point.image && (
            <div aria-hidden="true">
              <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
              <span className="absolute bottom-[22%] right-[24%] block h-4 w-4 bg-white/30" />
              <span className="absolute bottom-[34%] right-[14%] block h-5 w-5 bg-white/35" />
              <span className="absolute bottom-[48%] right-[6%] block h-6 w-6 bg-white/40" />
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3b2427] shadow-sm">
            {point.label}
          </span>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#3b2427] shadow-sm transition-transform duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true" {...stroke}>
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {/* body */}
        <div className="px-3 pb-3 pt-4 text-center">
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#3b2427]/55">
            {point.role}
          </p>
          <h3 className="mx-auto mt-2 max-w-[18rem] text-[1.2rem] font-medium leading-snug text-[#3b2427]">
            {point.title}
          </h3>
          <p className="mx-auto mt-2 max-w-[19rem] text-sm leading-relaxed text-[#3b2427]/65">
            {point.text}
          </p>

          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {point.tags.map((t) => (
              <li
                key={t}
                className="rounded-full bg-[#f6e6de] px-3 py-1.5 text-xs font-medium text-[#3b2427]"
              >
                {t}
              </li>
            ))}
          </ul>

          <a
            href={point.href}
            className="group mt-5 flex items-center justify-center gap-2 rounded-2xl bg-[#3b2427] px-5 py-3.5 text-[0.95rem] font-semibold text-white transition-colors duration-300 hover:bg-[#cf4f5b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b2427]"
          >
            {point.cta}
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              {...stroke}
            >
              <path d="M6 14 14 6M7 6h7v7" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FOOTER
   Props
     mapSrc     optional image path (a wide, ~16:9 map). Without it the
                generated isometric city is shown.
     points     override the POINTS array
   ============================================================ */

export default function Footer({ mapSrc, points = POINTS }) {
  const root = useRef(null);
  const scroller = useRef(null);
  const pointerRefs = useRef({});
  const posRef = useRef(null);
  const innerRef = useRef(null);
  const closeRef = useRef(null);

  const [activeId, setActiveId] = useState(null);
  const [hint, setHint] = useState(true);

  const active = points.find((p) => p.id === activeId) || null;
  const cityMarkup = useMemo(() => (mapSrc ? "" : getCityMarkup()), [mapSrc]);
  const year = new Date().getFullYear();

  /* ---------- scroll-linked reveal + entrances ---------- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = {
          trigger: root.current,
          start: "top 90%",
          end: "top 15%",
          scrub: 0.6,
        };

        // misty & grey → colorful as the footer arrives
        gsap.fromTo(
          "[data-map]",
          { filter: "grayscale(1) brightness(1.12)" },
          { filter: "grayscale(0) brightness(1)", ease: "none", scrollTrigger: st },
        );
        gsap.fromTo(
          "[data-mist]",
          { opacity: 0.9 },
          { opacity: 0, ease: "none", scrollTrigger: st },
        );
        gsap.fromTo(
          "[data-stage]",
          { scale: 1.1 },
          { scale: 1, ease: "none", scrollTrigger: st },
        );

        // pointers, ring and pills pop in
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top 45%", once: true },
          })
          .from("[data-pop]", {
            scale: 0,
            opacity: 0,
            duration: 0.6,
            stagger: 0.09,
            ease: "back.out(2.4)",
          })
          .from(
            "[data-start]",
            { scale: 0.6, opacity: 0, duration: 0.9, ease: "back.out(1.6)" },
            0.1,
          )
          .from(
            "[data-pill]",
            { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" },
            0.2,
          );

        gsap.to("[data-spin]", {
          rotation: 360,
          duration: 16,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  /* ---------- phones: start the swipeable map centered ---------- */
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  /* ---------- card open / close ---------- */
  const closeCard = useCallback(() => {
    const el = innerRef.current;
    if (!el) {
      setActiveId(null);
      return;
    }
    gsap.to(el, {
      opacity: 0,
      scale: 0.9,
      duration: 0.2,
      ease: "power2.in",
      onComplete: () => setActiveId(null),
    });
  }, []);

  const togglePoint = (id) => {
    if (activeId === id) closeCard();
    else setActiveId(id);
  };

  // place the card next to its pointer, then animate it in
  useLayoutEffect(() => {
    if (!activeId) return;
    const rootEl = root.current;
    const pos = posRef.current;
    const inner = innerRef.current;
    const btn = pointerRefs.current[activeId];
    if (!rootEl || !pos || !inner || !btn) return;

    const place = () => {
      const desktop = window.matchMedia("(min-width: 768px)").matches;
      if (!desktop) {
        gsap.set(pos, { x: 0, y: 0 });
        gsap.set(inner, { transformOrigin: "50% 100%" });
        return;
      }
      const r = rootEl.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const cw = pos.offsetWidth;
      const ch = pos.offsetHeight;
      const px = b.left + b.width / 2 - r.left;
      const py = b.top + b.height / 2 - r.top;
      const gap = 26;

      let left = px + gap;
      if (left + cw > r.width - 16) left = px - gap - cw;
      left = gsap.utils.clamp(16, Math.max(16, r.width - cw - 16), left);

      let top = py - ch / 2;
      top = gsap.utils.clamp(16, Math.max(16, r.height - ch - 96), top);

      gsap.set(pos, { x: left, y: top });
      gsap.set(inner, { transformOrigin: `${px - left}px ${py - top}px` });
    };

    place();
    gsap.fromTo(
      inner,
      { opacity: 0, scale: 0.86, y: 10 },
      { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.5)" },
    );
    closeRef.current?.focus({ preventScroll: true });

    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [activeId]);

  // Escape + click outside close the card
  useEffect(() => {
    if (!activeId) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeCard();
    };
    const onDown = (e) => {
      if (posRef.current?.contains(e.target)) return;
      if (e.target.closest("[data-pointer]")) return;
      closeCard();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [activeId, closeCard]);

  return (
    <footer
      ref={root}
      aria-label="Footer"
      className="relative isolate h-[88svh] min-h-[560px] overflow-hidden md:h-[100svh]"
      style={{ backgroundColor: THEME.page, color: THEME.ink }}
    >
      {/* map layer: cover-fitted 16:9 stage that holds the map AND the pointers.
          On phones it can be swiped sideways. */}
      <div
        ref={scroller}
        onScroll={() => hint && setHint(false)}
        className="absolute inset-0 flex items-center overflow-y-hidden overflow-x-auto md:justify-center md:overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ containerType: "size" }}
      >
        <div
          data-stage
          className="relative flex-none"
          style={{
            width: "max(100cqw, calc(100cqh * 16 / 9))",
            aspectRatio: "16 / 9",
          }}
        >
          {/* the map */}
          <div data-map className="absolute inset-0 will-change-[filter]">
            {mapSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mapSrc}
                alt=""
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                className="h-full w-full"
                dangerouslySetInnerHTML={{ __html: cityMarkup }}
              />
            )}
          </div>

          {/* center ring */}
          <a
            data-start
            href={START.href}
            aria-label={START.label}
            className="group absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/55 shadow-[0_0_60px_rgba(207,79,91,0.35)] ring-1 ring-white/70 backdrop-blur-sm transition-transform duration-500 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b2427]"
            style={{
              left: `${START.x}%`,
              top: `${START.y}%`,
              width: "clamp(110px, 11vw, 170px)",
              height: "clamp(110px, 11vw, 170px)",
            }}
          >
            <svg
              data-spin
              viewBox="0 0 200 200"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <path id="start-circle" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
              </defs>
              <text
                fill={THEME.ink}
                fontSize="19"
                fontWeight="700"
                letterSpacing="4"
              >
                <textPath href="#start-circle">
                  {`${START.label} • ${START.label} • `}
                </textPath>
              </text>
            </svg>
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#3b2427] text-white transition-colors duration-300 group-hover:bg-[#cf4f5b]">
              <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5" {...stroke}>
                <path d="M6 14 14 6M7 6h7v7" />
              </svg>
            </span>
          </a>

          {/* pointers */}
          {points.map((p, i) => {
            const isActive = p.id === activeId;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  pointerRefs.current[p.id] = el;
                }}
                data-pointer
                type="button"
                onClick={() => togglePoint(p.id)}
                aria-label={p.label}
                aria-expanded={isActive}
                className="group absolute z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center focus-visible:outline-none"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <span data-pop className="relative flex items-center justify-center">
                  {/* label on hover (desktop) */}
                  <span className="pointer-events-none absolute bottom-full mb-2 hidden translate-y-1 whitespace-nowrap rounded-full bg-[#3b2427] px-3 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:block">
                    {p.label}
                  </span>

                  {/* pulse */}
                  <span
                    aria-hidden="true"
                    className="absolute h-4 w-4 animate-ping rounded-full bg-white/80 [animation-duration:2.4s]"
                    style={{ animationDelay: `${i * 0.35}s` }}
                  />
                  {/* active ring */}
                  <span
                    aria-hidden="true"
                    className={`absolute h-9 w-9 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(59,36,39,0.25)] transition-all duration-300 ${
                      isActive ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                  {/* dot */}
                  <span className="relative block h-4 w-4 rounded-full bg-white shadow-[0_2px_10px_rgba(59,36,39,0.45)] ring-2 ring-[#3b2427]/25 transition-transform duration-300 group-hover:scale-125 group-focus-visible:scale-125 group-focus-visible:ring-[#3b2427]" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* mist + top fade (blends the section above into the map) */}
      <div
        data-mist
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{ backgroundColor: THEME.page }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[34%]"
        style={{
          background: `linear-gradient(to bottom, ${THEME.page} 0%, ${THEME.page}cc 35%, transparent 100%)`,
        }}
      />

      {/* swipe hint (phones only) */}
      {hint && (
        <div className="pointer-events-none absolute left-1/2 top-[18%] z-20 -translate-x-1/2 rounded-full bg-[#3b2427]/80 px-4 py-2 text-xs font-medium text-white backdrop-blur md:hidden">
          Swipe to explore
        </div>
      )}

      {/* bottom pills */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex items-end justify-between gap-2 sm:inset-x-6 sm:bottom-6 lg:inset-x-[7.5%]">
        <div
          data-pill
          className="pointer-events-auto flex items-center gap-4 rounded-full bg-[#3b2427]/85 px-5 py-3 text-xs text-white shadow-lg backdrop-blur-md sm:gap-6 sm:px-7 sm:py-4 sm:text-sm"
        >
          {LEGAL.map((l) => (
            <a key={l.label} href={l.href} className="transition-opacity hover:opacity-70">
              {l.label}
            </a>
          ))}
          <span className="text-white/60">
            © {year} {SITE_CONFIG?.name}
          </span>
        </div>

        <div
          data-pill
          className="pointer-events-auto flex items-center gap-1 rounded-full bg-[#3b2427]/85 px-3 py-2 text-white shadow-lg backdrop-blur-md sm:px-4 sm:py-3"
        >
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:h-9 sm:w-9"
            >
              <Icon name={s.icon} />
            </a>
          ))}
        </div>
      </div>

      {/* the card */}
      {active && (
        <PointCard
          key={active.id}
          point={active}
          onClose={closeCard}
          posRef={posRef}
          innerRef={innerRef}
          closeRef={closeRef}
        />
      )}
    </footer>
  );
}