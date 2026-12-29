"use client";

import { useRef, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import PageWrapper from "@/features/layout/page-wrapper";
import { Eyebrow } from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- CONTENT ---------- */

const EYEBROW = "Create. Connect. Convert. Grow.";

const TEXT =
  "Digital Cake is a creative and marketing agency that turns ideas into brand experiences. We mix strategy, design, content, technology and performance marketing to help businesses get noticed, engage people and grow measurably.";

// words per line on desktop. Update if the text changes.
// Phones wrap naturally, so every line has the same text size
const DESKTOP_LINES = [7, 6, 5, 4, 6, 5];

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

const mix = (a, b, t) => css(a.map((v, i) => Math.round(v + (b[i] - v) * t)));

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
const toLines = (counts) => {
  let from = 0;
  return counts.map((count, i) => {
    const to = i === counts.length - 1 ? WORDS.length : from + count;
    const line = [from, to];
    from = to;
    return line;
  });
};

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

/* ---------- PHONE LINE BREAKING ---------- */

// Picks the line breaks that keep word spacing most even (all values in em).
// Each line shares its leftover space between the word gaps and the letters.
const breakLines = (widths, space, width) => {
  const n = widths.length;
  const best = new Array(n + 1).fill(null);
  best[n] = { cost: 0, lines: [] };

  for (let i = n - 1; i >= 0; i--) {
    let used = 0;
    let chars = 0;
    for (let j = i; j < n; j++) {
      used += widths[j];
      chars += WORDS[j].w.length;
      const gaps = j - i;
      const slack = width - used - gaps * space;
      if (slack < -gaps * 0.08 - chars * 0.02) break;
      if (!gaps || !best[j + 1]) continue;

      const letter = gsap.utils.clamp(
        -0.02,
        0.045,
        (0.35 * slack) / (gaps + 0.35 * chars),
      );
      const extra = (slack - letter * chars) / gaps;
      const gap = space + extra;
      if (gap < 0.14) continue;

      const cost =
        best[j + 1].cost + (extra / 0.1) ** 4 + (letter / 0.025) ** 2;
      if (!best[i] || cost < best[i].cost) {
        const line = { from: i, to: j, extra, letter, gap };
        best[i] = { cost, lines: [line, ...best[j + 1].lines] };
      }
    }
  }
  return best[0]?.lines;
};

/* ---------- SCREEN SIZE ---------- */

const PHONE = "(max-width: 767px)";

const watchPhone = (onChange) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/* ---------- COMPONENT ---------- */

export default function AboutReveal() {
  const wrap = useRef(null);
  const pin = useRef(null);
  const eyebrow = useRef(null);
  const body = useRef(null);
  const pillRefs = useRef([]);
  const wordRefs = useRef([]);

  const phone = useSyncExternalStore(
    watchPhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  const lines = phone ? [[0, WORDS.length]] : toLines(DESKTOP_LINES);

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

      // desktop: stretch each line to the same width
      // phones: one size for all text, as large as the screen height allows
      const fitLines = () => {
        const rows = [...body.current.querySelectorAll("[data-line]")];
        const text = body.current.querySelector("[data-text]");
        rows.forEach((l) => (l.style.fontSize = ""));
        text.style.fontSize = "";
        const words = wordRefs.current.slice(0, WORDS.length);
        words.forEach((w) => {
          w.style.marginRight = "";
          w.style.letterSpacing = "";
        });

        const width = body.current.clientWidth;

        if (!phone) {
          rows.forEach((l) => {
            const base = parseFloat(getComputedStyle(l).fontSize);
            l.style.fontSize = `${(base * width) / l.offsetWidth}px`;
          });
          return;
        }

        // space left after the navbar, eyebrow and badges
        const pad = getComputedStyle(pin.current);
        const gaps = getComputedStyle(body.current);
        const room =
          pin.current.clientHeight -
          parseFloat(pad.paddingTop) -
          parseFloat(pad.paddingBottom) -
          eyebrow.current.offsetHeight -
          parseFloat(gaps.marginTop) -
          parseFloat(gaps.marginBottom);

        // measure every word once, in em, so any size can be tested
        const base = parseFloat(getComputedStyle(text).fontSize);
        const rects = words.map((w) => w.getBoundingClientRect());
        const widths = rects.map((r) => r.width / base);
        const space = (rects[1].left - rects[0].right) / base;

        // try line lengths from short (big text) to long (small text).
        // The size is worked out from the length, so lines always fill the width
        let choice = null;
        for (let em = (width - 1) / 54; em <= (width - 1) / 16; em += 0.1) {
          const size = (width - 1) / em;
          const lines = breakLines(widths, space, em);
          if (!lines || lines.length * 1.05 * size > room) continue;
          const widest = Math.max(...lines.map((l) => l.gap));
          // bigger text wins; a slightly loose line costs far less than tiny text
          const score = size - Math.max(0, widest - 0.5) * 20;
          if (!choice || score > choice.score) {
            choice = { size, lines, score };
          }
        }
        if (!choice) return;

        text.style.fontSize = `${choice.size}px`;
        choice.lines.forEach(({ from, to, extra, letter }) => {
          for (let k = from; k <= to; k++) {
            words[k].style.letterSpacing = `${-0.045 + letter}em`;
            words[k].style.marginRight = k < to ? `${extra}em` : "0px";
          }
        });
      };

      /* ---------- BADGE POSITIONING ---------- */

      const placePills = () => {
        fitLines();

        const box = body.current.getBoundingClientRect();

        pills.forEach((pl, i) => {
          if (pl.wi < 0) return;

          const w = pl.el.offsetWidth;
          const half = w / 2;
          let x;
          let y;

          const r = wordRefs.current[pl.wi].getBoundingClientRect();
          x = gsap.utils.clamp(
            half + 4,
            box.width - half - 4,
            r.left - box.left + r.width * 0.55,
          );
          y = r.top - box.top - r.height * 0.02;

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
    { scope: wrap, dependencies: [phone], revertOnUpdate: true },
  );

  /* ---------- JSX ---------- */

  return (
    <PageWrapper
      className="bg-tertiary-50"
      containerWidth="w-full"
      paddingX="px-3 md:px-6 lg:px-8"
    >
      <div
        ref={wrap}
        className="relative h-[280svh] motion-reduce:h-auto md:h-[320svh]"
      >
        {/* top padding on phones keeps the text clear of the logo and menu button */}
        <div
          ref={pin}
          className="sticky top-0 flex h-svh items-center justify-center pb-2 pt-22 motion-reduce:static md:pb-0 md:pt-0"
        >
          <div className="flex w-full min-w-0 flex-col items-center">
            <div ref={eyebrow} className="flex justify-center text-center">
              <Eyebrow>{EYEBROW}</Eyebrow>
            </div>

            <div
              ref={body}
              className="relative mb-1 mt-7 w-full md:container md:mx-auto md:mb-0 md:mt-12"
            >
              <p className="sr-only">{TEXT}</p>

              {/* the key rebuilds the letters when the line breaks change */}
              <p
                key={phone ? "phone" : "desktop"}
                aria-hidden="true"
                data-text
                className="text-center font-semibold leading-[1.05] tracking-[-0.045em] text-[length:clamp(1.5rem,7.6vw,3.4rem)] md:text-[length:4rem]"
              >
                {lines.map(([from, to]) => (
                  <span
                    key={from}
                    data-line
                    className="block text-left tracking-[-0.045em] md:mx-auto md:table md:whitespace-nowrap"
                  >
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
                  className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-secondary-500 px-[1.1em] py-[0.55em] text-[length:clamp(0.72rem,1.35vw,1.3rem)] font-semibold tracking-tight text-primary-950 opacity-0 shadow-lg shadow-primary-500/20"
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
