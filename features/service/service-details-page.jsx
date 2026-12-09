"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- theme (matches the rest of the site) ---------- */
const THEME = {
  page: "#fbf1ec",
};

/* ---------- content (single source of truth) ----------
   image: optional path, e.g. '/services/branding.jpg'. Without it the gradient is shown. */
const SERVICES = [
  {
    id: "branding",
    title: "Brands people remember",
    text: "Identity systems that look sharp everywhere they show up.",
    tags: ["Logo", "Visual identity", "Brand guidelines"],
    gradient: ["#7a3b46", "#d27c88"],
    image: null,
    href: "#",
  },
  {
    id: "design",
    title: "Interfaces that feel effortless",
    text: "Clear, modern UI/UX designed around how people actually use it.",
    tags: ["UI design", "UX research", "Prototyping"],
    gradient: ["#4b3340", "#b58aa2"],
    image: null,
    href: "#",
  },
  {
    id: "web",
    title: "Websites built to perform",
    text: "Fast, responsive and animated, from landing pages to full platforms.",
    tags: ["Next.js", "Web apps", "E-commerce"],
    gradient: ["#5b3a36", "#d29a85"],
    image: null,
    href: "#",
  },
  {
    id: "marketing",
    title: "Growth that you can measure",
    text: "Campaigns and content that turn attention into customers.",
    tags: ["Social media", "SEO", "Performance ads"],
    gradient: ["#3b2427", "#b4606d"],
    image: null,
    href: "#",
  },
  {
    id: "motion",
    title: "Motion that tells the story",
    text: "Short-form video and animation that makes your brand move.",
    tags: ["Animation", "Video", "3D"],
    gradient: ["#6b4a5e", "#e0a3ae"],
    image: null,
    href: "#",
  },
];

/* ---------- one card (all cards sit on top of each other inside the stage) ---------- */
function ServiceCard({ item, index, total }) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <li data-item className="absolute inset-0 will-change-transform">
      <article
        data-card
        className="relative isolate h-full overflow-hidden rounded-[1.75rem] text-white shadow-[0_30px_70px_-30px_rgba(59,36,39,0.6)] sm:rounded-[2.25rem]"
        style={{ background: item.gradient[0] }}
      >
        {/* background (image or brand gradient), oversized so it can parallax */}
        <div
          data-bg
          className="absolute inset-x-0 -inset-y-[8%]"
          style={{
            background: `linear-gradient(135deg, ${item.gradient[0]}, ${item.gradient[1]})`,
          }}
        >
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt=""
              draggable={false}
              className="h-full w-full object-cover"
            />
          ) : (
            <div aria-hidden="true">
              <div className="absolute -right-16 top-[12%] h-72 w-72 rounded-full bg-white/20 blur-3xl sm:h-96 sm:w-96" />
              <div className="absolute -left-20 bottom-[10%] h-64 w-64 rounded-full bg-black/20 blur-3xl" />
              {/* pixel motif from the brand */}
              <span className="absolute right-[26%] top-[26%] block h-5 w-5 bg-white/25 sm:h-7 sm:w-7" />
              <span className="absolute right-[17%] top-[19%] block h-6 w-6 bg-white/30 sm:h-8 sm:w-8" />
              <span className="absolute right-[8%] top-[11%] block h-7 w-7 bg-white/35 sm:h-10 sm:w-10" />
            </div>
          )}
        </div>

        {/* legibility gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        {/* top row */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-8 lg:p-10">
          <span
            data-copy
            className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium tracking-[0.18em] ring-1 ring-white/25 backdrop-blur"
          >
            {number} / {String(total).padStart(2, "0")}
          </span>

          <a
            data-copy
            href={item.href}
            aria-label={`Learn more about ${item.title}`}
            className="group flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#3b2427] shadow-lg transition-transform duration-300 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-12 sm:w-12"
          >
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 14 14 6M7 6h7v7" />
            </svg>
          </a>
        </div>

        {/* bottom copy */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:p-12">
          <h2
            data-copy
            className="max-w-[16ch] text-[clamp(1.9rem,7.2vw,3.9rem)] font-extrabold uppercase leading-[0.95] tracking-tight sm:max-w-[20ch]"
          >
            {item.title}
          </h2>
          <p
            data-copy
            className="mt-3 max-w-md text-base font-medium leading-snug text-white/85 sm:mt-4 sm:text-lg"
          >
            {item.text}
          </p>
          <ul data-copy className="mt-5 flex flex-wrap gap-2 sm:mt-6">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium ring-1 ring-white/25 backdrop-blur sm:text-sm"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>

        {/* darkens as the next card slides over it */}
        <div
          data-dim
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#1a0f11] opacity-0"
        />
      </article>
    </li>
  );
}

/* ---------- page ---------- */
export default function ServiceDetailsPage() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      /* --- normal motion: pin the stage, scroll drives each card in --- */
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (ctx) => {
          const { desktop } = ctx.conditions;

          const stage = root.current.querySelector("[data-stage]");
          const items = gsap.utils.toArray("[data-item]");
          const n = items.length;

          // everything except the first card waits below the screen
          gsap.set(items.slice(1), { yPercent: 108 });

          // first card fades up on load
          gsap.from(items[0].querySelector("[data-card]"), {
            y: 40,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
          });
          gsap.from(items[0].querySelectorAll("[data-copy]"), {
            y: 28,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.08,
            delay: 0.25,
          });

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () => `+=${(n - 1) * window.innerHeight}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });

          items.forEach((item, i) => {
            if (i === 0) return;
            const prev = items[i - 1];
            const at = i - 1; // each card takes one "unit" of the timeline
            const dir = i % 2 === 1 ? -1 : 1;

            // new card slides up over the previous one
            tl.to(item, { yPercent: 0, duration: 1, ease: "power2.inOut" }, at);

            // its background drifts for depth
            tl.fromTo(
              item.querySelector("[data-bg]"),
              { yPercent: 6 },
              { yPercent: -6, duration: 1 },
              at,
            );

            // the previous card recedes: shrinks, tilts, dims
            tl.to(
              prev,
              {
                scale: desktop ? 0.93 : 0.94,
                rotation: dir * (desktop ? 2.2 : 1.8),
                yPercent: -2,
                duration: 1,
              },
              at,
            );
            tl.to(
              prev.querySelector("[data-dim]"),
              { opacity: 0.55, duration: 1 },
              at,
            );

            // new card's text rises in once it is mostly on screen
            tl.from(
              item.querySelectorAll("[data-copy]"),
              {
                y: 30,
                opacity: 0,
                duration: 0.5,
                stagger: 0.06,
                ease: "power2.out",
              },
              at + 0.5,
            );
          });
        },
      );

      /* --- reduced motion: a plain vertical list, no pinning --- */
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-stage]", { height: "auto" });
        gsap.set("[data-list]", { height: "auto" });
        gsap.set("[data-item]", {
          position: "relative",
          height: "74svh",
          marginBottom: 16,
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <main
      ref={root}
      className="overflow-x-clip"
      style={{ backgroundColor: THEME.page }}
    >
      {/* --nav = space kept free for your fixed navbar */}
      <section
        data-stage
        aria-label="Our services"
        className="relative h-[100svh] [--nav:4.5rem] lg:[--nav:6rem]"
      >
        <div className="mx-auto h-full container px-4 pb-4 pt-[var(--nav)] sm:px-6 sm:pb-6">
          <ul data-list className="relative h-full">
            {SERVICES.map((s, i) => (
              <ServiceCard
                key={s.id}
                item={s}
                index={i}
                total={SERVICES.length}
              />
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}