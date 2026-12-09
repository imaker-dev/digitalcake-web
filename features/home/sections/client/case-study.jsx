'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- data (single source of truth) ---------- */
// image: optional path (e.g. '/cases/nike.jpg'). Without it the gradient is shown.
const CASES = [
  {
    id: 'nike',
    title: 'Build projects in our simulated world.',
    description: 'Ship real work inside a company-grade environment.',
    company: 'Nike',
    role: 'AI ENGINEER',
    headline: 'Build a help search that understands what people mean',
    tags: ['Claude', 'Supabase', 'Vercel'],
    image: null,
    gradient: 'from-orange-400 via-rose-400 to-amber-300',
  },
  {
    id: 'spotify',
    title: 'Work with real tools and real teammates.',
    description: 'Collaborate the way product teams actually do.',
    company: 'Spotify',
    role: 'FRONTEND ENGINEER',
    headline: 'Design a playlist builder that feels instant',
    tags: ['React', 'Next.js', 'Tailwind'],
    image: null,
    gradient: 'from-emerald-400 via-teal-400 to-cyan-300',
  },
  {
    id: 'stripe',
    title: 'Get feedback that makes you better.',
    description: 'Reviews, mentors and measurable progress.',
    company: 'Stripe',
    role: 'FULL-STACK ENGINEER',
    headline: 'Create a checkout flow that converts',
    tags: ['Node', 'Postgres', 'Stripe'],
    image: null,
    gradient: 'from-indigo-400 via-violet-400 to-fuchsia-300',
  },
  {
    id: 'notion',
    title: 'Graduate with proof of work.',
    description: 'A portfolio hiring managers can actually verify.',
    company: 'Notion',
    role: 'PRODUCT ENGINEER',
    headline: 'Ship a workspace search people love',
    tags: ['TypeScript', 'Redis', 'Vercel'],
    image: null,
    gradient: 'from-slate-400 via-zinc-400 to-stone-300',
  },
];

const INK = '#0f172a';
const TRACK = '#e2e8f0';
const NODE_BORDER = '#cbd5e1';
const BG = '#f8f9fb';

/* ---------- card ---------- */
function CaseCard({ item }) {
  return (
    <article
      data-card
      className="rounded-3xl bg-white p-2 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.28)] ring-1 ring-black/5"
    >
      <div
        className={`relative aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-gradient-to-br ${item.gradient}`}
      >
        {item.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.company}
            loading="lazy"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-900 shadow-sm">
          {item.company}
        </span>
      </div>

      <div className="px-5 pb-6 pt-5 text-center">
        <p className="text-[11px] font-medium tracking-[0.18em] text-slate-500">
          {item.role}
        </p>
        <h4 className="mx-auto mt-2 max-w-xs text-lg font-medium leading-snug text-slate-900">
          {item.headline}
        </h4>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

/* ---------- one step: text + card, sides alternate ---------- */
function Step({ item, index }) {
  const flip = index % 2 === 1; // odd → card on the LEFT, text on the right

  return (
    <div
      data-step
      className="relative grid items-start gap-6 py-12 pl-10 md:grid-cols-2 md:items-center md:gap-x-32 md:py-24 md:pl-0"
    >
      {/* text cell (also the anchor the line's dot aligns to) */}
      <div
        data-cell
        className={`${flip ? 'md:order-2 md:text-left' : 'md:order-1 md:text-right'}`}
      >
        <div data-text>
          <span className="text-sm font-medium tracking-widest text-slate-400">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-2 text-3xl font-medium leading-[1.1] tracking-tight text-slate-900 md:text-4xl lg:text-[2.6rem]">
            {item.title}
          </h3>
          <p className="mt-3 text-base text-slate-500">{item.description}</p>
        </div>
      </div>

      {/* card cell */}
      <div className={flip ? 'md:order-1' : 'md:order-2'}>
        <CaseCard item={item} />
      </div>
    </div>
  );
}

/* ---------- section ---------- */
export default function CaseStudy() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const { reduce } = ctx.conditions;

          const container = root.current.querySelector('[data-container]');
          const trackPath = root.current.querySelector('[data-track-path]');
          const progressPath = root.current.querySelector('[data-progress-path]');
          const dots = gsap.utils.toArray('[data-dot]', container);
          const steps = gsap.utils.toArray('[data-step]', container).map((el, i) => ({
            el,
            cell: el.querySelector('[data-cell]'),
            text: el.querySelector('[data-text]'),
            card: el.querySelector('[data-card]'),
            dot: dots[i],
            len: 0,
          }));

          const active = steps.map(() => false);
          let tween = null;
          let total = 0;
          let first = true;

          /* -- show / hide one step (dot + text + card) -- */
          const setActive = (i, on, instant = false) => {
            const s = steps[i];
            const dur = instant ? 0 : 1;
            gsap.to(s.dot, {
              scale: on ? 1.35 : 1,
              backgroundColor: on ? INK : BG,
              borderColor: on ? INK : NODE_BORDER,
              duration: 0.35 * dur,
              overwrite: 'auto',
            });
            gsap.to(s.text, {
              opacity: on ? 1 : 0,
              y: on ? 0 : 36,
              duration: 0.7 * dur,
              ease: 'power3.out',
              overwrite: 'auto',
            });
            gsap.to(s.card, {
              opacity: on ? 1 : 0,
              y: on ? 0 : 48,
              scale: on ? 1 : 0.96,
              duration: 0.8 * dur,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          };

          /* -- measure DOM → build the curved path + place the dots -- */
          const layout = () => {
            const desktop = window.matchMedia('(min-width: 768px)').matches;
            const width = container.clientWidth;
            const spineX = desktop ? width / 2 : 12;
            const sway = desktop ? 28 : 0; // how far the line swings left/right

            const pts = steps.map((s, i) => {
              // offsetTop-based, so GSAP transforms on children never skew it
              const y = desktop
                ? s.el.offsetTop + s.cell.offsetTop + s.cell.offsetHeight / 2
                : s.el.offsetTop + s.cell.offsetTop + 14;
              return { x: spineX + (i % 2 === 0 ? -sway : sway), y };
            });

            let d = `M ${spineX} 0`;
            let px = spineX;
            let py = 0;
            pts.forEach((p) => {
              const m = (py + p.y) / 2;
              d += ` C ${px} ${m}, ${p.x} ${m}, ${p.x} ${p.y}`;
              px = p.x;
              py = p.y;
            });

            trackPath.setAttribute('d', d);
            progressPath.setAttribute('d', d);
            total = progressPath.getTotalLength();

            // y is monotonic along the path → binary search the length of each dot
            const lenAtY = (y) => {
              let lo = 0;
              let hi = total;
              for (let k = 0; k < 24; k++) {
                const mid = (lo + hi) / 2;
                if (progressPath.getPointAtLength(mid).y < y) lo = mid;
                else hi = mid;
              }
              return hi;
            };

            steps.forEach((s, i) => {
              s.len = lenAtY(pts[i].y);
              gsap.set(s.dot, { x: pts[i].x, y: pts[i].y, xPercent: -50, yPercent: -50 });
            });
          };

          const update = () => {
            const drawn = (tween ? tween.progress() : 1) * total;
            steps.forEach((s, i) => {
              const on = drawn >= s.len - 40;
              if (on !== active[i]) {
                active[i] = on;
                setActive(i, on);
              }
            });
          };

          const build = () => {
            if (tween) {
              tween.scrollTrigger?.kill();
              tween.kill();
              tween = null;
            }

            layout();

            if (reduce) {
              // static, fully drawn
              gsap.set(progressPath, { strokeDasharray: total, strokeDashoffset: 0 });
              steps.forEach((_, i) => {
                active[i] = true;
                setActive(i, true, true);
              });
              return;
            }

            if (first) {
              first = false;
              steps.forEach((s) => {
                gsap.set(s.text, { opacity: 0, y: 36 });
                gsap.set(s.card, { opacity: 0, y: 48, scale: 0.96 });
              });
            }

            gsap.set(progressPath, { strokeDasharray: total, strokeDashoffset: total });
            tween = gsap.to(progressPath, {
              strokeDashoffset: 0,
              ease: 'none',
              onUpdate: update,
              scrollTrigger: {
                trigger: container,
                start: 'top 60%',
                end: 'bottom 70%',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });
            update();
          };

          build();

          // rebuild when layout changes (resize, images loading, fonts)
          let raf = 0;
          let lastW = container.clientWidth;
          let lastH = container.clientHeight;
          const ro = new ResizeObserver(() => {
            const w = container.clientWidth;
            const h = container.clientHeight;
            if (w === lastW && h === lastH) return;
            lastW = w;
            lastH = h;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(build);
          });
          ro.observe(container);

          return () => {
            cancelAnimationFrame(raf);
            ro.disconnect();
            if (tween) {
              tween.scrollTrigger?.kill();
              tween.kill();
            }
          };
        }
      );

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      className="relative overflow-x-clip bg-[#f8f9fb] px-6 py-24 text-slate-900 md:py-32"
    >
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-4xl font-medium tracking-tight md:text-6xl">
          Learn the job by doing it.
        </h2>
      </div>

      <div data-container className="relative mx-auto mt-20 max-w-6xl md:mt-28">
        {/* line */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            data-track-path
            fill="none"
            stroke={TRACK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            data-progress-path
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>

        {/* dots (positioned by JS) */}
        {CASES.map((c) => (
          <span
            key={c.id}
            data-dot
            aria-hidden="true"
            className="absolute left-0 top-0 z-10 h-4 w-4 rounded-full border-2 border-slate-300 bg-[#f8f9fb]"
          />
        ))}

        {CASES.map((c, i) => (
          <Step key={c.id} item={c} index={i} />
        ))}
      </div>
    </section>
  );
}