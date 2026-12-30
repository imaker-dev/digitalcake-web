"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "@/app/styles/additonal-styles/blog-content.module.css";
import ShareButton from "./sections/share-button";
import PageWrapper from "../layout/page-wrapper";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ThreadsDetailsPage = ({ post, more = [] }) => {
  const root = useRef(null);
  const article = useRef(null);
  // memoised so React does not rewrite the article on every state change
  const markup = useMemo(() => ({ __html: post?.body ?? "" }), [post?.body]);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rise]", {
          y: 32,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
        });
        if (root.current.querySelector("[data-cta]")) {
          gsap.from("[data-cta]", {
            y: 60,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-cta]",
              start: "top 85%",
              once: true,
            },
          });
        }
        gsap.fromTo(
          "[data-progress]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: article.current,
              start: "top 70%",
              end: "bottom bottom",
              scrub: 0.3,
            },
          },
        );
      });
    },
    { scope: root, dependencies: [post?.slug], revertOnUpdate: true },
  );

  if (!post) return null;

  return (
    <div ref={root} className="bg-white text-primary-900">
      <span
        data-progress
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-1 origin-left scale-x-0 bg-secondary-500"
      />

      <PageWrapper>
        <div
          data-rise
          className="mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          <nav aria-label="Breadcrumb" className="max-w-full">
            <ol className="flex flex-wrap items-center justify-center gap-2 text-sm text-primary-400">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-primary-900"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/threads"
                  className="transition-colors hover:text-primary-900"
                >
                  Threads
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li
                aria-current="page"
                className="font-semibold text-primary-900"
              >
                {post.slug
                  ?.replaceAll("-", " ")
                  .replace(/\b\w/g, (char) => char.toUpperCase())}
              </li>
            </ol>
          </nav>

          <h1 className="mt-6 text-balance text-3xl font-black leading-[1.1] tracking-tighter sm:text-5xl lg:text-6xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-5 max-w-2xl text-balance text-base leading-relaxed text-primary-500 md:text-xl">
              {post.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-primary-500">
            {post.category && (
              <span className="rounded-full bg-secondary-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary-900">
                {post.category}
              </span>
            )}
            {post.author && (
              <span>
                By{" "}
                <strong className="font-bold text-primary-900">
                  {post.author}
                </strong>
              </span>
            )}
            {post.publishedAt && (
              <time dateTime={post.publishedAt}>
                {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            )}
            {post.readTime && (
              <>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-secondary-500"
                />
                <span>{post.readTime}</span>
              </>
            )}
          </div>
        </div>

        <div
          data-rise
          className="relative mx-auto mt-10 aspect-[4/3] max-w-5xl overflow-hidden rounded-3xl bg-secondary-200 md:mt-14"
        >
          {post.cover && (
            <img
              src={post.cover}
              alt={post.coverAlt || post.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>
      </PageWrapper>

      <PageWrapper
        as="article"
        ref={article}
        containerClassName="mx-auto max-w-4xl"
      >
        <div className={styles.prose} dangerouslySetInnerHTML={markup} />
      </PageWrapper>

      {/* {more.length > 0 && (
        <section className="mx-auto max-w-6xl border-t border-primary-200 px-5 py-16 md:py-24">
          <h2 className="mb-10 text-2xl font-bold tracking-tight md:text-4xl">Keep reading</h2>
          <ul className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {more.slice(0, 3).map((item, i) => (
              <Card key={item.slug} post={item} tone={i} />
            ))}
          </ul>
        </section>
      )} */}

      {post.cta && (
        <PageWrapper containerClassName="max-w-6xl mx-auto">
          <div
            data-cta
            className="group/cta relative isolate flex flex-col items-center overflow-hidden rounded-[2rem] bg-primary-900 px-6 py-16 text-center md:rounded-[3rem] md:px-12 "
          >
            {/* rings that open out on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-tertiary-50/10 transition-transform duration-700 group-hover/cta:scale-110 md:h-[30rem] md:w-[30rem]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-tertiary-50/10 transition-transform duration-1000 group-hover/cta:scale-110 md:h-[48rem] md:w-[48rem]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-secondary-500/30 blur-[100px]"
            />

            {/* brand pixels */}
            <span
              aria-hidden="true"
              className="absolute left-[8%] top-[18%] h-5 w-5 rotate-12 rounded bg-secondary-500 transition-transform duration-700 group-hover/cta:rotate-45 md:h-8 md:w-8"
            />
            <span
              aria-hidden="true"
              className="absolute right-[9%] top-[24%] h-3 w-3 rounded-sm bg-tertiary-500 md:h-5 md:w-5"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[18%] left-[14%] h-3 w-3 rounded-sm bg-quaternary-500 md:h-4 md:w-4"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[14%] right-[10%] h-6 w-6 -rotate-12 rounded-md bg-secondary-400 transition-transform duration-700 group-hover/cta:-rotate-45 md:h-10 md:w-10"
            />

            <h2 className="max-w-3xl text-balance text-3xl font-black leading-[1.1] tracking-tighter text-tertiary-50 md:text-5xl lg:text-6xl">
              {post.cta.title}
            </h2>

            {post.cta.description && (
              <p className="relative mt-8 max-w-xl -rotate-2 text-balance rounded-3xl bg-secondary-500 px-7 py-4 text-xl font-black tracking-tight text-primary-900 transition-transform duration-500 group-hover/cta:rotate-0 md:px-10 md:py-5 md:text-3xl">
                {/* bubble tail, pointing up at the question */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2 left-10 h-5 w-5 rotate-45 rounded-sm bg-secondary-500"
                />
                <span className="relative">{post.cta.description}</span>
              </p>
            )}

            <Link
              href={post.cta.href}
              className="btn btn-layered btn-paper btn-block-mobile group mt-9"
            >
              {post.cta.buttonText}
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </PageWrapper>
      )}

      <ShareButton title={post.title} />
    </div>
  );
};

export default ThreadsDetailsPage;
