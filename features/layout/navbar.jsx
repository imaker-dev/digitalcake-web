"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Syne } from "next/font/google";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG } from "../../config/site";
const syne = Syne({ subsets: ["latin"], weight: ["400", "600", "700", "800"] });

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#513f3a]";

// cursor-following spotlight inside the menu cards
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/**
 * Logo + menu button (top bar) and the fullscreen menu.
 * Fixed to the top of the page, so you can render it once in app/layout.jsx
 * and remove it from the hero.
 */

const MENU = [
  ["Projects", "#work", "Selected work and case studies"],
  ["Services", "#services", "Design, build and launch"],
  ["Threads", "#threads", "Notes, ideas and experiments"],
  ["Say Hello", "#contact", "Start a project with us"],
  ["About", "#about", "The people behind the pixels"],
  ["Career", "#career", "Experience and resume"],
];

const ext = (href) =>
  href.startsWith("http")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

const Svg = ({ children, size = 20 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const SOCIALS = [
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/", // add your handle
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: "Instagram",
    href: "https://instagram.com/", // add your handle
    icon: (
      <>
        <rect width="20" height="20" x="2" y="2" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </>
    ),
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/910000000000", // add your number, no + or spaces
    icon: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  },
  {
    label: "Call",
    href: "tel:+910000000000", // add your number
    icon: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    ),
  },
];

export default function NavbarMenu() {
  const bar = useRef(null);
  const [open, setOpen] = useState(false);
  const [hideLogo, setHideLogo] = useState(false);

  // Esc closes the menu, page scroll is locked while it is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // the logo slides away while scrolling down; the menu button always stays
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHideLogo(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(bar.current, {
        opacity: 0,
        y: -14,
        duration: 0.9,
        delay: 0.2,
        ease: "power3.out",
      });
    });
  });

  return (
    <div className={syne.className}>
      {/* top bar */}
      <header
        ref={bar}
        className="pointer-events-none fixed inset-x-5 top-5 z-50 flex items-center justify-between text-[#513f3a] lg:inset-x-14 lg:top-8"
      >
        <Link
          href="/"
          aria-label="Digital Cake, home"
          className={`pointer-events-auto transition-all duration-500 ${hideLogo && !open ? "-translate-y-16 opacity-0" : ""} ${focus}`}
        >
          <span className={`inline-flex items-center gap-2.5 `}>
            <img
              src={SITE_CONFIG.logo.horizontal}
              alt="Digital Cake"
              className="w-36 lg:w-44"
            />
          </span>
        </Link>

        {/* Icon-only menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className={`btn btn-layered btn-paper !size-12 !min-h-12 !rounded-full !p-0 lg:!size-14 lg:!min-h-14 pointer-events-auto ${focus}`}
        >
          <span aria-hidden="true" className="grid gap-[7px]">
            <span
              className={`h-[2px] w-6 rounded-full bg-primary-500 transition-transform duration-300 lg:w-7 ${
                open ? "translate-y-[4.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] w-6 rounded-full bg-primary-500 transition-transform duration-300 lg:w-7 ${
                open ? "-translate-y-[4.5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>

        {/* icon-only menu button */}
        {/* <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className={`group pointer-events-auto grid size-12 place-items-center rounded-full border border-[#513f3a] bg-[#fcf5ef]/80 shadow-[0_4px_0_0_#d59999] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d59999] hover:shadow-[0_6px_0_0_#513f3a] active:translate-y-[3px] active:shadow-[0_1px_0_0_#513f3a] lg:size-14 ${focus}`}
        >
          <span aria-hidden="true" className="grid gap-[7px]">
            <span
              className={`h-[2px] w-6 rounded-full bg-[#513f3a] transition-transform duration-300 lg:w-7 ${open ? "translate-y-[4.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-[2px] w-6 rounded-full bg-[#513f3a] transition-transform duration-300 lg:w-7 ${open ? "-translate-y-[4.5px] -rotate-45" : ""}`}
            />
          </span>
        </button> */}
      </header>

      {/* fullscreen menu */}
      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-[#fcf5ef]/95 text-[#513f3a] backdrop-blur-2xl transition-[opacity,visibility] duration-300 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {/* ambient colour + grid, clipped so it can never cause sideways scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(81,63,58,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(81,63,58,.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_60%_50%,#000,transparent)]" />
          <div className="absolute -right-24 top-1/4 size-[70vmin] rounded-full bg-[#d59999]/40 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-[55vmin] rounded-full bg-[#c1aeba]/50 blur-3xl" />
        </div>

        <div className="relative flex min-h-full flex-col px-5 pb-6 pt-24 lg:px-14 lg:pt-28">
          <div className="flex flex-1 items-center py-6">
            <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
              {/* navigation */}
              <nav aria-label="Primary">
                <p className="mb-5 text-xs font-bold tracking-[0.25em] text-[#513f3a]/70 before:mr-3 before:inline-block before:h-px before:w-8 before:bg-[#d59999] before:align-middle">
                  NAVIGATION
                </p>
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4">
                  {MENU.map(([label, href, desc], i) => (
                    <li
                      key={label}
                      style={{
                        transitionDelay: open ? `${100 + i * 70}ms` : "0ms",
                      }}
                      className={`transition-all duration-700 ease-out ${
                        open
                          ? "translate-y-0 opacity-100 blur-0"
                          : "translate-y-6 opacity-0 blur-[6px]"
                      }`}
                    >
                      <a
                        href={href}
                        onClick={() => setOpen(false)}
                        onMouseMove={spot}
                        className={`group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden rounded-2xl border border-[#513f3a]/20 bg-gradient-to-b from-white/70 to-white/25 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,.8)] backdrop-blur transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-[#513f3a]/60 sm:min-h-[8.5rem] sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr] sm:gap-y-6 sm:p-4 lg:min-h-[9.5rem] ${focus}`}
                      >
                        {/* cursor spotlight */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--mx,50%)_var(--my,50%),rgba(213,153,153,.4),transparent_60%)]"
                        />
                        <span className="relative w-6 text-[11px] font-semibold tracking-[0.2em] text-[#513f3a]/45 sm:col-start-1 sm:row-start-1 sm:w-auto">
                          0{i + 1}
                        </span>
                        <span className="relative min-w-0 sm:col-span-2 sm:row-start-2 sm:self-end">
                          <span className="block text-[length:clamp(1.05rem,4.4vw,1.4rem)] font-extrabold uppercase leading-tight tracking-tight lg:text-[length:clamp(1rem,1.6vw,1.5rem)]">
                            {label}
                          </span>
                          <span className="mt-1 block truncate text-xs text-[#513f3a]/55 transition-colors group-hover:text-[#513f3a]/85 sm:mt-2 sm:text-[13px]">
                            {desc}
                          </span>
                        </span>
                        <span className="relative grid size-9 place-items-center rounded-full border border-[#513f3a]/30 text-[#513f3a]/80 transition-all duration-300 group-hover:rotate-45 group-hover:border-[#513f3a] group-hover:bg-[#d59999] group-hover:text-[#513f3a] sm:col-start-2 sm:row-start-1">
                          <Svg size={16}>
                            <path d="M7 17 17 7" />
                            <path d="M8 7h9v9" />
                          </Svg>
                        </span>
                        {/* accent line draws in on hover */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[#d59999] to-[#c1aeba] transition-[width] duration-500 ease-out group-hover:w-full"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* social */}
              <aside
                style={{ transitionDelay: open ? "500ms" : "0ms" }}
                className={`transition-all duration-700 ease-out lg:border-l lg:border-[#513f3a]/15 lg:pl-12 ${
                  open
                    ? "translate-y-0 opacity-100 blur-0"
                    : "translate-y-6 opacity-0 blur-[6px]"
                }`}
              >
                <p className="text-xs font-bold tracking-[0.25em] text-[#513f3a]/70 before:mr-3 before:inline-block before:h-px before:w-8 before:bg-[#d59999] before:align-middle">
                  STAY SOCIAL
                </p>
                <ul className="mt-5 divide-y divide-[#513f3a]/15 border-y border-[#513f3a]/15">
                  {SOCIALS.map(({ label, href, icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        {...ext(href)}
                        className={`group flex items-center justify-between gap-4 py-3 sm:py-3.5 ${focus}`}
                      >
                        <span className="flex items-center gap-4">
                          <span className="grid size-10 place-items-center rounded-full border border-[#513f3a]/25 bg-white/50 text-[#513f3a]/85 transition-all duration-300 group-hover:border-[#513f3a] group-hover:bg-[#d59999] group-hover:text-[#513f3a]">
                            <Svg size={18}>{icon}</Svg>
                          </span>
                          <span className="text-lg text-[#513f3a]/90 transition-all duration-300 group-hover:translate-x-1 sm:text-xl">
                            {label}
                          </span>
                        </span>
                        <span className="text-[#513f3a]/30 transition-all duration-300 group-hover:rotate-45 group-hover:text-[#513f3a]">
                          <Svg size={18}>
                            <path d="M7 17 17 7" />
                            <path d="M8 7h9v9" />
                          </Svg>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
