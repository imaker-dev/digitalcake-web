"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { Facebook, LinkedIn, WhatsApp, X } from "@/app/icons/social";

const TARGETS = [
  {
    label: "Facebook",
    icon: <Facebook />,
    href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  },
  {
    label: "X",
    icon: <X />,
    href: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
  },
  {
    label: "LinkedIn",
    icon: <LinkedIn />,
    href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
  },
  {
    label: "WhatsApp",
    icon: <WhatsApp />,
    href: (u, t) => `https://wa.me/?text=${t}%20${u}`,
  },
];

const ITEM =
  "flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary-900 shadow-md transition-all duration-300 ease-out hover:scale-110 hover:bg-primary-900 hover:text-tertiary-50 motion-reduce:transition-none";
const EASE =
  "ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none";

export default function ShareButton({ title }) {
  const box = useRef(null);
  const gradient = useId();
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const open = url !== "";

  const show = () => setUrl(window.location.href);
  const hide = () => setUrl("");

  // close on outside tap or Escape
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !box.current.contains(e.target))
      )
        setUrl("");
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // each icon pops in just after the one below it
  const pop = (i) => ({
    className: `${ITEM} ${open ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-50 opacity-0"}`,
    style: {
      transitionDelay: open ? `${100 + (TARGETS.length - i) * 50}ms` : "0ms",
    },
  });

  return (
    // the box grows when open so the pointer stays inside while things animate
    <div
      ref={box}
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide()}
      className={`fixed bottom-0 right-0 z-40 w-24 ${open ? "h-[23.5rem]" : "h-24"}`}
    >
      {/* resting corner */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 right-0 h-24 w-24 origin-bottom-right rounded-tl-full bg-tertiary-500 shadow-xl transition-transform duration-300 motion-reduce:transition-none ${open ? "scale-0" : "scale-100"}`}
      />

      {/* rising panel */}
      <div
        className={`absolute bottom-0 right-0 flex h-[18rem] w-24 flex-col items-center justify-center gap-3 rounded-tl-[2.5rem] bg-secondary-500 shadow-2xl transition-all duration-500 ${EASE} ${open ? "visible translate-y-0" : "invisible translate-y-full"}`}
      >
        {TARGETS.map((t, i) => (
          <a
            key={t.label}
            href={t.href(encodeURIComponent(url), encodeURIComponent(title))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${t.label}`}
            title={t.label}
            {...pop(i)}
          >
            {t.icon}
          </a>
        ))}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Link copied" : "Copy link"}
          title={copied ? "Link copied" : "Copy link"}
          {...pop(TARGETS.length)}
        >
          {copied ? (
            <Check className="h-5 w-5" />
          ) : (
            <Link2 className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* arrow: rides up to the top of the panel */}
      <button
        type="button"
        aria-label="Share this article"
        aria-expanded={open}
        onClick={(e) =>
          e.nativeEvent.pointerType === "mouse" || !open ? show() : hide()
        }
        className={`group absolute bottom-0 right-0 flex h-24 w-24 flex-col items-center justify-end pb-2 transition-transform duration-500 ${EASE} ${open ? "-translate-y-[17.5rem]" : "translate-y-0"}`}
      >
        <svg
          viewBox="0 0 84 100"
          aria-hidden="true"
          className={`h-16 w-14 drop-shadow-lg transition-transform duration-500 ${EASE} ${open ? "rotate-12 scale-110" : "-translate-y-1 group-hover:-translate-y-2"}`}
        >
          <defs>
            <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
              <stop
                offset="0"
                style={{ stopColor: "var(--color-secondary-700)" }}
              />
              <stop
                offset="1"
                style={{ stopColor: "var(--color-secondary-400)" }}
              />
            </linearGradient>
          </defs>
          <path
            transform="translate(5 2)"
            d="M34 96C10 78 6 46 28 28L22 16L74 6L58 58L50 44C40 54 40 74 48 88Z"
            className="fill-primary-500"
          />
          <path
            d="M34 96C10 78 6 46 28 28L22 16L74 6L58 58L50 44C40 54 40 74 48 88Z"
            fill={`url(#${gradient})`}
          />
        </svg>
        <span
          className={`text-sm font-bold text-primary-900 transition-opacity duration-200 ${open ? "opacity-0" : "opacity-100"}`}
        >
          Share
        </span>
      </button>
    </div>
  );
}
