"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archivo_Black, Outfit } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const display = Archivo_Black({ subsets: ["latin"], weight: "400" });
const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "700"] });

/* ------------------------------------------------------------------ content */
const TITLE = ["Digital Cake", "Framework"];
const LOGO_SRC = "/Images/360/logo.svg";
const HREF = (step) => `/services/${step.slug}`; // match this to your routes
const RETURN_KEY = "cake-wheel:return";

// clockwise from the top-left
const STEPS = [
  {
    slug: "design",
    title: "Design It.",
    text: "Build the foundation.",
    block: "/Images/360/1.svg",
  },
  {
    slug: "create",
    title: "Create It.",
    text: "Tell the story.",
    block: "/Images/360/2.svg",
  },
  {
    slug: "innovate",
    title: "Innovate It.",
    text: "Stay ahead.",
    block: "/Images/360/3.svg",
  },
  {
    slug: "market",
    title: "Market It.",
    text: "Reach the audience.",
    block: "/Images/360/4.svg",
  },
  {
    slug: "manage",
    title: "Manage It.",
    text: "Keep it running.",
    block: "/Images/360/5.svg",
  },
  {
    slug: "deliver",
    title: "Deliver It.",
    text: "Bring it to life.",
    block: "/Images/360/6.svg",
  },
];

// where each SVG sits, from the Figma layout: [x, y, width, height]
const FRAMES = [
  [307.9, 57.6, 273.0, 235.2],
  [548.8, 86.0, 211.5, 182.3],
  [630.0, 210.5, 174.2, 202.0],
  [543.5, 332.5, 217.9, 187.7],
  [336.6, 333.2, 220.7, 190.2],
  [288.1, 194.1, 192.5, 223.1],
];
// where each leader line touches its slice
const TARGETS = [
  [366, 135],
  [740, 146],
  [797, 296],
  [722, 446],
  [380, 446],
  [305, 296],
];

const BG = "#f1e8e4";
const DARK = "#4a3835";
const MAUVE = "#a5766a";
const MUTED = "#6d5652";

/* ------------------------------------------------------------- motion tuning */
const SCROLL_END = 0.97; // the turn completes here, then holds
const LEAD = 8;
const LIFT = 10;
const HOVER = 12;
const DIM = 0.55;

/* ----------------------------------------------------------------- geometry */
const VB = { x: -70, w: 1240, h: 620 };
const FULL_VB = `${VB.x} 0 ${VB.w} ${VB.h}`;
const CX = 550;
const CY = 300;
const K = 0.76;
const R = 250;
const R0 = 86;
const HUB = 74;
const RING = { rx: 330, ry: 285, cy: 300 };
const PHI0 = -75;

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
// rounded so the server and browser build identical SVG paths
const round = (v) => Math.round(v * 100) / 100;

const P = (phi, r) => [
  round(CX + r * Math.sin(rad(phi))),
  round(CY - r * K * Math.cos(rad(phi))),
];
const ringPt = (phi) => [
  round(CX + RING.rx * Math.sin(rad(phi))),
  round(RING.cy - RING.ry * Math.cos(rad(phi))),
];

// invisible click and hover area for each slice
const hitArea = (a0, a1) => {
  const arc = (from, to, r) =>
    Array.from({ length: 13 }, (_, i) => P(from + ((to - from) * i) / 12, r));
  return (
    "M" +
    [...arc(a0, a1, R), ...arc(a1, a0, R0)].map((p) => p.join(" ")).join("L") +
    "Z"
  );
};

const MID = STEPS.map((_, k) => -30 + 60 * k);
const SPOTS = [
  { side: "L", y: 92 },
  { side: "R", y: 92 },
  { side: "R", y: 296 },
  { side: "R", y: 508 },
  { side: "L", y: 508 },
  { side: "L", y: 296 },
];
const DOT_X = { L: 170, R: 930 };
const pct = (v, total) => `${(v / total) * 100}%`;

const SLICES = STEPS.map((step, k) => {
  const { side, y } = SPOTS[k];
  const [tx, ty] = TARGETS[k];
  const [x, top, w, h] = FRAMES[k];
  const elbow = tx + (side === "L" ? -45 : 45);
  return {
    ...step,
    side,
    dot: [DOT_X[side], y],
    line: `M${DOT_X[side]} ${y}H${elbow}L${tx} ${ty}`,
    hit: hitArea(-60 + 60 * k + 1.3, 60 * k - 1.3),
    style: {
      left: pct(x - VB.x, VB.w),
      top: pct(top, VB.h),
      width: pct(w, VB.w),
      height: pct(h, VB.h),
    },
    // a percentage of the image height, so the lift scales with the screen
    lift: (px) => (-px / h) * 100,
  };
});
const PAINT_ORDER = [...SLICES.keys()].sort(
  (a, b) => Math.cos(rad(MID[b])) - Math.cos(rad(MID[a])),
);

const RING_PATH = (() => {
  const [x0, y0] = ringPt(PHI0);
  const [x1, y1] = ringPt(PHI0 + 180);
  const a = `${RING.rx} ${RING.ry} 0 1 1`;
  return `M${x0} ${y0}A${a} ${x1} ${y1}A${a} ${x0} ${y0}`;
})();

const LAYER =
  "pointer-events-none absolute inset-0 h-full w-full overflow-visible";

/* ---------------------------------------------------------------- component */
export default function CakeWheelSection() {
  const router = useRouter();
  const wrap = useRef(null);
  const ringFill = useRef(null);
  const pointer = useRef(null);
  const hintEl = useRef(null);
  const sliceEls = useRef([]);
  const lineEls = useRef([]);
  const dotEls = useRef([]);
  const labelEls = useRef([]);
  const capEls = useRef([]);
  const pipEls = useRef([]);
  const hubEl = useRef(null);
  const logoEl = useRef(null);
  const pulseEl = useRef(null);
  const hubShadow = useRef(null);
  const introEl = useRef(null);

  const isReady = () => wrap.current?.dataset.ready === "true";
  // only return to the finished wheel if the visitor had finished it
  const remember = () => {
    if (!isReady()) return;
    try {
      sessionStorage.setItem(RETURN_KEY, "1");
    } catch {}
  };
  const open = (k) => {
    if (!isReady()) return;
    remember();
    router.push(HREF(SLICES[k]));
  };
  const hover = (k, over) => {
    if (!isReady()) return;
    gsap.to(sliceEls.current[k], {
      yPercent: SLICES[k].lift(LIFT + (over ? HOVER : 0)),
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const s = { t: 0 };
      const on = SLICES.map(() => false);
      let shown = -2;
      let instant = false;
      let ptrScale = 1;
      let back = false;
      let frame = 0;
      try {
        back = sessionStorage.getItem(RETURN_KEY) === "1";
      } catch {}
      const D = (v) => (instant ? 0 : v);

      const setActive = (k, active) => {
        gsap.to(sliceEls.current[k], {
          yPercent: active ? SLICES[k].lift(LIFT) : 0,
          opacity: active ? 1 : DIM,
          duration: D(active ? 0.85 : 0.5),
          ease: active ? "back.out(1.8)" : "power3.out",
          overwrite: "auto",
        });
        gsap.to(lineEls.current[k], {
          strokeDashoffset: active ? 0 : 1,
          duration: D(active ? 0.9 : 0.35),
          ease: "power2.out",
          overwrite: "auto",
        });
        gsap.to(dotEls.current[k], {
          opacity: active ? 1 : 0.35,
          scale: active ? 1 : 0.75,
          transformOrigin: "50% 50%",
          duration: D(0.5),
          overwrite: "auto",
        });
        gsap.to(labelEls.current[k], {
          autoAlpha: active ? 1 : 0,
          x: active ? 0 : SLICES[k].side === "L" ? -26 : 26,
          duration: D(0.7),
          delay: D(active ? 0.15 : 0),
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      // the centre logo pops as the last slice lands
      const popHub = (done) => {
        const delay = D(done ? 0.25 : 0);
        const svgOrigin = `${CX} ${CY}`;
        gsap.to(hubEl.current, {
          y: done ? -18 : 0,
          scale: done ? 1.08 : 1,
          svgOrigin,
          duration: D(done ? 0.9 : 0.4),
          delay,
          ease: done ? "back.out(1.7)" : "power3.out",
          overwrite: true,
        });
        gsap.to(logoEl.current, {
          opacity: done ? 1 : 0.35,
          scale: done ? 1 : 0.8,
          svgOrigin,
          duration: D(0.6),
          delay,
          ease: "back.out(2.5)",
          overwrite: true,
        });
        gsap.to(hubShadow.current, {
          opacity: done ? 1 : 0,
          duration: D(0.8),
          delay,
          overwrite: true,
        });
        gsap.killTweensOf(pulseEl.current);
        gsap.set(pulseEl.current, { opacity: 0 });
        if (done && !instant) {
          gsap.fromTo(
            pulseEl.current,
            { opacity: 0.9, scale: 1, svgOrigin },
            {
              opacity: 0,
              scale: 2.1,
              duration: 1.1,
              delay: 0.35,
              ease: "power2.out",
              immediateRender: false,
            },
          );
        }
      };

      const showCaption = (last) => {
        gsap.to(introEl.current, {
          autoAlpha: last < 0 ? 1 : 0,
          duration: D(0.35),
          overwrite: "auto",
        });
        capEls.current.forEach((el, i) =>
          gsap.to(el, {
            autoAlpha: i === last ? 1 : 0,
            y: i === last ? 0 : i < last ? -14 : 14,
            duration: D(0.45),
            overwrite: "auto",
          }),
        );
        pipEls.current.forEach((el, i) =>
          gsap.to(el, {
            backgroundColor: i <= last ? MAUVE : "rgba(74,56,53,.18)",
            scale: i === last ? 1.5 : 1,
            duration: D(0.3),
            overwrite: "auto",
          }),
        );
      };

      const render = () => {
        const phi = PHI0 + 360 * s.t;
        ringFill.current.style.strokeDashoffset = String(1 - s.t);
        ringFill.current.style.opacity = s.t > 0.004 ? "1" : "0";
        const [x, y] = ringPt(phi);
        const ang = deg(
          Math.atan2(
            RING.ry * Math.sin(rad(phi)),
            RING.rx * Math.cos(rad(phi)),
          ),
        );
        pointer.current.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${ang}) scale(${ptrScale})`,
        );

        let last = -1;
        MID.forEach((m, k) => {
          const now = phi >= m - LEAD;
          if (now) last = k;
          if (now !== on[k]) {
            on[k] = now;
            setActive(k, now);
          }
        });
        if (last !== shown) {
          shown = last;
          showCaption(last);
          const done = last === SLICES.length - 1;
          wrap.current.dataset.ready = String(done);
          popHub(done);
          hintEl.current.textContent = done
            ? "Select a slice to see the service and its projects"
            : "Keep scrolling";
        }
      };

      const reset = () => {
        const svgOrigin = `${CX} ${CY}`;
        on.fill(false);
        shown = -2;
        gsap.set(sliceEls.current, {
          opacity: DIM,
          yPercent: 0,
          force3D: true,
        });
        gsap.set(lineEls.current, { strokeDashoffset: 1 });
        gsap.set(hubEl.current, { y: 0, scale: 1, svgOrigin });
        gsap.set(logoEl.current, { opacity: 0.35, scale: 0.8, svgOrigin });
        gsap.set([pulseEl.current, hubShadow.current], { opacity: 0 });
        gsap.set(dotEls.current, {
          opacity: 0.35,
          scale: 0.75,
          transformOrigin: "50% 50%",
        });
        SLICES.forEach((sl, k) =>
          gsap.set(labelEls.current[k], {
            autoAlpha: 0,
            x: sl.side === "L" ? -26 : 26,
          }),
        );
        gsap.set(capEls.current, { autoAlpha: 0 });
      };

      // coming back from a project: scroll to the finished wheel
      const restore = () => {
        if (!back) return;
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            const bottom =
              wrap.current.getBoundingClientRect().bottom + window.scrollY;
            window.scrollTo({
              top: bottom - window.innerHeight,
              behavior: "instant",
            });
            try {
              sessionStorage.removeItem(RETURN_KEY);
            } catch {}
            // hand control back to the scroll position, so scrolling up rewinds
            back = false;
            ScrollTrigger.update();
          });
        });
      };

      // phones get a bigger pointer
      mm.add("(max-width: 767px)", () => {
        ptrScale = 1.2;
        return () => {
          ptrScale = 1;
        };
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        reset();
        const target = (p) =>
          back ? 1 : gsap.utils.clamp(0, 1, p / SCROLL_END);
        instant = back;
        s.t = target(0);
        render();
        instant = false;
        const move = gsap.quickTo(s, "t", {
          duration: 0.6,
          ease: "power3.out",
          onUpdate: render,
        });
        ScrollTrigger.create({
          trigger: wrap.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => move(target(self.progress)),
          onRefresh: (self) => {
            const v = target(self.progress);
            move(v, v);
            s.t = v;
            render();
          },
        });
        restore();
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        instant = true;
        reset();
        s.t = 1;
        render();
        restore();
      });

      return () => cancelAnimationFrame(frame);
    },
    { scope: wrap },
  );

  return (
    <section
      ref={wrap}
      data-ready="false"
      className={`${body.className} group relative h-[420svh] motion-reduce:h-auto`}
      style={{ background: BG, color: DARK }}
    >
      <div className="sticky top-0 flex h-dvh flex-col items-center overflow-hidden px-4 pt-20 max-md:justify-between max-md:pb-4 md:h-svh md:min-h-[36rem] md:pt-[4svh] motion-reduce:static motion-reduce:py-16">
        <h2
          className={`${display.className} text-center uppercase leading-none tracking-tight text-[length:clamp(1.7rem,5.4vw,4.6rem)]`}
        >
          {TITLE[0]} <span style={{ color: MAUVE }}>{TITLE[1]}</span>
        </h2>

        <div className="relative mt-3 aspect-[524/490] w-[min(calc(100%+1.5rem),calc((100svh-22.5rem)*1.07))] shrink-0 md:mt-[2svh] md:aspect-[1240/620] md:w-[min(100%,calc((100svh-10rem)*2))]">
          {/* one stage for every layer. On phones it is enlarged and shifted to crop the sides */}
          <div className="absolute left-[-67.557%] top-[-8.163%] h-[126.53%] w-[236.64%] md:left-0 md:top-0 md:h-full md:w-full">
            {/* slices: plain images, so moving them never repaints the artwork */}
            {PAINT_ORDER.map((k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={k}
                ref={(el) => {
                  sliceEls.current[k] = el;
                }}
                src={SLICES[k].block}
                alt=""
                draggable={false}
                className="pointer-events-none absolute max-w-none object-contain will-change-[transform,opacity]"
                style={SLICES[k].style}
              />
            ))}

            {/* centre hub */}
            <svg viewBox={FULL_VB} aria-hidden="true" className={LAYER}>
              <defs>
                <radialGradient id="cw-hub-shadow">
                  <stop offset=".55" stopColor={DARK} stopOpacity=".3" />
                  <stop offset="1" stopColor={DARK} stopOpacity="0" />
                </radialGradient>
              </defs>
              <g transform={`translate(0 ${-LIFT})`}>
                <ellipse
                  ref={hubShadow}
                  cx={CX}
                  cy={CY + 18}
                  rx={HUB + 16}
                  ry={HUB * K + 10}
                  fill="url(#cw-hub-shadow)"
                  style={{ opacity: 0 }}
                />
                <ellipse
                  ref={pulseEl}
                  cx={CX}
                  cy={CY}
                  rx={HUB}
                  ry={HUB * K}
                  fill="none"
                  stroke="#d49a99"
                  strokeWidth="3"
                  style={{ opacity: 0 }}
                />
                <g ref={hubEl}>
                  <path
                    d={`M${CX - HUB} ${CY}v12a${HUB} ${HUB * K} 0 0 0 ${HUB * 2} 0v-12z`}
                    fill="#d9c6c2"
                  />
                  <ellipse
                    cx={CX}
                    cy={CY}
                    rx={HUB}
                    ry={HUB * K}
                    fill="#efe0dc"
                  />
                  <ellipse
                    cx={CX}
                    cy={CY}
                    rx={HUB - 8}
                    ry={(HUB - 8) * K}
                    fill="#fffaf6"
                  />
                  <image
                    ref={logoEl}
                    href={LOGO_SRC}
                    x={CX - 41}
                    y={CY - 35}
                    width="82"
                    height="58"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              </g>
            </svg>

            {/* leader lines */}
            <svg
              viewBox={FULL_VB}
              aria-hidden="true"
              className={`${LAYER} hidden md:block`}
            >
              {SLICES.map((sl, k) => (
                <g key={k}>
                  <path
                    ref={(el) => {
                      lineEls.current[k] = el;
                    }}
                    d={sl.line}
                    pathLength="1"
                    fill="none"
                    stroke={DARK}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                    strokeDasharray="1 1"
                    strokeDashoffset="1"
                  />
                  <g
                    ref={(el) => {
                      dotEls.current[k] = el;
                    }}
                  >
                    <circle cx={sl.dot[0]} cy={sl.dot[1]} r="15" fill="#fff" />
                    <circle
                      cx={sl.dot[0]}
                      cy={sl.dot[1]}
                      r="10"
                      fill="#b793ad"
                    />
                  </g>
                </g>
              ))}
            </svg>

            {/* ring track: never changes, hidden on phones */}
            <svg
              viewBox={FULL_VB}
              aria-hidden="true"
              className={`${LAYER} hidden md:block`}
            >
              <path
                d={RING_PATH}
                fill="none"
                stroke="#dccdd8"
                strokeWidth="6"
                strokeLinecap="round"
                className="md:[stroke-dasharray:0.1_9] md:[stroke-width:2.5] md:[stroke:#b89ba6]"
              />
            </svg>

            {/* ring progress and pointer: the only layer redrawn on every frame, hidden on phones */}
            <svg
              viewBox={FULL_VB}
              aria-hidden="true"
              className={`${LAYER} hidden will-change-transform md:block`}
            >
              <defs>
                <linearGradient
                  id="cw-ring"
                  gradientUnits="userSpaceOnUse"
                  x1="220"
                  y1="0"
                  x2="880"
                  y2="600"
                >
                  <stop offset="0" stopColor="#d9a7a0" />
                  <stop offset=".5" stopColor={MAUVE} />
                  <stop offset="1" stopColor="#a98cab" />
                </linearGradient>
              </defs>
              <path
                ref={ringFill}
                d={RING_PATH}
                pathLength="1"
                fill="none"
                stroke="#d49a99"
                strokeWidth="6"
                className="md:[stroke-width:2.5] md:[stroke:url(#cw-ring)]"
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset="1"
                style={{ opacity: 0 }}
              />
              <g ref={pointer}>
                <polygon
                  className="md:hidden"
                  points="17,0 -11,-12 -11,12"
                  fill={MAUVE}
                  stroke="#fff"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <g className="hidden md:inline">
                  <circle r="19" fill={MAUVE} opacity=".14" />
                  <circle
                    r="12"
                    fill="#fffaf6"
                    stroke={MAUVE}
                    strokeWidth="1.5"
                  />
                  <path
                    d="M-3 -5L4 0L-3 5"
                    fill="none"
                    stroke={DARK}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </svg>

            {/* click and hover areas */}
            <svg viewBox={FULL_VB} aria-hidden="true" className={LAYER}>
              {SLICES.map((sl, k) => (
                <path
                  key={k}
                  d={sl.hit}
                  fill="transparent"
                  onClick={() => open(k)}
                  onPointerEnter={() => hover(k, true)}
                  onPointerLeave={() => hover(k, false)}
                  className="pointer-events-auto group-data-[ready=true]:cursor-pointer"
                />
              ))}
            </svg>
          </div>

          {SLICES.map((sl, k) => (
            <div
              key={k}
              ref={(el) => {
                labelEls.current[k] = el;
              }}
              className="invisible absolute hidden w-[17.6%] -translate-y-1/2 md:block"
              style={{
                top: pct(sl.dot[1], VB.h),
                left: sl.side === "L" ? "0%" : "82.4%",
              }}
            >
              <Link
                href={HREF(sl)}
                onClick={remember}
                onMouseEnter={() => hover(k, true)}
                onMouseLeave={() => hover(k, false)}
                onFocus={() => hover(k, true)}
                onBlur={() => hover(k, false)}
                className="block rounded-md underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2"
              >
                <span className="block text-[length:clamp(0.78rem,1.6vw,1.5rem)] font-bold uppercase leading-tight">
                  {sl.title}
                </span>
                <span
                  className="mt-0.5 block text-[length:clamp(0.68rem,1.25vw,1.15rem)] leading-snug"
                  style={{ color: MUTED }}
                >
                  {sl.text}
                </span>
              </Link>
            </div>
          ))}
        </div>

        {/* phones: one card for the current step */}
        <div className="relative mt-2 h-40 w-full max-w-sm shrink-0 rounded-3xl border border-white/80 bg-white/60 text-center shadow-[0_14px_34px_-18px_rgba(74,56,53,.45)] md:hidden">
          <div ref={introEl} className="absolute inset-x-6 top-8">
            <p
              className={`${display.className} text-xl uppercase leading-tight`}
            >
              Six layers, one cake
            </p>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>
              Scroll to reveal each step.
            </p>
          </div>
          {SLICES.map((sl, k) => (
            <div
              key={k}
              ref={(el) => {
                capEls.current[k] = el;
              }}
              className="invisible absolute inset-x-4 top-4"
            >
              <p
                className="text-[0.7rem] font-bold tracking-[0.25em]"
                style={{ color: MAUVE }}
              >
                0{k + 1} / 0{SLICES.length}
              </p>
              <p
                className={`${display.className} mt-1 text-[1.4rem] uppercase leading-none`}
              >
                {sl.title}
              </p>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>
                {sl.text}
              </p>
              <Link
                href={HREF(sl)}
                onClick={remember}
                className="mt-2.5 inline-block rounded-full px-5 py-2 text-sm font-bold text-white"
                style={{ background: DARK }}
              >
                View service
              </Link>
            </div>
          ))}
          <div
            className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2.5"
            aria-hidden="true"
          >
            {SLICES.map((_, k) => (
              <span
                key={k}
                ref={(el) => {
                  pipEls.current[k] = el;
                }}
                className="block size-1.5 rounded-full"
                style={{ background: "rgba(74,56,53,.18)" }}
              />
            ))}
          </div>
        </div>

        <p
          ref={hintEl}
          className="mt-2 text-center text-sm font-medium"
          style={{ color: MUTED }}
          aria-live="polite"
        >
          Keep scrolling
        </p>
      </div>
    </section>
  );
}