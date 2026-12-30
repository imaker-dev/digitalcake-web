"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP);

const GREETINGS = ["hello.", "namaste.", "hola.", "ciao.", "bonjour."];

export default function SayHelloHero() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // two easy swings, a short breath, then again, pivoting at the wrist
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.5 })
          .to("[data-hand]", { rotate: 16, duration: 0.35, ease: "sine.out" })
          .to("[data-hand]", {
            rotate: -10,
            duration: 0.5,
            repeat: 3,
            yoyo: true,
            ease: "sine.inOut",
          })
          .to("[data-hand]", { rotate: 0, duration: 0.4, ease: "sine.inOut" });

        // the greeting rolls through languages
        const word = root.current.querySelector("[data-word]");
        const loop = gsap.timeline({ repeat: -1 });
        GREETINGS.forEach((_, i) => {
          loop
            .to(
              word,
              { yPercent: -110, duration: 0.45, ease: "power3.in" },
              "+=1.6",
            )
            .call(
              () => (word.textContent = GREETINGS[(i + 1) % GREETINGS.length]),
            )
            .fromTo(
              word,
              { yPercent: 110 },
              {
                yPercent: 0,
                duration: 0.55,
                ease: "power3.out",
                immediateRender: false,
              },
            );
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-hidden bg-white">
      <PageWrapper containerClassName="pt-16 lg:pt-10">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <h1
            aria-label="Say hello"
            className="flex min-w-0 flex-col text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-tight tracking-tight text-primary-900 sm:flex-row sm:gap-[0.25em]"
          >
            <span aria-hidden="true">Say</span>
            <span
              aria-hidden="true"
              className="block overflow-hidden pb-2 pr-1"
            >
              <span data-word className="inline-block text-secondary-600">
                {GREETINGS[0]}
              </span>
            </span>
          </h1>
          <div className="mr-3 md:mr-12">
            {/* Fluent Emoji 3D hand by Microsoft, MIT licence */}
            <img
              data-hand
              src="/Images/waving-hand.png"
              alt=""
              width={256}
              height={256}
              className="h-24 w-24 shrink-0 origin-[50%_90%] drop-shadow-xl sm:h-36 sm:w-36 lg:h-44 lg:w-44"
            />
          </div>
        </div>
      </PageWrapper>
    </div>
  );
}
