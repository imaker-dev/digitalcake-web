// 'use client';

// import { useRef } from 'react';
// import gsap from 'gsap';
// import { useGSAP } from '@gsap/react';
// import { ScrollTrigger } from 'gsap/ScrollTrigger';

// gsap.registerPlugin(useGSAP, ScrollTrigger);

// /* ---------- data (single source of truth) ---------- */
// // image: optional path (e.g. '/cases/nike.jpg'). Without it the gradient is shown.
// const CASES = [
//   {
//     id: 'nike',
//     title: 'Build projects in our simulated world.',
//     company: 'Nike',
//     role: 'AI ENGINEER',
//     headline: 'Build a help search that understands what people mean',
//     image: null,
//     gradient: 'from-orange-400 via-rose-400 to-amber-300',
//   },
//   {
//     id: 'spotify',
//     title: 'Work with real tools and real teammates.',
//     company: 'Spotify',
//     role: 'FRONTEND ENGINEER',
//     headline: 'Design a playlist builder that feels instant',
//     image: null,
//     gradient: 'from-emerald-400 via-teal-400 to-cyan-300',
//   },
//   {
//     id: 'stripe',
//     title: 'Get feedback that makes you better.',
//     company: 'Stripe',
//     role: 'FULL-STACK ENGINEER',
//     headline: 'Create a checkout flow that converts',
//     image: null,
//     gradient: 'from-indigo-400 via-violet-400 to-fuchsia-300',
//   },
//   {
//     id: 'notion',
//     title: 'Graduate with proof of work.',
//     company: 'Notion',
//     role: 'PRODUCT ENGINEER',
//     headline: 'Ship a workspace search people love',
//     image: null,
//     gradient: 'from-slate-400 via-zinc-400 to-stone-300',
//   },
// ];

// const INK = '#0f172a';
// const TRACK = '#e2e8f0';
// const NODE_BORDER = '#cbd5e1';
// const BG = '#f8f9fb';

// const sideOf = (i) => (i % 2 === 1 ? -1 : 1);

// /* 3D tilt on mouse hover */
// const tilt = (e, reset = false) => {
//   if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
//   const el = e.currentTarget;
//   const r = el.getBoundingClientRect();
//   gsap.to(el, {
//     rotationY: reset ? 0 : ((e.clientX - r.left) / r.width - 0.5) * 10,
//     rotationX: reset ? 0 : (0.5 - (e.clientY - r.top) / r.height) * 10,
//     transformPerspective: 900,
//     duration: 0.4,
//     overwrite: 'auto',
//   });
// };

// /* ---------- card ---------- */
// function CaseCard({ item }) {
//   return (
//     <article
//       data-card
//       onPointerMove={tilt}
//       onPointerLeave={(e) => tilt(e, true)}
//       className="group rounded-[2rem] bg-white p-3 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/5"
//     >
//       <div
//         className={`relative aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br ${item.gradient}`}
//       >
//         {item.image && (
//           // eslint-disable-next-line @next/next/no-img-element
//           <img
//             src={item.image}
//             alt={item.company}
//             loading="lazy"
//             draggable={false}
//             className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
//           />
//         )}
//         <span className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur">
//           {item.company}
//         </span>
//       </div>

//       <div className="px-4 pb-4 pt-5 md:px-5">
//         <p className="text-xs font-semibold tracking-[0.2em] text-slate-400">{item.role}</p>
//         <h4 className="mt-2 text-xl font-medium leading-snug tracking-tight text-slate-900 md:text-2xl">
//           {item.headline}
//         </h4>
//       </div>
//     </article>
//   );
// }

// /* ---------- one step: text + card, sides alternate ---------- */
// function Step({ item, index }) {
//   const flip = index % 2 === 1; // odd → card on the LEFT, text on the right

//   return (
//     <div
//       data-step
//       className="relative grid items-start gap-6 py-12 pl-10 md:grid-cols-2 md:items-center md:gap-x-24 md:py-20 md:pl-0"
//     >
//       {/* text cell (also the anchor the line's dot aligns to) */}
//       <div data-cell className={flip ? 'md:order-2 md:text-left' : 'md:order-1 md:text-right'}>
//         <div data-text>
//           <span className="block text-7xl font-black leading-none text-transparent [-webkit-text-stroke:1.5px_#94a3b8] md:text-8xl">
//             {String(index + 1).padStart(2, '0')}
//           </span>
//           <h3 className="mt-2 text-3xl font-medium leading-[1.1] tracking-tight text-slate-900 md:text-4xl lg:text-[2.6rem]">
//             {item.title}
//           </h3>
//         </div>
//       </div>

//       {/* card cell */}
//       <div className={flip ? 'md:order-1' : 'md:order-2'}>
//         <CaseCard item={item} />
//       </div>
//     </div>
//   );
// }

// /* ---------- section ---------- */
// export default function CaseStudy() {
//   const root = useRef(null);

//   useGSAP(
//     () => {
//       const mm = gsap.matchMedia();

//       mm.add(
//         {
//           motion: '(prefers-reduced-motion: no-preference)',
//           reduce: '(prefers-reduced-motion: reduce)',
//         },
//         (ctx) => {
//           const { reduce } = ctx.conditions;

//           const container = root.current.querySelector('[data-container]');
//           const trackPath = root.current.querySelector('[data-track-path]');
//           const progressPath = root.current.querySelector('[data-progress-path]');
//           const comet = root.current.querySelector('[data-comet]');
//           const dots = gsap.utils.toArray('[data-dot]', container);
//           const steps = gsap.utils.toArray('[data-step]', container).map((el, i) => ({
//             el,
//             cell: el.querySelector('[data-cell]'),
//             text: el.querySelector('[data-text]'),
//             card: el.querySelector('[data-card]'),
//             dot: dots[i],
//             len: 0,
//           }));

//           const active = steps.map(() => false);
//           let tween = null;
//           let total = 0;
//           let first = true;

//           /* -- show / hide one step (dot + text + card) -- */
//           const setActive = (i, on, instant = false) => {
//             const s = steps[i];
//             const side = sideOf(i);
//             const dur = instant ? 0 : 1;
//             gsap.to(s.dot, {
//               scale: on ? 1.35 : 1,
//               backgroundColor: on ? INK : BG,
//               borderColor: on ? INK : NODE_BORDER,
//               duration: 0.35 * dur,
//               overwrite: 'auto',
//             });
//             gsap.to(s.text, {
//               opacity: on ? 1 : 0,
//               y: on ? 0 : 36,
//               duration: 0.7 * dur,
//               ease: 'power3.out',
//               overwrite: 'auto',
//             });
//             gsap.to(s.card, {
//               opacity: on ? 1 : 0,
//               x: on ? 0 : side * 90,
//               y: on ? 0 : 48,
//               rotation: on ? 0 : side * 6,
//               scale: on ? 1 : 0.96,
//               duration: 0.8 * dur,
//               ease: 'power3.out',
//               overwrite: 'auto',
//             });
//           };

//           /* -- measure DOM → build the curved path + place the dots -- */
//           const layout = () => {
//             const desktop = window.matchMedia('(min-width: 768px)').matches;
//             const width = container.clientWidth;
//             const spineX = desktop ? width / 2 : 12;
//             const sway = desktop ? 28 : 0; // how far the line swings left/right

//             const pts = steps.map((s, i) => {
//               // offsetTop-based, so GSAP transforms on children never skew it
//               const y = desktop
//                 ? s.el.offsetTop + s.cell.offsetTop + s.cell.offsetHeight / 2
//                 : s.el.offsetTop + s.cell.offsetTop + 14;
//               return { x: spineX + (i % 2 === 0 ? -sway : sway), y };
//             });

//             let d = `M ${spineX} 0`;
//             let px = spineX;
//             let py = 0;
//             pts.forEach((p) => {
//               const m = (py + p.y) / 2;
//               d += ` C ${px} ${m}, ${p.x} ${m}, ${p.x} ${p.y}`;
//               px = p.x;
//               py = p.y;
//             });

//             trackPath.setAttribute('d', d);
//             progressPath.setAttribute('d', d);
//             total = progressPath.getTotalLength();

//             // y is monotonic along the path → binary search the length of each dot
//             const lenAtY = (y) => {
//               let lo = 0;
//               let hi = total;
//               for (let k = 0; k < 24; k++) {
//                 const mid = (lo + hi) / 2;
//                 if (progressPath.getPointAtLength(mid).y < y) lo = mid;
//                 else hi = mid;
//               }
//               return hi;
//             };

//             steps.forEach((s, i) => {
//               s.len = lenAtY(pts[i].y);
//               gsap.set(s.dot, { x: pts[i].x, y: pts[i].y, xPercent: -50, yPercent: -50 });
//             });
//           };

//           const update = () => {
//             const drawn = (tween ? tween.progress() : 1) * total;

//             // comet rides the tip of the line
//             const tip = progressPath.getPointAtLength(drawn);
//             gsap.set(comet, {
//               attr: { cx: tip.x, cy: tip.y },
//               opacity: drawn > 1 && drawn < total - 1 ? 1 : 0,
//             });

//             steps.forEach((s, i) => {
//               const on = drawn >= s.len - 40;
//               if (on !== active[i]) {
//                 active[i] = on;
//                 setActive(i, on);
//               }
//             });
//           };

//           const build = () => {
//             if (tween) {
//               tween.scrollTrigger?.kill();
//               tween.kill();
//               tween = null;
//             }

//             layout();

//             if (reduce) {
//               // static, fully drawn
//               gsap.set(progressPath, { strokeDasharray: total, strokeDashoffset: 0 });
//               gsap.set(comet, { opacity: 0 });
//               steps.forEach((_, i) => {
//                 active[i] = true;
//                 setActive(i, true, true);
//               });
//               return;
//             }

//             if (first) {
//               first = false;
//               steps.forEach((s, i) => {
//                 const side = sideOf(i);
//                 gsap.set(s.text, { opacity: 0, y: 36 });
//                 gsap.set(s.card, { opacity: 0, x: side * 90, y: 48, rotation: side * 6, scale: 0.96 });
//               });
//             }

//             gsap.set(progressPath, { strokeDasharray: total, strokeDashoffset: total });
//             tween = gsap.to(progressPath, {
//               strokeDashoffset: 0,
//               ease: 'none',
//               onUpdate: update,
//               scrollTrigger: {
//                 trigger: container,
//                 start: 'top 60%',
//                 end: 'bottom 70%',
//                 scrub: 0.6,
//                 invalidateOnRefresh: true,
//               },
//             });
//             update();
//           };

//           build();

//           // rebuild when layout changes (resize, images loading, fonts)
//           let raf = 0;
//           let lastW = container.clientWidth;
//           let lastH = container.clientHeight;
//           const ro = new ResizeObserver(() => {
//             const w = container.clientWidth;
//             const h = container.clientHeight;
//             if (w === lastW && h === lastH) return;
//             lastW = w;
//             lastH = h;
//             cancelAnimationFrame(raf);
//             raf = requestAnimationFrame(build);
//           });
//           ro.observe(container);

//           return () => {
//             cancelAnimationFrame(raf);
//             ro.disconnect();
//             if (tween) {
//               tween.scrollTrigger?.kill();
//               tween.kill();
//             }
//           };
//         }
//       );

//       return () => mm.revert();
//     },
//     { scope: root }
//   );

//   return (
//     <section ref={root} className="relative overflow-x-clip bg-[#f8f9fb] px-6 py-24 text-slate-900 md:py-32">
//       <div className="mx-auto max-w-3xl text-center">
//         <h2 className="text-4xl font-medium tracking-tight md:text-6xl">Learn the job by doing it.</h2>
//       </div>

//       <div data-container className="relative mx-auto mt-16 max-w-7xl md:mt-20">
//         {/* line */}
//         <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
//           <path data-track-path fill="none" stroke={TRACK} strokeWidth="1.5" strokeLinecap="round" />
//           <path data-progress-path fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
//           <circle
//             data-comet
//             r="6"
//             className="fill-indigo-500 opacity-0 drop-shadow-[0_0_10px_rgba(99,102,241,0.9)]"
//           />
//         </svg>

//         {/* dots (positioned by JS) */}
//         {CASES.map((c) => (
//           <span
//             key={c.id}
//             data-dot
//             aria-hidden="true"
//             className="absolute left-0 top-0 z-10 h-4 w-4 rounded-full border-2 border-slate-300 bg-[#f8f9fb]"
//           />
//         ))}

//         {CASES.map((c, i) => (
//           <Step key={c.id} item={c} index={i} />
//         ))}
//       </div>
//     </section>
//   );
// }

"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* 3D tilt on mouse hover */
const tilt = (e, reset = false) => {
  if (
    e.pointerType !== "mouse" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  gsap.to(el, {
    rotationY: reset ? 0 : ((e.clientX - r.left) / r.width - 0.5) * 6,
    rotationX: reset ? 0 : (0.5 - (e.clientY - r.top) / r.height) * 6,
    transformPerspective: 900,
    duration: 0.4,
    overwrite: "auto",
  });
};

/* ---------- card ---------- */
function CaseCard({ item }) {
  return (
    <article
      data-card
      onPointerMove={tilt}
      onPointerLeave={(e) => tilt(e, true)}
      className="group rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(36,28,26,0.45)]"
    >
      <Link
        href={`/case-studies/${item.id}`}
        aria-label={`View case study: ${item.company}, ${item.headline}`}
        className="block rounded-[2rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500"
      >
        <div
          className={`relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-gradient-to-br sm:aspect-[16/10] ${item.gradient}`}
        >
          {item.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt={item.company}
              loading="lazy"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-950/20 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-tertiary-50 px-4 py-1.5 text-sm font-semibold text-primary-900">
            {item.company}
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-primary-950/60 px-4 py-1.5 text-sm font-medium text-tertiary-50 backdrop-blur transition-colors duration-300 group-hover:bg-tertiary-50 group-hover:text-primary-900">
            View case study
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-secondary-400">
              {item.role}
            </p>
            <h4 className="mt-2 text-xl font-medium leading-snug tracking-tight text-tertiary-50 lg:text-2xl">
              {item.headline}
            </h4>
          </div>
        </div>
      </Link>
    </article>
  );
}

/* ---------- one step: text + card, sides alternate ---------- */
function Step({ item, index }) {
  const flip = index % 2 === 1;

  return (
    <div
      data-step
      className={`relative grid items-start gap-6 py-8 pl-10 md:items-center md:gap-x-16 md:py-12 md:pl-0 ${
        flip
          ? "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
          : "md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
      }`}
    >
      {/* text cell */}
      <div
        data-cell
        className={
          flip ? "md:order-2 md:text-left" : "md:order-1 md:text-right"
        }
      >
        <div data-text>
          <span className="block text-6xl font-black leading-none text-tertiary-50 [-webkit-text-stroke:4px_#D59999] [paint-order:stroke_fill] md:text-8xl">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-3 text-2xl font-medium leading-tight tracking-tight text-primary-900 md:text-3xl lg:text-4xl">
            {item.title}
          </h3>
        </div>
      </div>

      {/* card cell */}
      <div className={flip ? "md:order-1" : "md:order-2"}>
        <CaseCard item={item} />
      </div>
    </div>
  );
}

/* ---------- data (single source of truth) ---------- */
// image: optional path (e.g. '/cases/nike.jpg'). Without it the gradient is shown.
export const CASES = [
  {
    id: "nike",
    title: "Build projects in our simulated world.",
    company: "Nike",
    role: "AI ENGINEER",
    headline: "Build a help search that understands what people mean",
    image: null,
    gradient: "from-secondary-400 via-secondary-500 to-tertiary-500",
  },
  {
    id: "spotify",
    title: "Work with real tools and real teammates.",
    company: "Spotify",
    role: "FRONTEND ENGINEER",
    headline: "Design a playlist builder that feels instant",
    image: null,
    gradient: "from-quaternary-400 via-quaternary-600 to-secondary-400",
  },
  {
    id: "stripe",
    title: "Get feedback that makes you better.",
    company: "Stripe",
    role: "FULL-STACK ENGINEER",
    headline: "Create a checkout flow that converts",
    image: null,
    gradient: "from-tertiary-500 via-secondary-500 to-quaternary-700",
  },
  {
    id: "notion",
    title: "Graduate with proof of work.",
    company: "Notion",
    role: "PRODUCT ENGINEER",
    headline: "Ship a workspace search people love",
    image: null,
    gradient: "from-primary-300 via-primary-400 to-tertiary-600",
  },
];

/* ---------- section ---------- */
export default function CaseStudy() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = (s) => root.current.querySelector(s);
      const container = q("[data-container]");
      const trackPath = q("[data-track-path]");
      const progressPath = q("[data-progress-path]");
      const comet = q("[data-comet]");
      const gradient = q("linearGradient");
      const steps = gsap.utils.toArray("[data-step]", container);
      const dots = gsap.utils.toArray("[data-dot]", container);

      let total = 0;
      let dotY = [];
      const proxy = { y: 0 };

      // path length at a given height (y only ever increases along the path)
      const lenAtY = (y) => {
        let lo = 0;
        let hi = total;
        for (let k = 0; k < 20; k++) {
          const mid = (lo + hi) / 2;
          if (progressPath.getPointAtLength(mid).y < y) lo = mid;
          else hi = mid;
        }
        return hi;
      };

      const draw = () => {
        const len = lenAtY(proxy.y);
        const tip = progressPath.getPointAtLength(len);
        progressPath.style.strokeDashoffset = total - len;
        gsap.set(comet, {
          x: tip.x,
          y: tip.y,
          opacity: len > 1 && len < total - 1 ? 1 : 0,
        });
        dots.forEach((dot, i) =>
          dot.toggleAttribute("data-on", proxy.y >= dotY[i] - 2),
        );
      };

      // measure the DOM, then build the curve and place the dots
      const layout = () => {
        const desktop = window.matchMedia("(min-width: 768px)").matches;
        const pts = steps.map((el, i) => {
          const cell = el.querySelector("[data-cell]");
          if (!desktop) return { x: 12, y: el.offsetTop + cell.offsetTop + 14 };
          const halfGap = parseFloat(getComputedStyle(el).columnGap) / 2;
          return {
            x:
              i % 2 === 1
                ? cell.offsetLeft - halfGap
                : cell.offsetLeft + cell.offsetWidth + halfGap,
            y: el.offsetTop + cell.offsetTop + cell.offsetHeight / 2,
          };
        });

        let px = desktop ? container.clientWidth / 2 : 12;
        let py = 0;
        let d = `M ${px} ${py}`;
        pts.forEach((p) => {
          const bend = (p.y - py) * 0.55;
          d += ` C ${px} ${py + bend}, ${p.x} ${p.y - bend}, ${p.x} ${p.y}`;
          px = p.x;
          py = p.y;
        });

        trackPath.setAttribute("d", d);
        progressPath.setAttribute("d", d);
        gradient.setAttribute("y2", py);
        total = progressPath.getTotalLength();
        progressPath.style.strokeDasharray = total;
        dotY = pts.map((p) => p.y);
        dots.forEach((dot, i) =>
          gsap.set(dot, {
            x: pts[i].x,
            y: pts[i].y,
            xPercent: -50,
            yPercent: -50,
          }),
        );
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const render = () => {
          layout();
          proxy.y = container.offsetHeight;
          draw();
          gsap.set(comet, { opacity: 0 });
        };
        render();
        const ro = new ResizeObserver(render);
        ro.observe(container);
        return () => ro.disconnect();
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        layout();

        // content reveals on its own position, so it never waits for the line
        steps.forEach((el, i) => {
          const tl = gsap.timeline({
            defaults: { duration: 1.1, ease: "expo.out" },
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          });
          tl.from(el.querySelector("[data-card]"), {
            autoAlpha: 0,
            x: i % 2 === 1 ? -48 : 48,
            y: 40,
            scale: 0.97,
          }).from(
            el.querySelector("[data-text]").children,
            { autoAlpha: 0, y: 28, stagger: 0.1 },
            0.1,
          );
        });

        // the tip of the line stays at 65% of the screen height
        const follow = gsap.quickTo(proxy, "y", {
          duration: 0.5,
          ease: "power3",
          onUpdate: draw,
        });
        const st = ScrollTrigger.create({
          trigger: container,
          start: "top 65%",
          end: "bottom 65%",
          onUpdate: (self) => follow(self.progress * container.offsetHeight),
          onRefresh: (self) => {
            layout();
            follow(self.progress * container.offsetHeight);
            draw();
          },
        });
        draw();

        const ro = new ResizeObserver(() => ScrollTrigger.refresh());
        ro.observe(container);
        return () => {
          ro.disconnect();
          st.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <PageWrapper className="relative overflow-x-clip bg-tertiary-50 text-primary-900">
      <div ref={root}>
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-4xl font-medium tracking-tight md:text-6xl">
            Learn the job by doing it.
          </h2>
        </div>

        <div data-container className="relative mt-16 md:mt-20">
          {/* line */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient
                id="case-line"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0" stopColor="#D59999" />
                <stop offset="1" stopColor="#513F3A" />
              </linearGradient>
            </defs>
            <path
              data-track-path
              fill="none"
              stroke="#F0DBDB"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              data-progress-path
              fill="none"
              stroke="url(#case-line)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <g data-comet className="opacity-0">
              <circle r="14" className="fill-secondary-500/20" />
              <circle r="5" className="fill-secondary-500" />
            </g>
          </svg>

          {/* dots (positioned by JS) */}
          {CASES.map((c) => (
            <span
              key={c.id}
              data-dot
              aria-hidden="true"
              className="absolute left-0 top-0 z-10 h-4 w-4 rounded-full border-2 border-secondary-400 bg-tertiary-50 transition-[background-color,border-color,box-shadow] duration-500 data-[on]:border-tertiary-50 data-[on]:bg-primary-500 data-[on]:shadow-[0_0_0_6px_rgba(213,153,153,0.25)]"
            />
          ))}

          {CASES.map((c, i) => (
            <Step key={c.id} item={c} index={i} />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
