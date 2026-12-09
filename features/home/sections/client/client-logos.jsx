"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- data (single source of truth) ---------- */
// slug = simple-icons slug, color = brand hex (no #).
// Dark brands use a lighter hex so they stay visible on the black background.
const L = (name, slug, color) => ({ name, slug, color });

const ROWS = [
  {
    dir: 1, // 1 = left → right
    duration: 45,
    logos: [
      L("Microsoft", "microsoft", "5E5E5E"),
      L("Figma", "figma", "F24E1E"),
      L("Nike", "nike", "FFFFFF"),
      L("Airtable", "airtable", "18BFFF"),
      L("PayPal", "paypal", "00457C"),
      L("Snowflake", "snowflake", "29B5E8"),
      L("Google", "google", "4285F4"),
      L("Airbnb", "airbnb", "FF5A5F"),
      L("Shopify", "shopify", "7AB55C"),
    ],
  },
  {
    dir: -1, // right → left
    duration: 55,
    logos: [
      L("Anthropic", "anthropic", "D97757"),
      L("GitHub", "github", "FFFFFF"),
      L("McDonald’s", "mcdonalds", "FFC72C"),
      L("Amazon", "amazon", "FF9900"),
      L("HubSpot", "hubspot", "FF7A59"),
      L("Notion", "notion", "FFFFFF"),
      L("Dropbox", "dropbox", "0061FF"),
      L("Accenture", "accenture", "A100FF"),
      L("OpenAI", "openai", "10A37F"),
    ],
  },
  {
    dir: 1,
    duration: 50,
    logos: [
      L("Meta", "meta", "0081FB"),
      L("Apple", "apple", "FFFFFF"),
      L("Canva", "canva", "00C4CC"),
      L("Samsung", "samsung", "1428A0"),
      L("Asana", "asana", "F06A6A"),
      L("IBM", "ibm", "1F70C1"),
      L("Zoom", "zoom", "0B5CFF"),
      L("Spotify", "spotify", "1ED760"),
      L("Stripe", "stripe", "635BFF"),
    ],
  },
];

/* ---------- single logo ---------- */
function LogoItem({ name, slug, color, decorative }) {
  const [failed, setFailed] = useState(false);

  return (
    // wrapper receives the curve transform (translate / rotate / scale)
    <div
      data-item
      className="mx-4 flex h-16 w-28 shrink-0 items-center justify-center will-change-transform sm:mx-8 sm:w-40"
      aria-hidden={decorative || undefined}
    >
      {/* inner "group" keeps hover color/scale separate from the curve */}
      <div className="group flex h-full w-full items-center justify-center">
        {failed ? (
          <span className="text-sm font-semibold tracking-wide text-white/50 transition-colors duration-300 group-hover:text-white">
            {name}
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`https://cdn.simpleicons.org/${slug}/${color}`}
            alt={decorative ? "" : name}
            loading="lazy"
            draggable={false}
            onError={() => setFailed(true)}
            className="max-h-6 w-auto max-w-full select-none object-contain opacity-50 brightness-0 invert transition-all duration-300 ease-out group-hover:scale-110 group-hover:opacity-100 group-hover:brightness-100 group-hover:invert-0 sm:max-h-8"
          />
        )}
      </div>
    </div>
  );
}

/* ---------- one marquee row ---------- */
function MarqueeRow({ logos, dir, duration }) {
  // 2 copies per half → track is always wider than the screen; animating
  // -50% of the track gives a seamless loop.
  const half = [...logos, ...logos];

  return (
    <div
      data-row
      data-dir={dir}
      data-duration={duration}
      className="overflow-hidden pb-10 pt-2 sm:pb-12"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
      }}
    >
      <div data-track className="relative flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {half.map((logo, i) => (
              <LogoItem
                key={`${copy}-${i}`}
                {...logo}
                decorative={copy === 1 || i >= logos.length}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- section ---------- */
export default function ClientLogos() {
  const root = useRef(null);
  const countRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cleanups = [];

        // intro reveal
        gsap.from("[data-reveal]", {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: root.current,
            start: "top 75%",
            once: true,
          },
        });

        // count-up
        const counter = { v: 0 };
        countRef.current.textContent = "0+";
        gsap.to(counter, {
          v: 5000,
          duration: 2.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: root.current,
            start: "top 75%",
            once: true,
          },
          onUpdate: () => {
            countRef.current.textContent =
              Math.round(counter.v).toLocaleString("en-US") + "+";
          },
        });

        // marquee rows
        gsap.utils.toArray("[data-row]").forEach((row) => {
          const track = row.querySelector("[data-track]");
          const dir = Number(row.dataset.dir);
          const duration = Number(row.dataset.duration);

          const tween = gsap.fromTo(
            track,
            { xPercent: dir === 1 ? -50 : 0 },
            {
              xPercent: dir === 1 ? 0 : -50,
              duration,
              ease: "none",
              repeat: -1,
            },
          );

          // smooth slow-down while hovering a row
          const slow = () => gsap.to(tween, { timeScale: 0.15, duration: 0.6 });
          const resume = () => gsap.to(tween, { timeScale: 1, duration: 0.6 });
          row.addEventListener("mouseenter", slow);
          row.addEventListener("mouseleave", resume);
          cleanups.push(() => {
            row.removeEventListener("mouseenter", slow);
            row.removeEventListener("mouseleave", resume);
          });

          // ---- curved layout ----
          const items = gsap.utils.toArray("[data-item]", track);
          let centers = [];
          let trackW = 0;
          let rowW = 0;

          const measure = () => {
            trackW = track.offsetWidth;
            rowW = row.clientWidth;
            centers = items.map((el) => el.offsetLeft + el.offsetWidth / 2);
          };

          const curve = () => {
            const half = rowW / 2;
            const amp = rowW < 640 ? 14 : rowW < 1024 ? 26 : 38; // arc depth (px)
            const maxRot = rowW < 640 ? 8 : 14; // edge tilt (deg)
            const tx = (gsap.getProperty(track, "xPercent") / 100) * trackW;

            for (let i = 0; i < items.length; i++) {
              const n = gsap.utils.clamp(
                -1,
                1,
                (centers[i] + tx - half) / half,
              );
              const y = amp * (1 - n * n); // edges high, center low
              const rot = -n * maxRot; // lean toward the center
              const scale = 1 - 0.22 * n * n; // smaller near the edges
              items[i].style.transform =
                `translate3d(0,${y}px,0) rotate(${rot}deg) scale(${scale})`;
            }
          };

          measure();
          curve();
          gsap.ticker.add(curve);
          window.addEventListener("resize", measure);
          cleanups.push(() => {
            gsap.ticker.remove(curve);
            window.removeEventListener("resize", measure);
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-[#0d0d0d] py-20 text-white sm:py-28"
    >
      {/* soft glow behind heading */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-white/[0.04] blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <h2
          data-reveal
          ref={countRef}
          className="text-6xl font-semibold tracking-tight sm:text-7xl lg:text-8xl"
        >
          5,000+
        </h2>
        <p
          data-reveal
          className="mt-4 text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl"
        >
          companies hiring
          <br />
          in our talent network.
        </p>
      </div>

      <div
        data-reveal
        className="relative mt-14 flex flex-col gap-1 sm:mt-20 sm:gap-2"
      >
        {ROWS.map((row, i) => (
          <MarqueeRow key={i} {...row} />
        ))}
      </div>
    </section>
  );
}
