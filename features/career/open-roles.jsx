"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Briefcase, Clock, MapPin, Plus } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ApplyDialog from "./sections/apply-dialog";
import SectionHeader from "../layout/section-header";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// JOB POST SCHEMA
// id*          unique slug
// role*        job title
// department*  one of your work areas
// type*        Full-time | Part-time | Internship | Freelance
// workMode*    On-site | Hybrid | Remote
// location*, experience*
// description* one paragraph
// openings     number of positions
// salary       text, hidden when empty
// skills       short list of tags
// postedOn*    YYYY-MM-DD
// applyBy      YYYY-MM-DD, the post hides after this day
// isActive*    false hides the post
// (* required)

// SAMPLE ROLES: replace with real openings before going live. Use [] to see the empty state.
const OPEN_ROLES = [
  {
    id: "graphic-designer",
    role: "Graphic Designer",
    department: "Design",
    type: "Full-time",
    workMode: "On-site",
    location: "Ahmedabad",
    experience: "1–2 years",
    openings: 1,
    salary: "As per experience",
    skills: ["Figma", "Photoshop", "Illustrator"],
    postedOn: "2026-12-20",
    applyBy: "2027-01-31",
    isActive: true,
    description:
      "Turn briefs into visuals that feel true to each brand, from the first concept to the final creative. You will design social, advertising and brand work alongside our content and video people, and you will be part of the conversation from the idea stage.",
  },
  {
    id: "social-media-executive",
    role: "Social Media Executive",
    department: "Social media",
    type: "Full-time",
    workMode: "On-site",
    location: "Ahmedabad",
    experience: "0–1 year",
    openings: 2,
    salary: "",
    skills: ["Content calendars", "Captions", "Reporting"],
    postedOn: "2026-12-22",
    applyBy: "2027-01-31",
    isActive: true,
    description:
      "Plan, publish and grow social pages for the brands we work with. You will build content calendars, write captions, reply to the community and look at what worked so the next month is better than the last.",
  },
  {
    id: "video-editor",
    role: "Video Editor",
    department: "Video and photography",
    type: "Freelance",
    workMode: "Remote",
    location: "India",
    experience: "2+ years",
    openings: 1,
    salary: "",
    skills: ["Premiere Pro", "DaVinci Resolve", "Reels"],
    postedOn: "2026-12-18",
    isActive: true,
    description:
      "Cut short-form videos that people watch to the end, with captions, sound and motion that suit each brand.",
  },
  {
    id: "content-writer",
    role: "Content Writer",
    department: "Content writing",
    type: "Internship",
    workMode: "Hybrid",
    location: "Ahmedabad",
    experience: "1+ year",
    openings: 1,
    salary: "",
    skills: ["Copywriting", "Scripts", "Editing"],
    postedOn: "2026-12-15",
    isActive: true,
    description:
      "Write the words that carry our brands across web, social and campaigns, and edit them with the team.",
  },
];

// live posts only: active and not past the closing day
const isOpen = (job) =>
  job.isActive !== false &&
  (!job.applyBy || new Date(`${job.applyBy}T23:59:59`) >= new Date());

function Meta({ job }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold md:text-sm">
      {[
        [MapPin, "Location", job.location],
        [Briefcase, "Experience", job.experience],
        [Clock, "Type", job.type],
      ].map(([Icon, label, value]) => (
        <li key={label} className="flex items-center gap-1.5">
          <Icon className="h-4 w-4 text-secondary-500" />
          <span className="sr-only">{label}: </span>
          {value}
        </li>
      ))}
    </ul>
  );
}

export default function OpenRoles({ roles: posts = OPEN_ROLES }) {
  const roles = posts.filter(isOpen);
  const root = useRef(null);
  const [open, setOpen] = useState(0); // -1 = all closed
  const [applyFor, setApplyFor] = useState(null); // null = closed, "" = general application

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray("[data-row]").forEach((row) => {
          gsap.from(row, {
            y: 60,
            autoAlpha: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          });
        });
      });
    },
    { scope: root },
  );

  // paragraphs rise one by one when a row opens
  useGSAP(
    () => {
      if (
        open < 0 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      gsap.from(`[data-body="${open}"] [data-line]`, {
        y: 30,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.1,
        delay: 0.15,
        ease: "power3.out",
      });
    },
    { scope: root, dependencies: [open], revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="open-roles"
      className="overflow-clip bg-tertiary-100 px-4 py-20 text-primary-900 md:px-8 md:py-28"
    >
      <SectionHeader title={"On the menu"} highlight={"menu"} align="center" />

      {roles.length ? (
        <ul className="container mx-auto mt-10 space-y-3 md:mt-14">
          {roles.map((job, i) => {
            const active = i === open;
            return (
              <li key={job.id} data-row>
                <div
                  className={`overflow-clip rounded-[1.75rem] transition-colors duration-500 md:rounded-[2.5rem] ${active ? "bg-primary-900 text-tertiary-50" : "bg-tertiary-50"}`}
                >
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => setOpen(active ? -1 : i)}
                    className="group relative flex w-full items-center gap-4 overflow-hidden p-5 text-left md:gap-8 md:px-10 md:py-8"
                  >
                    {!active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 translate-y-full bg-secondary-300 transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0"
                      />
                    )}
                    <span
                      className={`relative hidden text-5xl font-black tabular-nums sm:block ${active ? "text-secondary-500" : "text-primary-200"}`}
                    >
                      0{i + 1}
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block text-2xl font-black tracking-tighter md:text-4xl">
                        {job.role}
                      </span>
                      <span
                        className={`mt-1 block text-xs md:text-sm ${active ? "text-secondary-400" : "text-primary-400"}`}
                      >
                        {job.location} · {job.type}
                      </span>
                    </span>
                    <span
                      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-500 md:h-14 md:w-14 ${active ? "rotate-45 bg-tertiary-50 text-primary-900" : "bg-primary-900 text-tertiary-50 group-hover:rotate-90"}`}
                    >
                      <Plus className="h-5 w-5 md:h-6 md:w-6" />
                    </span>
                  </button>

                  <div
                    onTransitionEnd={() => ScrollTrigger.refresh()}
                    className={`grid transition-[grid-template-rows] duration-700 ease-out ${active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div
                      inert={!active}
                      data-body={i}
                      className="min-h-0 overflow-clip"
                    >
                      <div className="grid gap-8 border-t border-primary-700 p-5 md:px-10 md:py-10 lg:grid-cols-[1fr_14rem] lg:gap-16">
                        <div>
                          <div data-line>
                            <Meta job={job} />
                          </div>
                          <p
                            data-line
                            className="mt-6 text-sm leading-relaxed text-tertiary-200 md:text-base"
                          >
                            {job.description}
                          </p>
                          {job.skills?.length > 0 && (
                            <ul
                              data-line
                              className="mb-4 mt-5 flex flex-wrap gap-2"
                            >
                              {job.skills.map((skill) => (
                                <li
                                  key={skill}
                                  className="rounded-full border border-primary-600 px-3 py-1.5 text-xs font-semibold"
                                >
                                  {skill}
                                </li>
                              ))}
                            </ul>
                          )}
                          <button
                            type="button"
                            onClick={() => setApplyFor(job.role)}
                            className="btn btn-pixel btn-primary mt-3 w-full sm:w-auto lg:hidden"
                          >
                            Apply now
                          </button>
                        </div>

                        {/* spinning stamp that stays in view through a long description */}
                        <div className="hidden lg:block">
                          <button
                            type="button"
                            aria-label={`Apply now for ${job.role}`}
                            onClick={() => setApplyFor(job.role)}
                            className="group sticky top-28 flex h-52 w-52 items-center justify-center rounded-full bg-secondary-500 text-primary-900 transition-transform duration-300 hover:scale-105"
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 200 200"
                              className="absolute inset-0 animate-[spin_14s_linear_infinite] fill-current motion-reduce:animate-none"
                            >
                              <path
                                id={`stamp-${i}`}
                                d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0"
                                fill="none"
                              />
                              <text className="text-[17px] font-black uppercase">
                                <textPath href={`#stamp-${i}`} textLength="470">
                                  Apply now • Come bake with us •
                                </textPath>
                              </text>
                            </svg>
                            <ArrowUpRight className="h-12 w-12 transition-transform duration-300 group-hover:rotate-45" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div
          data-row
          className="mx-auto mt-10 w-full max-w-3xl rounded-[2.5rem] bg-primary-900 px-6 py-14 text-center text-tertiary-50 md:px-14 md:py-20"
        >
          <p className="text-2xl font-light leading-snug md:text-4xl">
            Nothing that fits right now? Send us your portfolio anyway and we
            will keep it in mind.
          </p>
          <button
            type="button"
            onClick={() => setApplyFor("")}
            className="btn btn-pixel btn-primary mt-8"
          >
            Send your portfolio
          </button>
        </div>
      )}

      {applyFor !== null && (
        <ApplyDialog role={applyFor} onClose={() => setApplyFor(null)} />
      )}
    </section>
  );
}
