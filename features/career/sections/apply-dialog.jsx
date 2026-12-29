"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Upload, X } from "lucide-react";
import gsap from "gsap";

const APPLY_ENDPOINT = "/api/careers/apply"; // change to your API route or form service
const AREAS = [
  "Design",
  "Video and photography",
  "Content writing",
  "Social media",
  "Performance marketing",
  "Development",
  "Client servicing",
];
const MAX_MB = 5;

const INPUT =
  "mt-1 w-full rounded-xl border border-primary-200 bg-tertiary-50 px-3.5 py-2.5 text-base font-normal text-primary-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-secondary-400 read-only:bg-secondary-200 md:text-sm";
const LABEL = "block text-xs font-bold text-primary-500";

export default function ApplyDialog({ role, onClose }) {
  const dialog = useRef(null);
  const panel = useRef(null);
  const [file, setFile] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  useLayoutEffect(() => {
    const el = dialog.current;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(panel.current, {
        y: 80,
        scale: 0.96,
        autoAlpha: 0,
        duration: 0.45,
        ease: "power3.out",
      });
    });
    return () => {
      ctx.revert();
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  const pickFile = (e) => {
    const picked = e.target.files?.[0];
    const tooBig = picked && picked.size > MAX_MB * 1024 * 1024;
    e.target.setCustomValidity(
      tooBig ? `Resume must be under ${MAX_MB} MB.` : "",
    );
    if (tooBig) e.target.reportValidity();
    setFile(picked && !tooBig ? picked.name : "");
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(APPLY_ENDPOINT, {
        method: "POST",
        body: new FormData(e.currentTarget),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Job application"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="mx-auto mb-0 mt-auto max-h-[100svh] w-full max-w-none bg-transparent p-0 backdrop:bg-primary-950/75 backdrop:backdrop-blur-sm md:my-auto md:max-w-xl md:p-4"
    >
      <div
        ref={panel}
        data-lenis-prevent
        className="relative max-h-[94svh] overflow-y-auto overscroll-contain rounded-t-[2rem] bg-tertiary-100 p-5 md:rounded-[2rem] md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-tertiary-50 transition-transform hover:rotate-90"
        >
          <X className="h-5 w-5" />
        </button>

        {status === "sent" ? (
          <div role="status" className="py-12 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary-500 text-primary-900">
              <Check className="h-8 w-8" />
            </span>
            <p className="mt-5 text-3xl font-black text-primary-900">
              It’s in the oven!
            </p>
            <p className="mt-2 text-sm text-primary-500">
              We have received your application.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-primary-500 px-7 py-3 text-sm font-semibold text-tertiary-50"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-secondary-600">
              Come bake with us
            </p>
            <h3 className="mt-1 pr-12 text-2xl font-black tracking-tight text-primary-900 md:text-3xl">
              {role || "Send us your portfolio"}
            </h3>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className={LABEL}>
                Name
                <input
                  name="name"
                  required
                  autoComplete="name"
                  className={INPUT}
                />
              </label>
              <label className={LABEL}>
                Email
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={INPUT}
                />
              </label>
              <label className={LABEL}>
                Phone
                <input
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  pattern="[0-9+ \-\(\)]{8,16}"
                  className={INPUT}
                />
              </label>
              <label className={LABEL}>
                Role you are interested in
                {role ? (
                  <input name="role" readOnly value={role} className={INPUT} />
                ) : (
                  <select
                    name="role"
                    required
                    defaultValue=""
                    className={INPUT}
                  >
                    <option value="" disabled>
                      Choose an area
                    </option>
                    {AREAS.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                )}
              </label>
              <label className={`${LABEL} sm:col-span-2`}>
                Portfolio link
                <input
                  name="portfolio"
                  type="url"
                  required
                  placeholder="https://"
                  className={INPUT}
                />
              </label>

              <label className={`${LABEL} sm:col-span-2`}>
                Resume upload
                <span className="relative mt-1 flex items-center gap-3 rounded-xl border-2 border-dashed border-secondary-500 bg-tertiary-50 px-3.5 py-3 focus-within:ring-2 focus-within:ring-primary-500">
                  <Upload className="h-5 w-5 shrink-0" />
                  <span className="truncate text-sm font-normal">
                    {file || `PDF or Word, up to ${MAX_MB} MB`}
                  </span>
                  <input
                    name="resume"
                    type="file"
                    required
                    accept=".pdf,.doc,.docx"
                    onChange={pickFile}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </span>
              </label>

              <label className={`${LABEL} sm:col-span-2`}>
                A few lines about you
                <textarea
                  name="about"
                  required
                  rows={3}
                  className={`${INPUT} resize-none`}
                />
              </label>
            </div>

            {status === "error" && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-secondary-300 px-4 py-2 text-sm text-primary-900"
              >
                Your application could not be sent. Please try again.
              </p>
            )}

            <div className="w-full flex justify-center  mt-4">
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn btn-layered btn-primary group"
              >
                {status === "sending" ? "Sending…" : "Apply now"}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
