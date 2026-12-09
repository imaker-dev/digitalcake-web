// "use client";

// import { useRef } from "react";
// import { Bricolage_Grotesque } from "next/font/google";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import { useGSAP } from "@gsap/react";

// gsap.registerPlugin(ScrollTrigger);

// const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700"] });

// /* ---------- content: edit these ---------- */
// const EYEBROW = "A bit about us";
// const TEXT =
//   "We believe creative work needs focus. That’s why we keep our team tight and our involvement high, so every project gets our full attention. We build brands from scratch or make them better.";

// // Floating tags that pop in when the highlight reaches a word.
// const PILLS = [{ after: "keep", text: "Professional overthinkers", tilt: -7 }];

// const BG = "#f7eee7";
// const AHEAD = [251, 171, 129]; // text that has not been read yet (soft peach)
// const HOT = [255, 85, 0]; // the moving highlight
// const READ = [11, 11, 11]; // text that has been read

// /* ---------- highlight shape, measured in letters ---------- */
// const FRONT = 3; // highlight fades into peach over this many letters ahead
// const GLOW = 9; // letters kept fully orange behind the front
// const TAIL = 4; // then orange fades to black over this many letters
// const FINISH = 0.86; // reading is done at this fraction of the scroll, then it holds

// const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
// const mix = (a, b, t) =>
//   `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
// const AHEAD_CSS = css(AHEAD);
// const HOT_CSS = css(HOT);
// const READ_CSS = css(READ);

// // split the text into words, and give every character a global index (spaces count as one)
// const WORDS = (() => {
//   let n = 0;
//   return TEXT.split(" ").map((w) => {
//     const start = n;
//     n += w.length + 1;
//     return { w, start };
//   });
// })();
// const TOTAL = TEXT.length + 1;
// const clean = (w) => w.toLowerCase().replace(/[^a-z0-9’']/g, "");

// export default function AboutReveal() {
//   const wrap = useRef(null);
//   const body = useRef(null);
//   const pillRefs = useRef([]);
//   const wordRefs = useRef([]);

//   useGSAP(
//     () => {
//       const letters = [...body.current.querySelectorAll("[data-i]")];
//       const idx = letters.map((el) => Number(el.dataset.i));
//       const cache = new Array(letters.length).fill("");
//       const pills = PILLS.map((p, i) => {
//         const wi = WORDS.findIndex((w) => clean(w.w) === p.after);
//         return { ...p, el: pillRefs.current[i], at: wi >= 0 ? WORDS[wi].start + WORDS[wi].w.length : 0, wi, shown: false };
//       });
//       const s = { p: -FRONT - 2 };

//       const paint = (colorFor) => {
//         for (let k = 0; k < letters.length; k++) {
//           const c = colorFor(idx[k]);
//           if (c !== cache[k]) {
//             letters[k].style.color = c;
//             cache[k] = c;
//           }
//         }
//       };

//       const render = () => {
//         const p = s.p;
//         paint((i) => {
//           const d = i - p;
//           if (d >= FRONT) return AHEAD_CSS;
//           if (d <= -(GLOW + TAIL)) return READ_CSS;
//           if (d >= 0) return mix(HOT, AHEAD, d / FRONT);
//           if (d >= -GLOW) return HOT_CSS;
//           return mix(HOT, READ, (-d - GLOW) / TAIL);
//         });
//         pills.forEach((pl) => {
//           const on = p >= pl.at - 2;
//           if (on === pl.shown) return;
//           pl.shown = on;
//           gsap.to(pl.el, on
//             ? { opacity: 1, scale: 1, rotation: pl.tilt, duration: 0.7, ease: "back.out(2.2)", overwrite: true }
//             : { opacity: 0, scale: 0.6, rotation: pl.tilt - 14, duration: 0.3, ease: "power2.in", overwrite: true });
//         });
//       };

//       // park each pill on its word (re-measured on resize)
//       const placePills = () => {
//         const box = body.current.getBoundingClientRect();
//         pills.forEach((pl) => {
//           if (pl.wi < 0) return;
//           const r = wordRefs.current[pl.wi].getBoundingClientRect();
//           const half = pl.el.offsetWidth / 2;
//           const small = box.width < 640; // on phones a tag over the words would hide them
//           const x = small
//             ? box.width - half - 6
//             : gsap.utils.clamp(half + 4, box.width - half - 4, r.left - box.left + r.width * 0.55);
//           const y = small ? -pl.el.offsetHeight * 0.85 : r.top - box.top - r.height * 0.02;
//           gsap.set(pl.el, { x, y, xPercent: -50, yPercent: -50, transformOrigin: "50% 50%" });
//         });
//       };

//       const target = (progress) =>
//         gsap.utils.interpolate(-FRONT - 2, TOTAL + GLOW + TAIL + 1, gsap.utils.clamp(0, 1, progress / FINISH));

//       const mm = gsap.matchMedia();

//       mm.add("(prefers-reduced-motion: no-preference)", () => {
//         pills.forEach((pl) => gsap.set(pl.el, { opacity: 0, scale: 0.6, rotation: pl.tilt - 14 }));
//         placePills();
//         render();
//         ScrollTrigger.create({
//           trigger: wrap.current,
//           start: "top top",
//           end: "bottom bottom",
//           onUpdate: (self) =>
//             gsap.to(s, { p: target(self.progress), duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: render }),
//           onRefreshInit: placePills,
//           onRefresh: (self) => {
//             gsap.killTweensOf(s);
//             s.p = target(self.progress);
//             placePills();
//             render();
//           },
//         });
//       });

//       // reduced motion: no scroll animation, everything is simply readable
//       mm.add("(prefers-reduced-motion: reduce)", () => {
//         s.p = TOTAL + GLOW + TAIL + 1;
//         placePills();
//         render();
//         pills.forEach((pl) => gsap.set(pl.el, { opacity: 1, scale: 1, rotation: pl.tilt }));
//       });
//     },
//     { scope: wrap }
//   );

//   return (
//     // the tall wrapper is the scroll distance; the inner block stays pinned on screen (CSS sticky)
//     <section ref={wrap} className={`${font.className} relative h-[280svh] motion-reduce:h-auto md:h-[320svh]`} style={{ background: BG }}>
//       <div className="sticky top-0 flex h-svh items-center justify-center px-5 motion-reduce:static md:px-10">
//         <div className="flex w-full max-w-[min(94vw,88rem)] flex-col items-center">
//           <p className="text-[0.8rem] font-semibold uppercase tracking-wide text-[#0b0b0b] md:text-base">{EYEBROW}</p>

//           <div ref={body} className="relative mt-11 md:mt-12">
//             {/* readable copy for screen readers; the animated copy below is hidden from them */}
//             <p className="sr-only">{TEXT}</p>
//             <p
//               aria-hidden="true"
//               className="text-pretty text-center font-semibold leading-[1.08] tracking-[-0.045em] text-[length:clamp(1.75rem,8.4vw,3.4rem)] md:text-[length:clamp(2.6rem,5.2vw,7rem)]"
//             >
//               {WORDS.map(({ w, start }, wi) => (
//                 <span key={wi}>
//                   <span ref={(el) => (wordRefs.current[wi] = el)} className="whitespace-nowrap">
//                     {[...w].map((ch, ci) => (
//                       <span key={ci} data-i={start + ci} style={{ color: AHEAD_CSS }}>
//                         {ch}
//                       </span>
//                     ))}
//                   </span>
//                   {wi < WORDS.length - 1 ? " " : ""}
//                 </span>
//               ))}
//             </p>

//             {PILLS.map((p, i) => (
//               <span
//                 key={p.text}
//                 ref={(el) => (pillRefs.current[i] = el)}
//                 aria-hidden="true"
//                 className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-[#ff5400] px-[1.1em] py-[0.55em] text-[length:clamp(0.68rem,1.35vw,1.3rem)] font-semibold tracking-tight text-white opacity-0 shadow-[0_14px_30px_-12px_rgba(255,84,0,.7)]"
//               >
//                 {p.text}
//               </span>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }







"use client";

import { useRef } from "react";
import { Bricolage_Grotesque } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const font = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700"] });

/* ---------- content: edit these ---------- */
const EYEBROW = "A bit about us";
const TEXT =
  "We believe creative work needs focus. That’s why we keep our team tight and our involvement high, so every project gets our full attention. We build brands from scratch or make them better.";

// Floating badges that pop in when the highlight reaches a word. Add or remove freely.
// `after` = the word each badge sits on, `tilt` = its angle in degrees.
const PILLS = [
  { after: "keep", text: "Detail obsessives", tilt: -7 },
  { after: "high", text: "Coffee-fueled builders", tilt: 6 },
  { after: "brands", text: "No templates, ever", tilt: -5 },
];

const BG = "#f7eee7";
const AHEAD = [251, 171, 129]; // text that has not been read yet (soft peach)
const HOT = [255, 85, 0]; // the moving highlight
const READ = [11, 11, 11]; // text that has been read

/* ---------- highlight shape, measured in letters ---------- */
const FRONT = 3; // highlight fades into peach over this many letters ahead
const GLOW = 9; // letters kept fully orange behind the front
const TAIL = 4; // then orange fades to black over this many letters
const LIFT = 0.22; // letters in the highlight grow by this much (0.22 = 22% bigger)
const WOBBLE = 4; // max random tilt in degrees for letters in the highlight
const FINISH = 0.86; // reading is done at this fraction of the scroll, then it holds

const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const mix = (a, b, t) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
const AHEAD_CSS = css(AHEAD);
const HOT_CSS = css(HOT);
const READ_CSS = css(READ);

// split the text into words, and give every character a global index (spaces count as one)
const WORDS = (() => {
  let n = 0;
  return TEXT.split(" ").map((w) => {
    const start = n;
    n += w.length + 1;
    return { w, start };
  });
})();
const TOTAL = TEXT.length + 1;
const smooth = (t) => t * t * (3 - 2 * t);
// 0 → 1 → 0 shape of the "enlarged" zone, as a function of distance from the highlight front
const bumpAt = (d) =>
  d >= FRONT ? 0 : d >= 0 ? 1 - smooth(d / FRONT) : d >= -GLOW ? 1 : d > -(GLOW + TAIL) ? 1 - smooth((-d - GLOW) / TAIL) : 0;
// stable pseudo-random tilt per letter (same every render)
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clean = (w) => w.toLowerCase().replace(/[^a-z0-9’']/g, "");

export default function AboutReveal() {
  const wrap = useRef(null);
  const body = useRef(null);
  const pillRefs = useRef([]);
  const wordRefs = useRef([]);

  useGSAP(
    () => {
      const letters = [...body.current.querySelectorAll("[data-i]")];
      const idx = letters.map((el) => Number(el.dataset.i));
      const cache = new Array(letters.length).fill("");
      const pills = PILLS.map((p, i) => {
        const wi = WORDS.findIndex((w) => clean(w.w) === p.after);
        return { ...p, el: pillRefs.current[i], at: wi >= 0 ? WORDS[wi].start + WORDS[wi].w.length : 0, wi, shown: false };
      });
      const s = { p: -FRONT - 2 };

      const tilt = idx.map((i) => (rnd(i) - 0.5) * 2 * WOBBLE);
      const cacheT = new Array(letters.length).fill("");

      const render = () => {
        const p = s.p;
        for (let k = 0; k < letters.length; k++) {
          const d = idx[k] - p;
          let c;
          let t = "";
          if (d >= FRONT) c = AHEAD_CSS;
          else if (d <= -(GLOW + TAIL)) c = READ_CSS;
          else {
            c = d >= 0 ? mix(HOT, AHEAD, d / FRONT) : d >= -GLOW ? HOT_CSS : mix(HOT, READ, (-d - GLOW) / TAIL);
            const b = bumpAt(d);
            t = `rotate(${(tilt[k] * b).toFixed(2)}deg) scale(${(1 + LIFT * b).toFixed(3)})`;
          }
          if (c !== cache[k]) {
            letters[k].style.color = c;
            cache[k] = c;
          }
          if (t !== cacheT[k]) {
            letters[k].style.transform = t;
            cacheT[k] = t;
          }
        }
        pills.forEach((pl) => {
          const on = p >= pl.at - 2;
          if (on === pl.shown) return;
          pl.shown = on;
          gsap.to(pl.el, on
            ? { opacity: 1, scale: 1, rotation: pl.tilt, duration: 0.7, ease: "back.out(2.2)", overwrite: true }
            : { opacity: 0, scale: 0.6, rotation: pl.tilt - 14, duration: 0.3, ease: "power2.in", overwrite: true });
        });
      };

      // park each pill on its word (re-measured on resize)
      const placePills = () => {
        const box = body.current.getBoundingClientRect();
        const small = box.width < 640; // on phones a badge over the words would hide them
        pills.forEach((pl, i) => {
          if (pl.wi < 0) return;
          const w = pl.el.offsetWidth;
          const h = pl.el.offsetHeight;
          const half = w / 2;
          let x;
          let y;
          if (!small) {
            const r = wordRefs.current[pl.wi].getBoundingClientRect();
            x = gsap.utils.clamp(half + 4, box.width - half - 4, r.left - box.left + r.width * 0.55);
            y = r.top - box.top - r.height * 0.02;
          } else if (i === 0) {
            x = box.width - half - 6; // above the paragraph, right
            y = -h * 0.85;
          } else {
            // below the paragraph: second on the left, third on the right (or a row lower if too wide)
            const prev = pills[1].el.offsetWidth;
            const sameRow = prev + w + 20 <= box.width;
            x = i === 1 ? half + 6 : box.width - half - 6;
            y = box.height + h * (i === 2 && !sameRow ? 2.05 : 0.85);
          }
          gsap.set(pl.el, { x, y, xPercent: -50, yPercent: -50, transformOrigin: "50% 50%" });
        });
      };

      const target = (progress) =>
        gsap.utils.interpolate(-FRONT - 2, TOTAL + GLOW + TAIL + 1, gsap.utils.clamp(0, 1, progress / FINISH));

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        pills.forEach((pl) => gsap.set(pl.el, { opacity: 0, scale: 0.6, rotation: pl.tilt - 14 }));
        placePills();
        render();
        ScrollTrigger.create({
          trigger: wrap.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) =>
            gsap.to(s, { p: target(self.progress), duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: render }),
          onRefreshInit: placePills,
          onRefresh: (self) => {
            gsap.killTweensOf(s);
            s.p = target(self.progress);
            placePills();
            render();
          },
        });
      });

      // reduced motion: no scroll animation, everything is simply readable
      mm.add("(prefers-reduced-motion: reduce)", () => {
        s.p = TOTAL + GLOW + TAIL + 1;
        placePills();
        render();
        pills.forEach((pl) => gsap.set(pl.el, { opacity: 1, scale: 1, rotation: pl.tilt }));
      });
    },
    { scope: wrap }
  );

  return (
    // the tall wrapper is the scroll distance; the inner block stays pinned on screen (CSS sticky)
    <section ref={wrap} className={`${font.className} relative h-[280svh] motion-reduce:h-auto md:h-[320svh]`} style={{ background: BG }}>
      <div className="sticky top-0 flex h-svh items-center justify-center px-5 motion-reduce:static md:px-10">
        <div className="flex w-full max-w-[min(94vw,88rem)] flex-col items-center">
          <p className="text-[0.8rem] font-semibold uppercase tracking-wide text-[#0b0b0b] md:text-base">{EYEBROW}</p>

          <div ref={body} className="relative mt-11 md:mt-12">
            {/* readable copy for screen readers; the animated copy below is hidden from them */}
            <p className="sr-only">{TEXT}</p>
            <p
              aria-hidden="true"
              className="text-pretty text-center font-semibold leading-[1.08] tracking-[-0.045em] text-[length:clamp(1.75rem,8.4vw,3.4rem)] md:text-[length:clamp(2.6rem,5.2vw,7rem)]"
            >
              {WORDS.map(({ w, start }, wi) => (
                <span key={wi}>
                  <span ref={(el) => (wordRefs.current[wi] = el)} className="whitespace-nowrap">
                    {[...w].map((ch, ci) => (
                      <span key={ci} data-i={start + ci} className="inline-block origin-[50%_78%]" style={{ color: AHEAD_CSS }}>
                        {ch}
                      </span>
                    ))}
                  </span>
                  {wi < WORDS.length - 1 ? " " : ""}
                </span>
              ))}
            </p>

            {PILLS.map((p, i) => (
              <span
                key={p.text}
                ref={(el) => (pillRefs.current[i] = el)}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-[#ff5400] px-[1.1em] py-[0.55em] text-[length:clamp(0.68rem,1.35vw,1.3rem)] font-semibold tracking-tight text-white opacity-0 shadow-[0_14px_30px_-12px_rgba(255,84,0,.7)]"
              >
                {p.text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}