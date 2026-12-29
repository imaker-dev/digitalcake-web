"use client";

import PageWrapper from "@/features/layout/page-wrapper";
import { useEffect, useState } from "react";

const PALETTES = [
  { name: "PRIMARY", key: "primary", label: "Cocoa Brown" },
  { name: "SECONDARY", key: "secondary", label: "Dusty Rose" },
  { name: "TERTIARY", key: "tertiary", label: "Peach" },
  { name: "QUATERNARY", key: "quaternary", label: "Mauve" },
];

const SHADES = [
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
];

export default function Page() {
  const [colors, setColors] = useState({});

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const result = {};

    PALETTES.forEach(({ key }) => {
      result[key] = {};

      SHADES.forEach((shade) => {
        result[key][shade] = styles
          .getPropertyValue(`--color-${key}-${shade}`)
          .trim();
      });
    });

    setColors(result);
  }, []);

  return (
    <PageWrapper className="min-h-screen bg-paper px-5 py-3 flex flex-col justify-center">
      <div className="mx-auto w-full max-w-6xl space-y-4">
        {/* HEADER */}
        <header className="flex items-end justify-between border-b border-primary-200 pb-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-secondary-600">
              Official Project Design System
            </p>

            <h1 className="mt-1 text-2xl font-bold text-primary-500">
              Brand Color Palette
            </h1>
          </div>

          <span className="text-[10px] text-primary-400">
            Tailwind CSS Theme
          </span>
        </header>

        {/* COLOR PALETTES */}
        <div className="space-y-3">
          {PALETTES.map((palette) => (
            <section key={palette.key} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-[11px] font-bold tracking-wider text-primary-700">
                    {palette.name}
                  </h2>

                  <span className="text-[10px] text-primary-400">
                    / {palette.label}
                  </span>
                </div>
              </div>

              <div className="flex h-12 overflow-hidden rounded-md">
                {SHADES.map((shade) => (
                  <div
                    key={shade}
                    className="flex min-w-0 flex-1 items-end justify-center pb-1.5"
                    style={{
                      backgroundColor: `var(--color-${palette.key}-${shade})`,
                    }}
                  >
                    <span
                      className={`text-[9px] font-semibold ${
                        Number(shade) >= 500 ? "text-white" : "text-primary-700"
                      }`}
                    >
                      {shade}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* SHADE REFERENCE */}
        <section className="grid grid-cols-5 gap-3 border-y border-primary-200 py-3">
          {["50–200", "300–400", "500–600", "700–800", "900–950"].map(
            (range) => (
              <div
                key={range}
                className="text-center text-[10px] font-semibold text-primary-500"
              >
                {range}
              </div>
            ),
          )}
        </section>

        {/* AI INSTRUCTION */}
        <section className="rounded-lg bg-primary-500 px-5 py-4 text-paper">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-tertiary-300">
            Design System Instruction
          </p>

          <p className="mt-2 text-sm leading-relaxed">
            These are the official colors and shades for this project. Use the
            existing Tailwind CSS theme tokens and utility classes throughout
            the application. All colors are already configured in the project's
            global CSS using Tailwind CSS v4 @theme.
          </p>

          <p className="mt-2 text-sm font-semibold leading-relaxed">
            Do not hardcode HEX, RGB, HSL or arbitrary color values. Do not
            introduce new colors or redefine the existing palette. Use the
            existing theme directly.
          </p>
        </section>

        {/* FOOTER */}
        <footer className="text-center text-[9px] tracking-wide text-primary-400">
          OFFICIAL BRAND REFERENCE · USE EXISTING PROJECT THEME
        </footer>
      </div>
    </PageWrapper>
  );
}
