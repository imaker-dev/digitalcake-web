"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- CONTENT ---------- */

const EYEBROW = "Create. Connect. Convert. Grow.";

const TEXT =
  "Digital Cake is a creative and marketing agency that turns ideas into brand experiences. We mix strategy, design, content, technology and performance marketing to help businesses get noticed, engage people and grow measurably.";

// words per line on desktop. Update these if the text changes
const WORDS_PER_LINE = [7, 6, 5, 4, 6, 5];

const PILLS = [
  { after: "experiences", text: "All under one roof", tilt: -7 },
  { after: "technology", text: "Detail lovers", tilt: 6 },
  { after: "measurably", text: "Built around your goals", tilt: -5 },
];

/* ---------- THEME COLORS ---------- */

const AHEAD = [220, 217, 216]; // primary-200
const HOT = [213, 153, 153]; // secondary-500
const READ = [81, 63, 58]; // primary-500

/* ---------- ANIMATION SETTINGS ---------- */

const FRONT = 5;
const GLOW = 11;
const TAIL = 7;
const LIFT = 0.12;
const WOBBLE = 2;
const FINISH = 0.86;

/* ---------- HELPERS ---------- */

const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

const mix = (a, b, t) =>
  css(a.map((v, i) => Math.round(v + (b[i] - v) * t)));

const AHEAD_CSS = css(AHEAD);
const HOT_CSS = css(HOT);
const READ_CSS = css(READ);

// words with their global character index
const WORDS = (() => {
  let n = 0;
  return TEXT.split(" ").map((w) => {
    const start = n;
    n += w.length + 1;
    return { w, start };
  });
})();

// [first word, last word + 1] for each line
const LINES = (() => {
  let from = 0;
  return WORDS_PER_LINE.map((count, i) => {
    const to = i === WORDS_PER_LINE.length - 1 ? WORDS.length : from + count;
    const line = [from, to];
    from = to;
    return line;
  });
})();

const TOTAL = TEXT.length + 1;
const END = TOTAL + GLOW + TAIL + 1;

const smooth = (t) => t * t * (3 - 2 * t);

const bumpAt = (d) => {
  if (d >= FRONT || d <= -(GLOW + TAIL)) return 0;
  if (d >= 0) return 1 - smooth(d / FRONT);
  if (d >= -GLOW) return 1;
  return 1 - smooth((-d - GLOW) / TAIL);
};

const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const clean = (w) => w.toLowerCase().replace(/[^a-z0-9’']/g, "");

/* ---------- COMPONENT ---------- */

export default function AboutReveal() {
  const wrap = useRef(null);
  const body = useRef(null);
  const pillRefs = useRef([]);
  const wordRefs = useRef([]);

  useGSAP(
    () => {
      let alive = true;
      const letters = [...body.current.querySelectorAll("[data-i]")];
      const idx = letters.map((el) => Number(el.dataset.i));
      const cache = new Array(letters.length).fill("");
      const cacheT = new Array(letters.length).fill("");
      const tilt = idx.map((i) => (rnd(i) - 0.5) * 2 * WOBBLE);
      const s = { p: -FRONT - 2 };

      const pills = PILLS.map((p, i) => {
        const wi = WORDS.findIndex((w) => clean(w.w) === p.after);
        return {
          ...p,
          el: pillRefs.current[i],
          at: wi >= 0 ? WORDS[wi].start + WORDS[wi].w.length : 0,
          wi,
          shown: false,
        };
      });

      /* ---------- TEXT RENDER ---------- */

      const render = () => {
        const p = s.p;

        for (let k = 0; k < letters.length; k++) {
          const d = idx[k] - p;
          let c;
          let t = "";

          if (d >= FRONT) {
            c = AHEAD_CSS;
          } else if (d <= -(GLOW + TAIL)) {
            c = READ_CSS;
          } else {
            c =
              d >= 0
                ? mix(HOT, AHEAD, d / FRONT)
                : d >= -GLOW
                  ? HOT_CSS
                  : mix(HOT, READ, (-d - GLOW) / TAIL);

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

          gsap.to(pl.el, {
            opacity: on ? 1 : 0,
            scale: on ? 1 : 0.6,
            rotation: on ? pl.tilt : pl.tilt - 14,
            duration: on ? 0.7 : 0.3,
            ease: on ? "back.out(2.2)" : "power2.in",
            overwrite: true,
          });
        });
      };

      /* ---------- EVEN LEFT AND RIGHT EDGES ---------- */

      // size each line so it fills the width, keeping normal word spacing
      const fitLines = () => {
        const lines = body.current.querySelectorAll("[data-line]");
        lines.forEach((l) => (l.style.fontSize = ""));
        if (!window.matchMedia("(min-width: 768px)").matches) return;

        const width = body.current.clientWidth;
        lines.forEach((l) => {
          const base = parseFloat(getComputedStyle(l).fontSize);
          l.style.fontSize = `${(base * width) / l.offsetWidth}px`;
        });
      };

      /* ---------- BADGE POSITIONING ---------- */

      const placePills = () => {
        fitLines();

        const box = body.current.getBoundingClientRect();
        const small = box.width < 640;

        pills.forEach((pl, i) => {
          if (pl.wi < 0) return;

          const w = pl.el.offsetWidth;
          const h = pl.el.offsetHeight;
          const half = w / 2;
          let x;
          let y;

          if (!small) {
            const r = wordRefs.current[pl.wi].getBoundingClientRect();
            x = gsap.utils.clamp(
              half + 4,
              box.width - half - 4,
              r.left - box.left + r.width * 0.55,
            );
            y = r.top - box.top - r.height * 0.02;
          } else if (i === 0) {
            x = box.width - half - 6;
            y = -h * 0.85;
          } else {
            const sameRow = pills[1].el.offsetWidth + w + 20 <= box.width;
            x = i === 1 ? half + 6 : box.width - half - 6;
            y = box.height + h * (i === 2 && !sameRow ? 2.05 : 0.85);
          }

          gsap.set(pl.el, {
            x,
            y,
            xPercent: -50,
            yPercent: -50,
            transformOrigin: "50% 50%",
          });
        });
      };

      /* ---------- SCROLL ---------- */

      const target = (progress) =>
        gsap.utils.interpolate(
          -FRONT - 2,
          END,
          gsap.utils.clamp(0, 1, progress / FINISH),
        );

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        pills.forEach((pl) => {
          pl.shown = false;
          gsap.set(pl.el, { opacity: 0, scale: 0.6, rotation: pl.tilt - 14 });
        });

        placePills();
        render();

        const move = gsap.quickTo(s, "p", {
          duration: 0.9,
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
            s.p = v;
            placePills();
            render();
          },
        });
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        s.p = END;
        placePills();
        render();
        pills.forEach((pl) => {
          gsap.set(pl.el, { opacity: 1, scale: 1, rotation: pl.tilt });
        });
        window.addEventListener("resize", placePills);
        return () => window.removeEventListener("resize", placePills);
      });

      // line widths change once the web font arrives
      document.fonts.ready.then(() => {
        if (!alive) return;
        placePills();
        ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
      };
    },
    { scope: wrap },
  );

  /* ---------- JSX ---------- */

  return (
    <PageWrapper className="bg-[#F8F7F7]">
      <div ref={wrap} className="relative h-[280svh] motion-reduce:h-auto md:h-[320svh]">
        <div className="sticky top-0 flex h-svh items-center justify-center motion-reduce:static">
          <div className="flex w-full flex-col items-center">
          <p className="text-[0.8rem] font-semibold uppercase tracking-wide text-primary-500 md:text-base">
            {EYEBROW}
          </p>

          <div ref={body} className="relative mt-11 w-full md:mt-12">
            <p className="sr-only">{TEXT}</p>

            <p
              aria-hidden="true"
              className="text-center font-semibold leading-[1.08] tracking-[-0.045em] text-[length:clamp(1.75rem,8.4vw,3.4rem)] md:text-[length:4rem]"
            >
              {LINES.map(([from, to]) => (
<span key={from} data-line className="tracking-[-0.045em] md:mx-auto md:table md:whitespace-nowrap">
                  {WORDS.slice(from, to).map(({ w, start }, i) => (
                    <span key={start}>
                      <span
                        ref={(el) => {
                          wordRefs.current[from + i] = el;
                        }}
                        className="whitespace-nowrap"
                      >
                        {[...w].map((ch, ci) => (
                          <span
                            key={ci}
                            data-i={start + ci}
                            className="inline-block origin-[50%_78%]"
                            style={{ color: AHEAD_CSS }}
                          >
                            {ch}
                          </span>
                        ))}
                      </span>{" "}
                    </span>
                  ))}
                </span>
              ))}
            </p>

            {PILLS.map((p, i) => (
              <span
                key={p.text}
                ref={(el) => {
                  pillRefs.current[i] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-secondary-500 px-[1.1em] py-[0.55em] text-[length:clamp(0.68rem,1.35vw,1.3rem)] font-semibold tracking-tight text-primary-950 opacity-0 shadow-[0_14px_30px_-12px_rgba(81,63,58,0.25)]"
              >
                {p.text}
              </span>
            ))}
          </div>
        </div>
      </div>
      </div>
    </PageWrapper>
  );
}