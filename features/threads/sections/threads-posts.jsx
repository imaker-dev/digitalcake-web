"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  getAllThreadCategories,
  getAllThreadsList,
  getFeaturedThreads,
} from "@/app/data/threads";
import PageWrapper from "@/features/layout/page-wrapper";

gsap.registerPlugin(useGSAP);

const PAGE = 9;
const TONES = ["bg-secondary-300", "bg-tertiary-500", "bg-quaternary-400"];
// the logo's pixels: [resting position, where they fly on hover]
const PIXELS = [
  "right-10 top-5 h-5 w-5 group-hover:-translate-x-6 group-hover:translate-y-3 group-hover:rotate-90",
  "right-5 top-10 h-3 w-3 group-hover:translate-y-8 group-hover:-rotate-90",
  "right-5 top-3 h-2.5 w-2.5 group-hover:-translate-x-16 group-hover:rotate-45",
  "right-14 top-12 h-2 w-2 group-hover:-translate-x-10 group-hover:translate-y-10",
];

const isLive = (post) => post.status === "published";

function PostLink({ post, children, ...props }) {
  return isLive(post) ? (
    <Link href={`/threads/${post.slug}`} {...props}>
      {children}
    </Link>
  ) : (
    <div tabIndex={0} {...props}>
      {children}
    </div>
  );
}

// image when there is one, otherwise a pixel poster
function Art({ post, tone }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 overflow-hidden ${TONES[tone % TONES.length]}`}
      >
        <span className="absolute -bottom-10 left-4 text-[11rem] font-black leading-none tracking-tighter text-white/60 transition-transform duration-700 group-hover:-translate-y-6 group-hover:-rotate-6">
          {post.title.charAt(0)}
        </span>
      </span>
      {post.cover && (
        <img
          src={post.cover}
          alt=""
          onError={(e) => (e.currentTarget.style.display = "none")}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}
      {PIXELS.map((pixel) => (
        <span
          key={pixel}
          aria-hidden="true"
          className={`absolute rounded-[3px] bg-primary-900 transition-transform duration-500 ease-out ${pixel}`}
        />
      ))}
    </>
  );
}

// featured stories: the panel you point at opens up
function Panels({ posts }) {
  const [active, setActive] = useState(0);

  return (
    <ul
      data-intro
      className="flex h-[38rem] flex-col gap-3 md:h-[min(34rem,70svh)] md:min-h-[26rem] md:flex-row"
    >
      {posts.map((post, i) => {
        const on = i === active;
        return (
          <li
            key={post.slug}
            className={`relative min-h-0 min-w-0 basis-0 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "grow-[6]" : "grow"}`}
          >
            <PostLink
              post={post}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              onFocus={(e) =>
                e.currentTarget.matches(":focus-visible") && setActive(i)
              }
              // on touch the first tap opens the panel, the second opens the post
              onClick={(e) => {
                if (!on) {
                  e.preventDefault();
                  setActive(i);
                }
              }}
              className="group relative block h-full overflow-hidden rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-900"
            >
              <Art post={post} tone={i} />
              <span className="absolute inset-0 bg-gradient-to-t from-primary-950/90 via-primary-950/20 to-transparent" />

              <span
                className={`absolute bottom-4 left-4 max-w-[85%] truncate text-sm font-bold text-white transition-opacity duration-300 md:bottom-6 md:left-1/2 md:max-h-[85%] md:-translate-x-1/2 md:rotate-180 md:[writing-mode:vertical-rl] ${on ? "opacity-0" : "opacity-100 delay-300"}`}
              >
                {post.category}
              </span>

              <div
                className={`absolute bottom-0 left-0 w-full p-5 transition duration-500 md:w-[min(40rem,55vw)] md:p-8 ${on ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-6 opacity-0"}`}
              >
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary-900">
                  {post.category}
                </span>
                <h3 className="mt-3 line-clamp-3 text-2xl font-bold leading-tight tracking-tight text-white md:text-4xl">
                  {post.title}
                </h3>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-secondary-300">
                  {isLive(post) ? "Read the story" : "Coming soon"}
                  {isLive(post) && (
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                  )}
                </span>
              </div>
            </PostLink>
          </li>
        );
      })}
    </ul>
  );
}

function Card({ post, tone }) {
  return (
    <li data-card>
      <PostLink
        post={post}
        className="group relative block h-full rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-900"
      >
        {/* layered edges, like the site's buttons, fan out on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-2 rounded-3xl border border-primary-900 bg-quaternary-400 transition-transform duration-500 ease-out group-hover:translate-y-3 group-hover:rotate-3"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-1 rounded-3xl border border-primary-900 bg-secondary-400 transition-transform duration-500 ease-out group-hover:translate-y-2 group-hover:-rotate-2"
        />

        <article className="relative flex h-full flex-col rounded-3xl border border-primary-900 bg-white p-3 transition-transform duration-500 ease-out group-hover:-translate-y-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Art post={post} tone={tone} />
          </div>
          <div className="flex flex-1 flex-col px-2 pb-1 pt-5">
            <p className="text-xs font-bold uppercase tracking-widest text-secondary-700">
              {post.category}
            </p>
            <h3 className="mb-6 mt-2 line-clamp-3 text-xl font-bold leading-snug tracking-tight text-primary-900 md:text-2xl">
              {post.title}
            </h3>
            <span className="mt-auto flex items-center justify-between rounded-full border border-primary-200 py-1.5 pl-5 pr-1.5 text-sm font-bold text-primary-900 transition-colors duration-300 group-hover:border-primary-900 group-hover:bg-primary-900 group-hover:text-white">
              {isLive(post) ? "Read the story" : "Coming soon"}
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-500 text-white transition-transform duration-500 group-hover:rotate-45"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </span>
          </div>
        </article>
      </PostLink>
    </li>
  );
}

export default function ThreadsPosts() {
  const root = useRef(null);
  const [filter, setFilter] = useState("All");
  const [limit, setLimit] = useState(PAGE);
  const featured = getFeaturedThreads().slice(0, 4);
  const posts = getAllThreadsList();
  const categories = ["All", ...getAllThreadCategories()];
  const matching = posts.filter(
    (p) => filter === "All" || p.category === filter,
  );
  const shown = matching.slice(0, limit);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-intro]", {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
        });
      });
    },
    { scope: root },
  );

  // cards are dealt in whenever the category changes
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-card]", {
          y: 60,
          rotate: 3,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "all",
        });
      });
    },
    { scope: root, dependencies: [filter], revertOnUpdate: true },
  );

  return (
    <div ref={root} id="posts" className="overflow-hidden bg-white">
      {featured.length > 0 && (
        <PageWrapper>
          <h2 className="mb-6 text-2xl font-bold tracking-tight text-primary-900 md:text-4xl">
            Featured Insights
          </h2>
          <Panels posts={featured} />
        </PageWrapper>
      )}

      <PageWrapper>
        <h2 className="text-2xl font-bold tracking-tight text-primary-900 md:text-4xl">
          Explore by topic
        </h2>
        <div
          role="group"
          aria-label="Filter posts by category"
          className="mt-5 flex gap-2 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] md:flex-wrap"
        >
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={(e) => {
                setFilter(c);
                setLimit(PAGE);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  block: "nearest",
                  inline: "center",
                });
              }}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition duration-300 active:scale-95 ${filter === c ? "border-primary-900 bg-primary-900 text-white shadow-[0_4px_0_var(--color-secondary-400)]" : "border-primary-200 text-primary-700 hover:-translate-y-0.5 hover:border-primary-900"}`}
            >
              {c}
            </button>
          ))}
        </div>
        <ul
          key={filter}
          aria-live="polite"
          className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {shown.map((post, i) => (
            <Card key={post.slug} post={post} tone={i} />
          ))}
        </ul>
        {matching.length > limit && (
          <button
            type="button"
            onClick={() => setLimit(limit + PAGE)}
            className="group mx-auto mt-14 flex items-center gap-2 rounded-full border border-primary-900 px-6 py-3 text-sm font-bold text-primary-900 transition-colors hover:bg-primary-900 hover:text-white"
          >
            Show more stories
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        )}
      </PageWrapper>

      {!shown.length && (
        <p className="py-16 text-center text-primary-500">No posts here yet.</p>
      )}
    </div>
  );
}
