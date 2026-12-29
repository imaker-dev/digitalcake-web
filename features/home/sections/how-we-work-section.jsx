// "use client";

// import { useRef } from "react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { useGSAP } from "@gsap/react";
// import SectionHeader from "@/features/layout/section-header";

// gsap.registerPlugin(ScrollTrigger);

// /* ---------- content: edit these ---------- */
// // [title, text, card colours]
// const STEPS = [
//   [
//     "Discover",
//     "We learn your brand, audience and goals.",
//     "bg-secondary-500 text-primary-900",
//   ],
//   [
//     "Strategize",
//     "We plan content, campaigns and a growth roadmap.",
//     "bg-tertiary-500 text-primary-900",
//   ],
//   [
//     "Design",
//     "We shape identity, graphics, UI and creatives.",
//     "bg-quaternary-500 text-primary-900",
//   ],
//   ["Create", "We shoot, write and produce.", "bg-primary-500 text-tertiary-50"],
//   [
//     "Promote",
//     "We run Meta Ads, Google Ads, SEO and performance campaigns.",
//     "bg-secondary-800 text-tertiary-50",
//   ],
//   [
//     "Grow",
//     "We track, optimize and scale.",
//     "bg-quaternary-800 text-tertiary-50",
//   ],
// ];

// const SCROLL_PER_STEP = 65; // screen-height % of scrolling per card
// const SIDE_OPACITY = 1; // the two cards beside the centre one
// const HOLD_PREVIOUS = true; // desktop: keep the section above still while this rises

// export default function HowWeWorkSection() {
//   const wrap = useRef(null);
//   const section = useRef(null);
//   const bar = useRef(null);
//   const cards = useRef([]);
//   const last = STEPS.length - 1;

//   useGSAP(
//     () => {
//       const mm = gsap.matchMedia();

//       mm.add(
//         {
//           motion: "(prefers-reduced-motion: no-preference)",
//           wide: "(min-width: 768px)",
//         },
//         ({ conditions: { motion, wide } }) => {
//           if (!motion) return;

//           const s = { p: 0 };
//           let w = 0;

//           const render = () => {
//             cards.current.forEach((el, i) => {
//               const o = i - s.p;
//               const ao = Math.abs(o);
//               // solid in the middle, soft at the sides, gone beyond that (3 cards at most)
//               const t = gsap.utils.clamp(0, 1, (ao - 0.15) / 0.85);
//               let alpha = 1 - t * (1 - SIDE_OPACITY);
//               // passed cards fade out sooner than upcoming ones arrive
//               if (ao > 1)
//                 alpha =
//                   SIDE_OPACITY *
//                   gsap.utils.clamp(0, 1, 1 - (ao - 1) / (o < 0 ? 0.35 : 0.45));

//               el.style.transform = `translate3d(${o * w * 1.1}px,${Math.min(o * o, 4) * w * 0.07}px,0) rotate(${o * 8}deg) scale(${1 - Math.min(ao, 1) * 0.04})`;
//               el.style.opacity = String(alpha);
//               el.style.visibility = alpha > 0.01 ? "visible" : "hidden";
//               el.style.zIndex = String(20 - Math.round(ao * 4));
//             });
//             bar.current.style.transform = `scaleX(${s.p / last})`;
//           };

//           const measure = () => {
//             w = cards.current[0].offsetWidth;
//             render();
//           };
//           measure();
//           ScrollTrigger.addEventListener("refresh", measure);

//           // the section is held by CSS sticky; GSAP only reads the scroll position
//           gsap
//             .timeline({
//               scrollTrigger: {
//                 trigger: wrap.current,
//                 start: "top top",
//                 end: "bottom bottom",
//                 scrub: 0.3,
//               },
//             })
//             .to(
//               s,
//               { p: last, duration: 1, ease: "none", onUpdate: render },
//               0.04,
//             )
//             .to({}, { duration: 0.04 });

//           if (wide) {
//             const previous = wrap.current.previousElementSibling;
//             if (HOLD_PREVIOUS && previous) {
//               ScrollTrigger.create({
//                 trigger: previous,
//                 start: "bottom bottom",
//                 endTrigger: wrap.current,
//                 end: "top top",
//                 pin: previous,
//                 pinSpacing: false,
//               });
//             }

//             // rounded top that flattens as the section arrives
//             const round = (self) => {
//               const k = 1 - Math.pow(self.progress, 4);
//               section.current.style.borderTopLeftRadius = `${26 * k}% ${52 * k}%`;
//               section.current.style.borderTopRightRadius = `${26 * k}% ${52 * k}%`;
//             };
//             ScrollTrigger.create({
//               trigger: wrap.current,
//               start: "top bottom",
//               end: "top top",
//               onUpdate: round,
//               onRefresh: round,
//             });
//           }

//           return () => {
//             ScrollTrigger.removeEventListener("refresh", measure);
//             section.current.style.borderRadius = "";
//           };
//         },
//       );
//     },
//     { scope: wrap },
//   );

//   return (
//     // the tall wrapper reserves the scroll distance, so the next section cannot arrive early
//     <div
//       ref={wrap}
//       id="how-we-work"
//       className="relative z-30 max-md:bg-white motion-safe:h-[var(--track)]"
//       style={{ "--track": `calc(100lvh + ${last * SCROLL_PER_STEP}svh)` }}
//     >
//       <section
//         ref={section}
//         className="isolate flex flex-col items-center overflow-hidden border-t border-primary-500/10 bg-white text-primary-500 motion-safe:sticky motion-safe:top-0 motion-safe:h-dvh motion-reduce:py-16"
//       >
//         <div className="relative mt-[7svh] w-full shrink-0 px-5">
//           <SectionHeader
//             theme="light"
//             align="center"
//             eyebrow="How we work"
//             title="From first chat to real growth."
//             highlight="real growth."
//             titleClassName="!text-[length:clamp(1.9rem,min(4.2vw,7.5svh),4.25rem)]"
//           />
//         </div>

//         <ol className="relative my-[4svh] min-h-0 w-full flex-1 motion-reduce:mx-auto motion-reduce:grid motion-reduce:max-w-5xl motion-reduce:gap-4 motion-reduce:px-5 motion-reduce:md:grid-cols-2">
//           {STEPS.map(([title, text, colors], i) => (
//             <li
//               key={title}
//               ref={(el) => {
//                 cards.current[i] = el;
//               }}
//               className={`absolute inset-0 m-auto flex h-[min(88%,30rem)] w-[min(76vw,max(20rem,30vw))] flex-col rounded-3xl p-7 shadow-xl shadow-primary-900/15 will-change-[transform,opacity] max-md:h-[min(52svh,30rem)] motion-reduce:relative motion-reduce:inset-auto motion-reduce:h-72 motion-reduce:w-full md:p-9 ${colors}`}
//             >
//               <span className="text-[length:clamp(3.5rem,min(8vw,13svh),7.5rem)] font-bold leading-none tracking-tight">
//                 {String(i + 1).padStart(2, "0")}
//               </span>
//               <h3 className="mt-3 text-2xl font-bold uppercase leading-tight md:text-4xl">
//                 {title}
//               </h3>
//               <p className="mt-auto text-base font-medium leading-snug md:text-lg">
//                 {text}
//               </p>
//             </li>
//           ))}
//         </ol>

//         <div
//           aria-hidden="true"
//           className="relative mb-[4svh] h-[3px] w-32 shrink-0 overflow-hidden rounded-full bg-primary-500/10 motion-reduce:hidden"
//         >
//           <div
//             ref={bar}
//             className="h-full origin-left rounded-full bg-secondary-500"
//             style={{ transform: "scaleX(0)" }}
//           />
//         </div>
//       </section>
//     </div>
//   );
// }

"use client";

import { useRef } from "react";
import { Anton } from "next/font/google";
import {
  Camera,
  Compass,
  Megaphone,
  PenTool,
  Search,
  TrendingUp,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SectionHeader from "@/features/layout/section-header";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const display = Anton({ subsets: ["latin"], weight: "400" });

const STEPS = [
  {
    words: ["Brand", "Discovery"],
    text: "We learn your brand, audience and goals.",
    Icon: Search,
    tone: "bg-secondary-500",
    tilt: -10,
  },
  {
    words: ["Growth", "Strategy"],
    text: "We plan content, campaigns and a growth roadmap.",
    Icon: Compass,
    tone: "bg-tertiary-500",
    tilt: 9,
  },
  {
    words: ["Creative", "Design"],
    text: "We shape identity, graphics, UI and creatives.",
    Icon: PenTool,
    tone: "bg-quaternary-500",
    tilt: -8,
  },
  {
    words: ["Content", "Creation"],
    text: "We shoot, write and produce.",
    Icon: Camera,
    tone: "bg-secondary-400",
    tilt: 11,
  },
  {
    words: ["Smart", "Promotion"],
    text: "We run Meta Ads, Google Ads, SEO and performance campaigns.",
    Icon: Megaphone,
    tone: "bg-tertiary-400",
    tilt: -11,
  },
  {
    words: ["Real", "Growth"],
    text: "We track, optimize and scale.",
    Icon: TrendingUp,
    tone: "bg-quaternary-400",
    tilt: 8,
  },
];

// where each icon sits across the desktop canvas (0 = left edge, 1 = right edge), taken from the reference
const DESKTOP_X = [0.72, 0.3, 0.52, 0.8, 0.68, 0.32];

// desktop curves traced from the reference. x is a share of the width, t a share of the gap between two icons.
function desktopSegment(i, [px, py], [x, y], W) {
  const g = y - py;
  const p = (fx, t) => `${fx * W} ${py + g * t}`;
  const a = (dx, t) => `${px + dx * W} ${py + g * t}`; // relative to the icon being left
  const b = (dx, t) => `${x + dx * W} ${py + g * t}`; // relative to the icon being reached
  const c = (...points) => ` C ${points.join(", ")}`;
  const end = b(0, 1);

  switch (i) {
    case 0: // sweeps in from the top right corner
      return c(
        `${px - 0.12 * W} ${py + 0.01 * W}`,
        `${x + 0.06 * W} ${y - 0.05 * W}`,
        end,
      );
    case 1: // curl, then a long arc across
      return (
        c(
          `${px - 0.036 * W} ${py + 0.03 * W}`,
          p(0.665, 0.33),
          p(0.665, 0.51),
        ) +
        c(p(0.665, 0.64), p(0.68, 0.71), p(0.7, 0.71)) +
        c(p(0.717, 0.71), p(0.727, 0.64), p(0.727, 0.56)) +
        c(p(0.727, 0.375), p(0.678, 0.17), p(0.613, 0.17)) +
        c(p(0.45, 0.17), b(0, 0.45), end)
      );
    case 2: // one soft S
      return c(a(0, 0.55), b(0, 0.45), end);
    case 3: // longer, deeper S
      return c(a(0, 0.75), b(0, 0.25), end);
    case 4: // gentle glide back to the left
      return c(a(0, 0.7), b(0, 0.15), end);
    default: // run left, loop up, dive through the last icon
      return (
        c(a(0, 0.45), p(0.62, 0.64), p(0.52, 0.64)) +
        c(p(0.4, 0.64), p(0.245, 0.5), p(0.245, 0.27)) +
        c(p(0.245, 0.15), p(0.262, 0.09), p(0.285, 0.09)) +
        c(p(0.32, 0.09), p(0.35, 0.21), p(0.35, 0.41)) +
        c(p(0.35, 0.62), `${x + 0.07 * W} ${y - 0.06 * W}`, end)
      );
  }
}

// the line flattens out and finishes near the bottom left
function desktopTail([px, py], W, H) {
  const endY = Math.min(H - 30, py + 0.09 * W);
  return ` C ${px - 0.07 * W} ${py + 0.06 * W}, ${0.14 * W} ${endY}, ${0.03 * W} ${endY}`;
}

export default function HowWeWorkSection() {
  const root = useRef(null);

  useGSAP(
    () => {
      const box = root.current.querySelector("[data-box]");
      const track = root.current.querySelector("[data-track]");
      const line = root.current.querySelector("[data-line]");
      const [startCap, endCap] = root.current.querySelectorAll("[data-cap]");
      const steps = gsap.utils.toArray("[data-step]", box);
      const mm = gsap.matchMedia();

      mm.add(
        {
          move: "(prefers-reduced-motion: no-preference)",
          calm: "(prefers-reduced-motion: reduce)",
        },
        ({ conditions }) => {
          const stickers = steps.map((step) =>
            step.querySelector("[data-sticker]"),
          );
          const words = steps.map((step) =>
            step.querySelectorAll("[data-word]"),
          );
          const shown = steps.map(() => false);
          let shifts = [];
          let timeline;
          let alive = true;

          // icons start hidden and the words sit closed up, fully readable
          stickers.forEach((sticker, i) => {
            gsap.set(
              sticker,
              conditions.calm
                ? { rotation: STEPS[i].tilt }
                : { scale: 0, y: 70, rotation: STEPS[i].tilt * 5 },
            );
          });

          const show = (i, on) => {
            if (shown[i] === on) return;
            shown[i] = on;
            gsap.to(words[i], {
              x: (w) => (on ? 0 : shifts[i][w]),
              duration: on ? 0.8 : 0.45,
              ease: on ? "back.out(1.5)" : "power3.inOut",
              overwrite: true,
            });
            gsap.to(stickers[i], {
              scale: on ? 1 : 0,
              y: on ? 0 : 70,
              rotation: STEPS[i].tilt * (on ? 1 : 5),
              duration: on ? 1.1 : 0.3,
              delay: on ? 0.1 : 0,
              ease: on ? "elastic.out(1, 0.6)" : "power3.in",
              overwrite: true,
            });
          };

          const build = () => {
            const frame = box.getBoundingClientRect();
            const wide = window.matchMedia("(min-width: 1024px)").matches;

            // how far each word moves to close the icon's space (layout itself never changes)
            shifts = words.map(([first, second]) => {
              const size = parseFloat(getComputedStyle(first).fontSize);
              if (!wide) return [size * 0.4, 0];
              const half =
                (second.offsetLeft -
                  first.offsetLeft -
                  first.offsetWidth -
                  size * 0.22) /
                2;
              return [half, -half];
            });
            if (!conditions.calm)
              words.forEach((pair, i) =>
                gsap.set(pair, { x: (w) => (shown[i] ? 0 : shifts[i][w]) }),
              );
            // desktop: slide each row so its icon lands on the reference position
            steps.forEach((step, i) => {
              step.style.marginLeft = "";
              if (!wide) return;
              step.style.marginLeft = "0px";
              const row = step.getBoundingClientRect();
              const icon = step
                .querySelector("[data-anchor]")
                .getBoundingClientRect();
              const left =
                frame.width * DESKTOP_X[i] -
                (icon.left + icon.width / 2 - row.left);
              step.style.marginLeft = `${gsap.utils.clamp(0, frame.width - row.width, left)}px`;
            });

            const points = steps.map((step, i) => {
              // desktop: through each icon. mobile: swing out to the side opposite the words
              const r = step
                .querySelector(wide ? "[data-anchor]" : "h3")
                .getBoundingClientRect();
              const x = wide
                ? r.left + r.width / 2 - frame.left
                : frame.width * (i % 2 ? 0.88 : 0.12);
              return [x, r.top + r.height / 2 - frame.top];
            });
            // start at the right edge of the screen, not of the centred canvas
            const edge =
              root.current.getBoundingClientRect().right - frame.left - 24;
            let [px, py] = [
              edge,
              wide ? Math.max(20, points[0][1] - 0.12 * frame.width) : 20,
            ];
            const start = [px, py];
            let path = `M ${px} ${py}`;
            const marks = points.map(([x, y], i) => {
              if (wide)
                path += desktopSegment(i, [px, py], [x, y], frame.width);
              else if (i === 0)
                path += ` C ${frame.width * 0.6} ${y * 0.2}, ${x} ${y * 0.45}, ${x} ${y}`;
              else
                path += ` C ${px} ${py + (y - py) * 0.55}, ${x} ${y - (y - py) * 0.55}, ${x} ${y}`;
              [px, py] = [x, y];
              line.setAttribute("d", path);
              return { length: line.getTotalLength(), y };
            });
            // tail that carries the line out of the section
            path += wide
              ? desktopTail([px, py], frame.width, frame.height)
              : ` C ${px} ${py + 140}, ${frame.width * 0.5} ${py + 90}, ${frame.width * 0.52} ${frame.height}`;
            line.setAttribute("d", path);
            marks.push({ length: line.getTotalLength(), y: frame.height });
            track.setAttribute("d", path);

            // round caps on both ends of the line
            const finish = line.getPointAtLength(line.getTotalLength());
            startCap.setAttribute(
              "transform",
              `translate(${start[0]} ${start[1]})`,
            );
            endCap.setAttribute(
              "transform",
              `translate(${finish.x} ${finish.y})`,
            );

            const total = marks[marks.length - 1].length;
            timeline?.scrollTrigger?.kill();
            timeline?.kill();

            if (conditions.calm) {
              gsap.set(line, { strokeDasharray: "none", strokeDashoffset: 0 });
              return;
            }

            gsap.set(line, { strokeDasharray: total, strokeDashoffset: total });
            // each segment lasts as long as its height, so the line's tip stays at 65% of the screen
            timeline = gsap.timeline({
              scrollTrigger: {
                trigger: box,
                start: "top 65%",
                end: `+=${frame.height}`,
                scrub: 1,
              },
            });
            let lastY = 0;
            marks.forEach(({ length, y }) => {
              timeline.to(line, {
                strokeDashoffset: total - length,
                duration: y - lastY,
                ease: "none",
              });
              lastY = y;
            });
          };

          build();

          // each icon pops when it is really on screen (75% down), whatever the line or the page above is doing
          const anchors = steps.map((step) =>
            step.querySelector("[data-anchor]"),
          );
          const popper = new IntersectionObserver(
            (entries) =>
              entries.forEach((entry) =>
                show(anchors.indexOf(entry.target), entry.isIntersecting),
              ),
            { rootMargin: "100000px 0px -25% 0px" }, // the huge top margin keeps icons you've passed popped
          );
          if (!conditions.calm)
            anchors.forEach((anchor) => popper.observe(anchor));

          // images or sections loading above move this one: re-measure the line's scroll positions
          let refresh;
          const pageObserver = new ResizeObserver(() => {
            clearTimeout(refresh);
            refresh = setTimeout(() => ScrollTrigger.refresh(), 200);
          });
          pageObserver.observe(document.body);

          let size = `${box.clientWidth}x${box.clientHeight}`;
          const observer = new ResizeObserver(() => {
            const next = `${box.clientWidth}x${box.clientHeight}`;
            if (next === size) return;
            size = next;
            build();
            ScrollTrigger.refresh();
          });
          observer.observe(box);
          document.fonts.ready.then(() => {
            if (!alive) return;
            build();
            ScrollTrigger.refresh();
          });

          return () => {
            alive = false;
            observer.disconnect();
            popper.disconnect();
            pageObserver.disconnect();
            clearTimeout(refresh);
          };
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <PageWrapper className="overflow-x-clip bg-tertiary-100 text-primary-500">
        <SectionHeader
          eyebrow="How we work"
          title="From first chat to real growth."
          highlight="real growth."
          align="center"
        />

        <div
          data-box
          className="relative mx-auto mt-10 max-w-[100rem] lg:mt-16"
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible fill-none"
          >
            <path
              data-track
              className="stroke-secondary-300 opacity-60 [stroke-width:18]"
              strokeLinecap="round"
            />
            <path
              data-line
              className="stroke-secondary-500 [stroke-width:18]"
              strokeLinecap="round"
            />
            {["start", "end"].map((cap) => (
              <g key={cap} data-cap>
                <ellipse
                  cx="-4"
                  cy="3"
                  rx="13"
                  ry="19"
                  className="fill-primary-900"
                />
                <ellipse
                  rx="13"
                  ry="19"
                  className="fill-secondary-500 stroke-primary-900 [stroke-width:2]"
                />
              </g>
            ))}
          </svg>

          <ol className="relative space-y-32 pb-32 pt-24 lg:space-y-[11vw] lg:pb-[12vw] lg:pt-44 min-[1700px]:space-y-48">
            {STEPS.map(({ words: [first, second], text, Icon, tone }, i) => (
              <li
                key={second}
                data-step
                className={`flex w-fit flex-col text-[clamp(2.5rem,11vw,3.75rem)] lg:text-[clamp(3.5rem,4.8vw,5.75rem)] ${i % 2 ? "mr-auto ml-[2%]" : "ml-auto mr-[4%]"} lg:mr-0 ${i === STEPS.length - 1 ? "lg:pt-[8vw]" : ""}`}
              >
                <h3
                  className={`${display.className} relative grid grid-cols-[auto_auto] items-end gap-x-[0.15em] uppercase leading-[0.95] text-secondary-500 lg:flex lg:items-center lg:leading-none`}
                >
                  <span
                    data-word
                    className="justify-self-start whitespace-nowrap"
                  >
                    {first}
                  </span>{" "}
                  <span
                    data-anchor
                    aria-hidden="true"
                    className="-mt-[0.35em] block h-[1.15em] w-[1.15em] shrink-0 lg:mt-0 lg:h-[1.2em] lg:w-[1.2em]"
                  >
                    <span
                      data-sticker
                      className={`flex h-full w-full items-center justify-center rounded-[28%] border-[3px] border-primary-900 text-primary-900 shadow-[0.06em_0.06em_0] shadow-primary-900/20 lg:border-4 ${tone}`}
                    >
                      <Icon className="h-1/2 w-1/2" strokeWidth={2.25} />
                    </span>
                  </span>{" "}
                  <span
                    data-word
                    className="col-span-2 justify-self-start whitespace-nowrap pl-[0.4em] lg:pl-0"
                  >
                    {second}
                  </span>
                </h3>

                <p className="relative -mt-4 max-w-xs -rotate-[4deg] self-end rounded-[2rem] border border-secondary-500 bg-tertiary-50 px-7 py-4 text-base font-medium leading-snug text-secondary-500 max-lg:sr-only">
                  <span className="sr-only">Step {i + 1}: </span>
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </PageWrapper>
    </div>
  );
}
