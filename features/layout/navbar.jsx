"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SITE_CONFIG } from "../../config/site";
import { Phone } from "lucide-react";
import { Instagram, LinkedIn, WhatsApp } from "@/app/icons/social";
import PageWrapper from "@/features/layout/page-wrapper";

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-500";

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
  ["Projects", "/projects", "Selected work and case studies"],
  ["Services", "/services", "Design, create, market and deliver"],
  ["Threads", "/threads", "Notes, ideas and experiments"],
  ["Say Hello", "/say-hello", "Start a project with us"],
  ["About", "/about", "The people behind the pixels"],
  ["Career", "/career", "Join our team"],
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
    href: SITE_CONFIG.social.linkedin,
    icon: LinkedIn,
    size: 18,
  },
  {
    label: "Instagram",
    href: SITE_CONFIG.social.instagram,
    icon: Instagram,
    size: 20,
  },
  {
    label: "WhatsApp",
    href: `https://wa.me/${SITE_CONFIG.contact.whatsapp}`,
    icon: WhatsApp,
    size: 20,
  },
  ...SITE_CONFIG.contact.mobileNumbers.map((number, index) => ({
    label: index === 0 ? "Call (Primary)" : "Call (Secondary)",
    href: `tel:${number.replace(/\s/g, "")}`,
    icon: Phone,
    size: 18,
  })),
];

export default function Navbar() {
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
    <>
      {/* top bar */}
      <PageWrapper
        as="div"
        paddingY="py-0"
        className="pointer-events-none fixed inset-x-0 top-5 z-50 text-primary-500 lg:top-8"
        containerClassName="flex w-full items-center justify-between"
      >
        <header
          ref={bar}
          className="pointer-events-none flex w-full items-center justify-between"
        >
          <Link
            href="/"
            aria-label="Digital Cake, home"
            className={`pointer-events-auto transition-all duration-500 ${hideLogo && !open ? "-translate-y-16 opacity-0" : ""} ${focus}`}
          >
            <span className="inline-flex items-center gap-2.5">
              <img
                src={SITE_CONFIG.logo.mark}
                alt="Digital Cake"
                className="w-16 lg:w-20"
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
        </header>
      </PageWrapper>

      {/* fullscreen menu */}
      <div
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        className={`fixed inset-0 z-40 overflow-y-auto overflow-x-hidden bg-tertiary-200/95 text-primary-500 backdrop-blur-2xl transition-[opacity,visibility] duration-300 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {/* ambient colour + grid, clipped so it can never cause sideways scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(color-mix(in_srgb,var(--color-primary-500)_6%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-primary-500)_6%,transparent)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_60%_50%,var(--color-primary-950),transparent)]" />
          <div className="absolute -right-24 top-1/4 size-[70vmin] rounded-full bg-secondary-500/40 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-[55vmin] rounded-full bg-quaternary-500/50 blur-3xl" />
        </div>

        <PageWrapper
          as="div"
          paddingY="py-0"
          className="relative flex min-h-full flex-col"
          containerClassName="flex w-full flex-1 flex-col pb-6 pt-24 lg:pt-28"
        >
          <div className="flex flex-1 items-center py-6">
            <div className="grid w-full gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
              {/* navigation */}
              <nav aria-label="Primary">
                <p className="mb-5 text-xs font-bold tracking-[0.25em] text-primary-500/70 before:mr-3 before:inline-block before:h-px before:w-8 before:bg-secondary-500 before:align-middle">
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
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        onMouseMove={spot}
                        className={`group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 overflow-hidden rounded-2xl border border-primary-500/20 bg-gradient-to-b from-tertiary-50/70 to-tertiary-50/25 px-5 py-4 inset-shadow-xs inset-shadow-tertiary-50/80 backdrop-blur transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary-500/60 sm:min-h-[8.5rem] sm:grid-cols-[1fr_auto] sm:grid-rows-[auto_1fr] sm:gap-y-6 sm:p-4 lg:min-h-[9.5rem] ${focus}`}
                      >
                        {/* cursor spotlight */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(320px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_srgb,var(--color-secondary-500)_40%,transparent),transparent_60%)]"
                        />
                        <span className="relative w-6 text-[11px] font-semibold tracking-[0.2em] text-primary-500/45 sm:col-start-1 sm:row-start-1 sm:w-auto">
                          0{i + 1}
                        </span>
                        <span className="relative min-w-0 sm:col-span-2 sm:row-start-2 sm:self-end">
                          <span className="block text-[length:clamp(1.05rem,4.4vw,1.4rem)] font-extrabold uppercase leading-tight tracking-tight lg:text-[length:clamp(1rem,1.6vw,1.5rem)]">
                            {label}
                          </span>
                          <span className="mt-1 block truncate text-xs text-primary-500/55 transition-colors group-hover:text-primary-500/85 sm:mt-2 sm:text-[13px]">
                            {desc}
                          </span>
                        </span>
                        <span className="relative grid size-9 place-items-center rounded-full border border-primary-500/30 text-primary-500/80 transition-all duration-300 group-hover:rotate-45 group-hover:border-primary-500 group-hover:bg-secondary-500 group-hover:text-primary-500 sm:col-start-2 sm:row-start-1">
                          <Svg size={16}>
                            <path d="M7 17 17 7" />
                            <path d="M8 7h9v9" />
                          </Svg>
                        </span>
                        {/* accent line draws in on hover */}
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-secondary-500 to-quaternary-500 transition-[width] duration-500 ease-out group-hover:w-full"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* social */}
              <aside
                style={{ transitionDelay: open ? "500ms" : "0ms" }}
                className={`transition-all duration-700 ease-out lg:border-l lg:border-primary-500/15 lg:pl-12 ${
                  open
                    ? "translate-y-0 opacity-100 blur-0"
                    : "translate-y-6 opacity-0 blur-[6px]"
                }`}
              >
                <p className="text-xs font-bold tracking-[0.25em] text-primary-500/70 before:mr-3 before:inline-block before:h-px before:w-8 before:bg-secondary-500 before:align-middle">
                  STAY SOCIAL
                </p>
                <ul className="mt-5 divide-y divide-primary-500/15 border-y border-primary-500/15">
                  {SOCIALS.map(({ label, href, icon: Icon, size }) => (
                    <li key={label}>
                      <a
                        href={href}
                        {...ext(href)}
                        aria-label={label}
                        className={`group flex items-center justify-between gap-4 py-3 sm:py-3.5 ${focus}`}
                      >
                        <span className="flex items-center gap-4">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-primary-500/25 bg-tertiary-50/50 text-primary-500/85 transition-all duration-300 group-hover:border-primary-500 group-hover:bg-secondary-500 group-hover:text-primary-500">
                            <Icon size={size} className="shrink-0" />
                          </span>

                          <span className="text-lg text-primary-500/90 transition-all duration-300 group-hover:translate-x-1 sm:text-xl">
                            {label}
                          </span>
                        </span>

                        <span className="text-primary-500/30 transition-all duration-300 group-hover:rotate-45 group-hover:text-primary-500">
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
        </PageWrapper>
      </div>
    </>
  );
}
