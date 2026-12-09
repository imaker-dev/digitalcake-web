"use client";

import { useRef } from "react";
import { Archivo_Black, Outfit } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const display = Archivo_Black({ subsets: ["latin"], weight: "400" });
const body = Outfit({ subsets: ["latin"], weight: ["400", "500", "700"] });

/* ------------------------------------------------------------------ content */
const TITLE = ["Digital Cake", "Framework"];
const LOGO = { src: null, text: "LOGO" }; // set src: "/logo.png" to use an image in the centre

// Clockwise from the top-left. Add `image: "/wheel/design.jpg"` to fill a slice with a picture.
const STEPS = [
  { title: "Design It.", text: "Build the foundation.", color: "#e2a3a1", image: null },
  { title: "Create It.", text: "Tell the story.", color: "#f0cab6", image: null },
  { title: "Innovate It.", text: "Stay ahead.", color: "#c9b4d6", image: null },
  { title: "Market It.", text: "Reach the audience.", color: "#d9a4bd", image: null },
  { title: "Manage It.", text: "Keep it running.", color: "#b9a9d0", image: null },
  { title: "Deliver It.", text: "Bring it to life.", color: "#efbca9", image: null },
];

const BG = "#f1e8e4";
const DARK = "#4a3835";
const MAUVE = "#a5766a";
const RING_BASE = "#d3c1cf";
const RING_FILL = "#d49a99";

/* ------------------------------------------------------------- motion tuning */
const SCROLL_END = 0.9; // the turn completes at 90% of the scroll, then holds
const LEAD = 8; // degrees: a slice wakes up this early before the pointer reaches its middle
const LIFT = 20; // px a slice rises when active
const VEIL = 0.6; // how washed-out a slice is before the pointer reaches it (0 = full colour)

/* ----------------------------------------------------------------- geometry
   Everything is drawn in a flat SVG, squashed vertically by K to give the three-quarter view.
   Angles are in degrees, clockwise from the top of the wheel. */
const VB = { w: 1100, h: 620 };
const MOBILE_VB = "240 100 620 430";
const CX = 550;
const CY = 300;
const K = 0.62; // tilt: 1 = looking straight down, smaller = lower camera
const R = 232; // wheel radius
const R0 = 74; // hole radius
const T = 26; // thickness
const GAP = 1.6; // degrees between slices
const RING = { rx: 300, cy: 318 };
RING.ry = RING.rx * K;
const PHI0 = -75; // where the pointer starts

const rad = (d) => (d * Math.PI) / 180;
const P = (phi, r, dy = 0) => [CX + r * Math.sin(rad(phi)), CY - r * K * Math.cos(rad(phi)) + dy];
const ringPt = (phi) => [CX + RING.rx * Math.sin(rad(phi)), RING.cy - RING.ry * Math.cos(rad(phi))];
const span = (a, b, step = 2) => {
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
const path = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const m = (v) => Math.round(v * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};

const MID = STEPS.map((_, k) => -30 + 60 * k);

// Where each label sits (in the 1100 x 620 stage) and which side it is on.
const SPOTS = [
  { side: "L", y: 92 }, // Design
  { side: "R", y: 92 }, // Create
  { side: "R", y: 300 }, // Innovate
  { side: "R", y: 508 }, // Market
  { side: "L", y: 508 }, // Manage
  { side: "L", y: 300 }, // Deliver
];
const DOT_X = { L: 232, R: 868 };

const SLICES = STEPS.map((step, k) => {
  const a0 = -60 + 60 * k + GAP / 2;
  const a1 = a0 + 60 - GAP;
  const outer = span(a0, a1).map((a) => P(a, R));
  const inner = span(a1, a0).map((a) => P(a, R0));
  const face = [...outer, ...inner];
  const front = span(a0, a1).filter((a) => Math.cos(rad(a)) < 0);
  const cuts = [];
  if (Math.sin(rad(a0)) < 0) cuts.push(path([P(a0, R0), P(a0, R), P(a0, R, T), P(a0, R0, T)]));
  if (Math.sin(rad(a1)) > 0) cuts.push(path([P(a1, R0), P(a1, R), P(a1, R, T), P(a1, R0, T)]));
  const xs = face.map((p) => p[0]);
  const ys = face.map((p) => p[1]);

  const spot = SPOTS[k];
  const dot = [DOT_X[spot.side], spot.y];
  const target = P(MID[k], R * 0.74);
  const elbow = dot[0] + (spot.side === "L" ? 60 : -60);
  return {
    ...step,
    face: path(face),
    shadow: path(face.map(([x, y]) => [x, y + T + 14])),
    wall: front.length > 1 ? path([...front.map((a) => P(a, R)), ...front.map((a) => P(a, R, T)).reverse()]) : "",
    cuts,
    box: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) },
    side: spot.side,
    dot,
    target,
    line: `M${dot[0]} ${dot[1]}H${elbow}L${target[0].toFixed(1)} ${target[1].toFixed(1)}`,
    wallColor: shade(step.color, 0.8),
    cutColor: shade(step.color, 0.68),
  };
});
// paint back-to-front so lifted slices overlap the ones behind them correctly
const PAINT_ORDER = [...SLICES.keys()].sort((a, b) => Math.cos(rad(MID[b])) - Math.cos(rad(MID[a])));

const RING_PATH = (() => {
  const [x0, y0] = ringPt(PHI0);
  const [x1, y1] = ringPt(PHI0 + 180);
  const a = `${RING.rx} ${RING.ry.toFixed(2)} 0 1 1`;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${a} ${x1.toFixed(1)} ${y1.toFixed(1)}A${a} ${x0.toFixed(1)} ${y0.toFixed(1)}`;
})();

/* ---------------------------------------------------------------- component */
export default function CakeWheelSection() {
  const wrap = useRef(null);
  const svg = useRef(null);
  const ringFill = useRef(null);
  const pointer = useRef(null);
  const sliceEls = useRef([]);
  const shadowEls = useRef([]);
  const veilEls = useRef([]);
  const lineEls = useRef([]);
  const dotEls = useRef([]);
  const labelEls = useRef([]);
  const capEls = useRef([]);
  const hintEl = useRef(null);
  const pipEls = useRef([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const s = { t: 0 };
      const on = SLICES.map(() => false);
      let shown = -2;
      let instant = false;
      let ptrScale = 1;
      const D = (v) => (instant ? 0 : v);

      const setActive = (k, active) => {
        const left = SLICES[k].side === "L";
        gsap.to(sliceEls.current[k], { y: active ? -LIFT : 0, duration: D(active ? 0.85 : 0.5), ease: active ? "back.out(1.8)" : "power3.out", overwrite: "auto" });
        gsap.to(shadowEls.current[k], { opacity: active ? 1 : 0, duration: D(0.6), overwrite: "auto" });
        gsap.to(veilEls.current[k], { opacity: active ? 0 : VEIL, duration: D(0.6), overwrite: "auto" });
        gsap.to(lineEls.current[k], { strokeDashoffset: active ? 0 : 1, duration: D(active ? 0.9 : 0.35), ease: "power2.out", overwrite: "auto" });
        gsap.to(dotEls.current[k], { opacity: active ? 1 : 0.35, scale: active ? 1 : 0.75, transformOrigin: "50% 50%", duration: D(0.5), ease: "back.out(2)", overwrite: "auto" });
        gsap.to(labelEls.current[k], { opacity: active ? 1 : 0, x: active ? 0 : left ? -26 : 26, duration: D(0.7), delay: D(active ? 0.15 : 0), ease: "power3.out", overwrite: "auto" });
      };

      const showCaption = (last) => {
        capEls.current.forEach((el, i) => gsap.to(el, { opacity: i === last ? 1 : 0, y: i === last ? 0 : i < last ? -14 : 14, duration: D(0.45), overwrite: "auto" }));
        gsap.to(hintEl.current, { opacity: last === -1 ? 1 : 0, duration: D(0.3), overwrite: "auto" });
        pipEls.current.forEach((el, i) => gsap.to(el, { backgroundColor: i <= last ? MAUVE : "rgba(74,56,53,.18)", scale: i === last ? 1.5 : 1, duration: D(0.3), overwrite: "auto" }));
      };

      const render = () => {
        const phi = PHI0 + 360 * s.t;
        ringFill.current.style.strokeDashoffset = String(1 - s.t);
        ringFill.current.style.opacity = s.t > 0.004 ? "1" : "0";
        const [x, y] = ringPt(phi);
        const ang = (Math.atan2(RING.ry * Math.sin(rad(phi)), RING.rx * Math.cos(rad(phi))) * 180) / Math.PI;
        pointer.current.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${ptrScale})`);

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
        }
      };

      const reset = () => {
        gsap.set(lineEls.current, { strokeDashoffset: 1 });
        gsap.set(shadowEls.current, { opacity: 0 });
        gsap.set(veilEls.current, { opacity: VEIL });
        gsap.set(dotEls.current, { opacity: 0.35, scale: 0.75, transformOrigin: "50% 50%" });
        SLICES.forEach((sl, k) => gsap.set(labelEls.current[k], { opacity: 0, x: sl.side === "L" ? -26 : 26 }));
        gsap.set(capEls.current, { opacity: 0 });
        gsap.set(hintEl.current, { opacity: 1 });
      };

      // the wheel is cropped tighter on phones, where the labels move below it
      mm.add("(max-width: 767px)", () => {
        svg.current.setAttribute("viewBox", MOBILE_VB);
        ptrScale = 1.7;
        render();
        return () => {
          svg.current.setAttribute("viewBox", `0 0 ${VB.w} ${VB.h}`);
          ptrScale = 1;
        };
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        instant = false;
        reset();
        render();
        const target = (p) => gsap.utils.clamp(0, 1, p / SCROLL_END);
        ScrollTrigger.create({
          trigger: wrap.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => gsap.to(s, { t: target(self.progress), duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: render }),
          onRefresh: (self) => {
            gsap.killTweensOf(s);
            s.t = target(self.progress);
            render();
          },
        });
      });

      // reduced motion: everything shown, nothing animated
      mm.add("(prefers-reduced-motion: reduce)", () => {
        instant = true;
        reset();
        s.t = 1;
        render();
      });
    },
    { scope: wrap }
  );

  return (
    <section ref={wrap} className={`${body.className} relative h-[420svh] motion-reduce:h-auto`} style={{ background: BG, color: DARK }}>
      <div className="sticky top-0 flex h-svh min-h-[36rem] flex-col items-center overflow-hidden px-4 pt-[5svh] motion-reduce:static motion-reduce:py-16">
        <h2 className={`${display.className} text-center uppercase leading-none tracking-tight text-[length:clamp(1.7rem,5.4vw,4.6rem)]`}>
          {TITLE[0]} <span style={{ color: MAUVE }}>{TITLE[1]}</span>
        </h2>

        {/* stage: same proportions as the 1100 x 620 drawing on desktop, cropped on phones */}
        <div className="relative mt-[3svh] aspect-[620/430] w-[min(100%,calc((100svh-17rem)*1.44))] md:aspect-[1100/620] md:w-[min(100%,calc((100svh-9rem)*1.774))]">
          <svg
            ref={svg}
            viewBox={`0 0 ${VB.w} ${VB.h}`}
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={`${TITLE.join(" ")}: ${STEPS.map((x) => x.title).join(" ")}`}
          >
            <defs>
              <filter id="cw-soft" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <linearGradient id="cw-sheen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".38" />
                <stop offset=".55" stopColor="#fff" stopOpacity=".04" />
                <stop offset="1" stopColor="#000" stopOpacity=".08" />
              </linearGradient>
              {SLICES.map((sl, k) => (
                <clipPath id={`cw-clip-${k}`} key={k}>
                  <path d={sl.face} />
                </clipPath>
              ))}
            </defs>

            {/* ground shadow */}
            <ellipse cx={CX} cy={CY + T + 16} rx={R + 18} ry={R * K + 8} fill="#4a3835" opacity=".2" filter="url(#cw-soft)" />

            {/* progress ring: grey track, coloured fill behind the pointer */}
            <path d={RING_PATH} fill="none" stroke={RING_BASE} strokeWidth="9" strokeLinecap="round" />
            <path
              ref={ringFill}
              d={RING_PATH}
              pathLength="1"
              fill="none"
              stroke={RING_FILL}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="1 1"
              strokeDashoffset="1"
              style={{ opacity: 0 }}
            />

            {/* lift shadows (stay on the ground while the slice rises) */}
            <g filter="url(#cw-soft)">
              {SLICES.map((sl, k) => (
                <path key={k} ref={(el) => (shadowEls.current[k] = el)} d={sl.shadow} fill="#4a3835" fillOpacity=".3" style={{ opacity: 0 }} />
              ))}
            </g>

            {/* the six slices */}
            {PAINT_ORDER.map((k) => {
              const sl = SLICES[k];
              return (
                <g key={k} ref={(el) => (sliceEls.current[k] = el)}>
                  {sl.cuts.map((c, i) => (
                    <path key={i} d={c} fill={sl.cutColor} />
                  ))}
                  {sl.wall && <path d={sl.wall} fill={sl.wallColor} />}
                  <path d={sl.face} fill={sl.color} />
                  {sl.image && (
                    <image
                      href={sl.image}
                      x={sl.box.x}
                      y={sl.box.y}
                      width={sl.box.w}
                      height={sl.box.h}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#cw-clip-${k})`}
                    />
                  )}
                  <path d={sl.face} fill="url(#cw-sheen)" />
                  <path ref={(el) => (veilEls.current[k] = el)} d={sl.face} fill={BG} style={{ opacity: VEIL }} />
                  <path d={sl.face} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.6" strokeLinejoin="round" />
                </g>
              );
            })}

            {/* centre disc */}
            <path d={`M${CX - 70} ${CY}v12a70 ${(70 * K).toFixed(1)} 0 0 0 140 0v-12z`} fill="#bda8ad" />
            <ellipse cx={CX} cy={CY} rx="70" ry={(70 * K).toFixed(1)} fill="#e9d8d6" />
            <ellipse cx={CX} cy={CY} rx="58" ry={(58 * K).toFixed(1)} fill="#fffaf6" />
            {LOGO.src ? (
              <image href={LOGO.src} x={CX - 44} y={CY - 27} width="88" height="54" preserveAspectRatio="xMidYMid meet" />
            ) : (
              <text x={CX} y={CY + 6} textAnchor="middle" fontSize="19" fontWeight="700" fill={DARK} letterSpacing="1">
                {LOGO.text}
              </text>
            )}

            {/* leader lines + dots (desktop only: on phones the caption below takes over) */}
            <g className="hidden md:inline">
              {SLICES.map((sl, k) => (
                <g key={k}>
                  <path
                    ref={(el) => (lineEls.current[k] = el)}
                    d={sl.line}
                    pathLength="1"
                    fill="none"
                    stroke={MAUVE}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="1 1"
                    strokeDashoffset="1"
                  />
                  <circle cx={sl.target[0]} cy={sl.target[1]} r="4.5" fill={MAUVE} />
                  <g ref={(el) => (dotEls.current[k] = el)}>
                    <circle cx={sl.dot[0]} cy={sl.dot[1]} r="17" fill="#c9a8c7" fillOpacity=".35" />
                    <circle cx={sl.dot[0]} cy={sl.dot[1]} r="9.5" fill="#b793b7" />
                  </g>
                </g>
              ))}
            </g>

            {/* pointer */}
            <g ref={pointer}>
              <polygon points="17,0 -11,-12 -11,12" fill={DARK} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
            </g>
          </svg>

          {/* labels (desktop) */}
          {SLICES.map((sl, k) => (
            <div
              key={k}
              ref={(el) => (labelEls.current[k] = el)}
              className="pointer-events-none absolute hidden w-[19%] -translate-y-1/2 md:block"
              style={{ top: `${(sl.dot[1] / VB.h) * 100}%`, left: sl.side === "L" ? "1%" : "80.6%" }}
            >
              <p className="text-[length:clamp(0.78rem,1.6vw,1.5rem)] font-bold uppercase leading-tight tracking-tight">{sl.title}</p>
              <p className="mt-0.5 text-[length:clamp(0.68rem,1.25vw,1.15rem)] leading-snug" style={{ color: "#6d5652" }}>
                {sl.text}
              </p>
            </div>
          ))}
        </div>

        {/* phones: one caption for the step the pointer is on */}
        <div className="relative mt-3 h-24 w-full max-w-sm text-center md:hidden">
          <p ref={hintEl} className="absolute inset-x-0 top-2 text-sm font-medium tracking-wide" style={{ color: "#6d5652" }}>
            Keep scrolling
          </p>
          {SLICES.map((sl, k) => (
            <div key={k} ref={(el) => (capEls.current[k] = el)} className="absolute inset-x-0 top-0">
              <p className="text-xs font-bold tracking-[0.2em]" style={{ color: MAUVE }}>
                0{k + 1} / 0{SLICES.length}
              </p>
              <p className={`${display.className} mt-1 text-[1.6rem] uppercase leading-none`}>{sl.title}</p>
              <p className="mt-1.5 text-base" style={{ color: "#6d5652" }}>
                {sl.text}
              </p>
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2.5" aria-hidden="true">
            {SLICES.map((_, k) => (
              <span key={k} ref={(el) => (pipEls.current[k] = el)} className="block size-2 rounded-full" style={{ background: "rgba(74,56,53,.18)" }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}