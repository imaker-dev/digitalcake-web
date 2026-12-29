"use client";

/*
  SectionHeader
  -------------
  theme        : "light" (default) or "dark" (for dark / deep-colour backgrounds)
  eyebrow      : small label with the sparkle
  title        : the complete sentence
  highlight    : the whole words of `title` to colour with the accent
  description  : optional paragraph
  action       : optional node: a button, a link or a whole <div>
  align        : "start" (default) or "center"
  titleMaxWidth: where the title wraps, in em. "none" = no limit
  as           : heading tag, default "h2"
  animate      : reveal on scroll, default true (off for reduced-motion users)
  className / titleClassName / descriptionClassName : optional extra classes
  highlightClassName : replaces the accent colour
*/

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* all theme colours live here */
const THEMES = {
  light: {
    title: "text-primary-500",
    accent: "text-secondary-500",
    muted: "text-primary-500/80",
  },
  dark: {
    title: "text-tertiary-50",
    accent: "text-secondary-400",
    muted: "text-tertiary-50/80",
  },
};

function Sparkle({ className }) {
  return (
    <svg
      data-sparkle
      viewBox="0 0 24 24"
      className={`h-[.85em] w-[.85em] shrink-0 fill-current ${className}`}
      aria-hidden="true"
    >
      <path d="M12 0c.8 6.2 5.8 11.2 12 12-6.2.8-11.2 5.8-12 12-.8-6.2-5.8-11.2-12-12C6.2 11.2 11.2 6.2 12 0z" />
    </svg>
  );
}

/* Each word sits in its own mask, so it can slide up into view. */
function RevealTitle({ title, highlight, accent }) {
  const from = highlight ? title.indexOf(highlight) : -1;
  const to = from + (highlight?.length ?? 0);
  const words = [...title.matchAll(/\S+/g)];

  return (
    <>
      <span className="sr-only">{title}</span>
      <span aria-hidden="true">
        {words.map((match, i) => {
          const marked = from !== -1 && match.index >= from && match.index < to;
          return (
            <span key={match.index}>
              {i > 0 && " "}
              <span className="-mb-[.1em] inline-block overflow-hidden pb-[.1em] align-top">
                <span
                  data-word
                  className={`inline-block ${marked ? accent : ""}`}
                >
                  {match[0]}
                </span>
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}

/*
  Eyebrow: also works on its own.
  <Eyebrow theme="dark">Case studies</Eyebrow>
*/
export function Eyebrow({
  children,
  theme = "light",
  animate = true,
  className = "",
  accentClassName,
}) {
  const root = useRef(null);
  const colors = THEMES[theme] ?? THEMES.light;

  useGSAP(
    () => {
      if (!animate) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "expo.out", duration: 1 },
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
        tl.from(root.current, { autoAlpha: 0, y: 16 }).from(
          root.current.querySelector("[data-sparkle]"),
          { scale: 0, rotation: -180, transformOrigin: "50% 50%" },
          0,
        );
      });
    },
    { scope: root, dependencies: [animate], revertOnUpdate: true },
  );

  return (
    <span
      ref={root}
      data-eyebrow
      className={`inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[.2em] ${colors.muted} ${className}`}
    >
      <Sparkle className={accentClassName ?? colors.accent} />
      {children}
    </span>
  );
}

export default function SectionHeader({
  theme = "light",
  eyebrow,
  title,
  highlight,
  description,
  action,
  align = "start",
  titleMaxWidth,
  as: Heading = "h2",
  animate = true,
  className = "",
  titleClassName = "",
  descriptionClassName = "",
  highlightClassName,
}) {
  const root = useRef(null);
  const colors = THEMES[theme] ?? THEMES.light;
  const accent = highlightClassName ?? colors.accent;

  const hasAside = Boolean(description || action);
  const actionOnly = Boolean(action) && !description;
  const isCenter = align === "center";
  const split = hasAside && !isCenter; // two columns only for left-aligned headers
  const maxW = titleMaxWidth ?? (isCenter ? "15em" : "17em");

  useGSAP(
    () => {
      if (!animate) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({
          defaults: { ease: "expo.out", duration: 1 },
          scrollTrigger: { trigger: root.current, start: "top 82%", once: true },
        });

        if (q("[data-eyebrow]").length) {
          tl.from(q("[data-eyebrow]"), { autoAlpha: 0, y: 16 }, 0).from(
            q("[data-sparkle]"),
            { scale: 0, rotation: -180, transformOrigin: "50% 50%" },
            0,
          );
        }

        tl.from(q("[data-word]"), { yPercent: 115, stagger: 0.06 }, 0.1);

        if (q("[data-fade]").length) {
          tl.from(
            q("[data-fade]"),
            { autoAlpha: 0, y: 24, stagger: 0.12 },
            0.45,
          );
        }
      });
    },
    { scope: root, dependencies: [title, highlight, animate], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      className={`relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-4 ${
        isCenter ? "items-center text-center lg:gap-5" : ""
      } ${split ? "lg:grid lg:grid-cols-[fit-content(38rem)_minmax(0,30rem)] lg:items-end lg:gap-x-16" : ""} ${className}`}
    >
      {/* left: eyebrow + title */}
      <div className={`min-w-0 ${isCenter ? "flex flex-col items-center" : ""}`}>
        {eyebrow && (
          <Eyebrow theme={theme} animate={false} accentClassName={accent}>
            {eyebrow}
          </Eyebrow>
        )}

        <Heading
          style={{ maxWidth: maxW }}
          className={`${eyebrow ? "mt-4" : ""} text-balance text-[length:clamp(1.9rem,8vw,2.25rem)] font-extrabold uppercase leading-[1.05] tracking-tight md:text-[length:clamp(2.5rem,3.8vw,4rem)] ${colors.title} ${titleClassName}`}
        >
          <RevealTitle title={title} highlight={highlight} accent={accent} />
        </Heading>
      </div>

      {/* right (desktop) / below (mobile): description + action */}
      {hasAside && (
        <div
          className={`flex flex-col gap-6 ${
            isCenter
              ? "max-w-[42rem] items-center"
              : `items-start lg:pb-2 ${actionOnly ? "lg:items-end" : ""}`
          }`}
        >
          {description && (
            <p
              data-fade
              className={`text-[length:clamp(1rem,1.15vw,1.2rem)] font-normal leading-[1.75] ${colors.muted} ${descriptionClassName}`}
            >
              {description}
            </p>
          )}
          {action && <div data-fade>{action}</div>}
        </div>
      )}
    </div>
  );
}