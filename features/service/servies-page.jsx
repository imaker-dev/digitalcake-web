"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import PageWrapper from "../layout/page-wrapper";
import { SITE_CONFIG } from "@/config/site";
import { Eyebrow } from "@/features/layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- content ---------- */
const SERVICES = [
  {
    slug: "design",
    name: "Design It",
    tagline: "Build the foundation",
    tone: "bg-secondary-400 text-primary-900",
    intro:
      "A clear identity makes every later step easier. We design brands that look and feel consistent on screen, on shelf and in print.",
    items:
      "Brand identity|Graphics and illustration|Packaging|UI/UX|Social and marketing creatives|Presentations|Brochures|Event collaterals|Print-ready design",
  },
  {
    slug: "create",
    name: "Create It",
    tagline: "Tell the story",
    tone: "bg-tertiary-500 text-primary-900",
    intro:
      "We script, shoot, edit and animate content that gives people a reason to stop and watch.",
    items:
      "Photography|Videography|Brand films and ad shoots|Script writing|Storytelling|Social media content|Animation and motion graphics|Audio and sound engineering|Voice-overs (real and AI)",
  },
  {
    slug: "innovate",
    name: "Innovate It",
    tagline: "Stay ahead",
    tone: "bg-quaternary-400 text-primary-900",
    intro:
      "AI, immersive formats and technology for brands that want to be noticed first.",
    items:
      "AI images and videos|Ad creatives and product visuals|AI avatars and voice-overs|AR/VR|LED interactive experiences|Anamorphic content|Projection mapping|Virtual production|CGI and VFX|2D and 3D animation|Websites|Mobile and web apps|Game development|Software development",
  },
  {
    slug: "market",
    name: "Market It",
    tagline: "Reach the audience",
    tone: "bg-secondary-600 text-primary-950",
    intro:
      "We put your message in front of the right people and keep improving what works.",
    items:
      "Performance marketing|Lead generation|Meta, Google, YouTube and LinkedIn ads|Search engine marketing|Media planning and buying|Influencer marketing|WhatsApp and email marketing|Offline campaigns",
  },
  {
    slug: "manage",
    name: "Manage It",
    tagline: "Keep it running",
    tone: "bg-tertiary-400 text-primary-900",
    intro:
      "Your brand stays active and looked after while you run your business.",
    items:
      "Social media and community|Content planning and calendar|Campaign and brand management|Online reputation|Google Business Profile|OTA and hospitality channels|Creator and artist management|Project coordination|Marketing operations",
  },
  {
    slug: "deliver",
    name: "Deliver It",
    tagline: "Bring it to life",
    tone: "bg-primary-500 text-tertiary-200",
    intro: "From the design file to the finished product on the ground.",
    items:
      "Printing|Corporate gifting|Promotional merchandise|Event, exhibition and stall branding|Signage and displays|Marketing collaterals|Fabrication|Packaging production|Custom brand solutions",
  },
];

/* ---------- type scale: change sizes here ---------- */
const TYPE = {
  display:
    "text-[clamp(2.5rem,1.4rem+3vw,4.75rem)] font-bold leading-[1.02] tracking-tight",
  h2: "text-[clamp(2rem,1.35rem+2vw,3.5rem)] font-bold leading-[1.05] tracking-tight",
  h3: "text-[clamp(1.125rem,1rem+0.4vw,1.375rem)] font-bold tracking-tight",
  lead: "text-[clamp(1rem,0.93rem+0.25vw,1.1875rem)] leading-relaxed",
  small: "text-[clamp(0.875rem,0.84rem+0.1vw,0.9375rem)] leading-snug",
};

/* cards stack only on screens tall enough to show a whole card */
const STICK =
  "[@media(min-width:1024px)_and_(min-height:820px)]:sticky top-[calc(6.5rem+var(--i)*3.5rem)]";

/* ---------- hero ---------- */
const PIXELS = [
  "left-[6%] top-[18%] size-10 bg-secondary-500 md:size-16",
  "left-[14%] top-[32%] size-4 bg-primary-500",
  "right-[10%] top-[16%] size-6 bg-primary-500 md:size-10",
  "right-[5%] top-[44%] size-10 bg-tertiary-500 md:size-20",
  "left-[8%] bottom-[12%] size-8 bg-quaternary-500 md:size-12",
  "right-[16%] bottom-[10%] size-4 bg-secondary-500 md:size-6",
];

const Line = ({ children }) => (
  <span className="block overflow-hidden pb-2">
    <span data-line className="block">
      {children}
    </span>
  </span>
);

function Hero() {
  return (
    <section
      data-hero
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 py-28 text-center"
    >
      {PIXELS.map((pixel) => (
        <span
          key={pixel}
          data-pixel
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-md ${pixel}`}
        />
      ))}

      <div data-title className="relative flex max-w-5xl flex-col items-center">
        <div data-fade>
          <Eyebrow>Services</Eyebrow>
        </div>
        <h1 className="text-[clamp(2.75rem,11vw,4.5rem)] font-black leading-[0.98] tracking-tighter text-primary-900 md:text-[clamp(3.25rem,min(7.5vw,12svh),6.5rem)]">
          <Line>One creative house.</Line>
          <Line>
            Six{" "}
            <span className="relative inline-block px-3 text-tertiary-50">
              <span className="absolute inset-0 -rotate-2 rounded-2xl bg-secondary-500" />
              <span className="relative">layers.</span>
            </span>
          </Line>
        </h1>
        <p data-fade className={`${TYPE.lead} mt-5 max-w-xl text-balance`}>
          Pick a single service or let us handle the whole journey, from first
          idea to final delivery.
        </p>

        <nav
          aria-label="Jump to a service"
          className="mt-9 flex max-w-2xl flex-wrap justify-center gap-2 md:gap-3"
        >
          {SERVICES.map((s) => (
            <span key={s.slug} data-fade>
              <Link
                href={`#${s.slug}-mark`}
                className={`${s.tone} block rounded-full px-5 py-2.5 text-sm font-bold transition-transform hover:-translate-y-1 motion-reduce:transition-none`}
              >
                {s.name}
              </Link>
            </span>
          ))}
        </nav>
      </div>
    </section>
  );
}

/* ---------- one service layer ---------- */
function ServiceLayer({ service, index }) {
  const { slug, name, tagline, tone, intro, items } = service;

  return (
    <>
      {/* unstuck marker: jump target and scroll trigger */}
      <div id={`${slug}-mark`} data-mark className="scroll-mt-28" />
      <section
        aria-labelledby={`${slug}-title`}
        style={{ "--i": index }}
        className={`${STICK} mb-6`}
      >
        <div
          data-card
          className={`${tone} min-h-[31rem] origin-top rounded-[2.5rem] px-6 pb-10 shadow-2xl shadow-primary-900/20 sm:px-12`}
        >
          <div className="flex h-14 items-center justify-between border-b border-current/25">
            <h2 id={`${slug}-title`} className={TYPE.h3}>
              {name}
            </h2>
            <p className={`${TYPE.small} font-semibold`}>
              {index + 1} of {SERVICES.length}
            </p>
          </div>

          <div className="grid gap-12 pt-10 lg:grid-cols-2">
            <div className="flex flex-col items-start justify-between gap-8">
              <div>
                <p className={`${TYPE.h2} max-w-[14ch] text-balance`}>
                  {tagline}.
                </p>
                <p className={`${TYPE.lead} mt-5 max-w-md`}>{intro}</p>
              </div>

              <Link
                href={`/services/${slug}`}
                className={`btn btn-layered btn-paper btn-block-mobile ${
                  slug === "deliver"
                    ? "[--btn-ring:var(--color-tertiary-200)]"
                    : ""
                }`}
              >
                Explore {name}
                <span className="btn-arrow">
                  <ArrowUpRight aria-hidden size={18} />
                </span>
              </Link>
            </div>

            <ul className="grid content-start gap-x-8 sm:grid-cols-2">
              {items.split("|").map((item) => (
                <li
                  key={item}
                  className={`${TYPE.small} border-b border-current/25 py-3 font-medium transition-[padding] duration-300 hover:pl-3`}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- closing call to action ---------- */
const PHONES = ["+91 88660 80787", "+91 88660 81787"];

const CONTACTS = [
  {
    label: "WhatsApp",
    links: [
      {
        text: "Chat with us",
        href: `https://wa.me/${SITE_CONFIG.contact.whatsapp}`,
      },
    ],
  },
  {
    label: "Email",
    links: [
      {
        text: SITE_CONFIG.contact.email,
        href: `mailto:${SITE_CONFIG.contact.email}`,
      },
    ],
  },
  {
    label: "Call us",
    links: PHONES.map((p) => ({
      text: p,
      href: `tel:${p.replaceAll(" ", "")}`,
    })),
  },
];

function CallToAction() {
  return (
    <PageWrapper>
      <div className="grid overflow-hidden rounded-[2rem] bg-primary-500 text-tertiary-200 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col items-start justify-between gap-10 p-7 sm:p-12 lg:p-14">
          <div>
            <h2 className={`${TYPE.h2} max-w-[16ch] text-balance`}>
              From first idea to final delivery.
            </h2>
            <p className={`${TYPE.lead} mt-5 max-w-md`}>
              Pick a single service or let us handle the whole journey.
            </p>
          </div>
          <Link
            href="/say-hello"
            className="btn btn-layered btn-secondary btn-lg btn-block-mobile [--btn-ring:var(--color-tertiary-200)]"
          >
            Tell us what you need
            <span className="btn-arrow">
              <ArrowUpRight aria-hidden size={20} />
            </span>
          </Link>
        </div>

        <ul className="flex flex-col justify-center bg-tertiary-400 px-7 py-6 text-primary-900 sm:px-12">
          {CONTACTS.map((c) => (
            <li
              key={c.label}
              className="border-b border-primary-900/20 py-6 last:border-0"
            >
              <span className={`${TYPE.small} block`}>{c.label}</span>
              {c.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="group mt-2 flex items-center justify-between gap-4"
                >
                  <span
                    className={`${TYPE.h3} underline-offset-4 [overflow-wrap:anywhere] group-hover:underline`}
                  >
                    {link.text}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    size={22}
                    className="shrink-0 transition-transform duration-300 group-hover:rotate-45"
                  />
                </a>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </PageWrapper>
  );
}

/* ---------- page ---------- */
export default function ServicesPage() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-line]", {
            yPercent: 110,
            rotate: 4,
            duration: 1.1,
            stagger: 0.12,
          })
          .from(
            "[data-fade]",
            { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.06 },
            0.4,
          )
          .from(
            "[data-pixel]",
            {
              scale: 0,
              rotate: -90,
              duration: 0.7,
              stagger: 0.08,
              ease: "back.out(2)",
            },
            0.5,
          );

        const scrollTrigger = {
          trigger: "[data-hero]",
          start: "top top",
          end: "bottom top",
          scrub: 1,
        };
        gsap.to("[data-pixel]", {
          y: (i) => -80 - (i % 3) * 90,
          rotate: (i) => (i % 2 ? 90 : -90),
          ease: "none",
          scrollTrigger,
        });
        gsap.to("[data-title]", {
          y: 100,
          scale: 0.94,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger,
        });
      });

      // covered cards step back, giving the stack depth
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 820px)",
        () => {
          const cards = gsap.utils.toArray("[data-card]");
          const marks = gsap.utils.toArray("[data-mark]");
          cards.slice(0, -1).forEach((card, i) => {
            gsap.to(card, {
              scale: 1 - (cards.length - 1 - i) * 0.012,
              ease: "none",
              scrollTrigger: {
                trigger: marks[i + 1],
                start: "top bottom",
                end: "top 30%",
                scrub: true,
              },
            });
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} className="text-primary-500">
      <title>Services | Digital Cake</title>
      <meta
        name="description"
        content="Design, content, technology, marketing, management and production from one creative house."
      />
      <Hero />
      <PageWrapper>
        {SERVICES.map((service, i) => (
          <ServiceLayer key={service.slug} service={service} index={i} />
        ))}
      </PageWrapper>
      <CallToAction />
    </div>
  );
}
