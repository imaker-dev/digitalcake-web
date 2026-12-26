/**
 * Standalone social brand icons.
 * No icon package or runtime dependency required.
 *
 * Usage:
 *   import { Instagram, LinkedIn, WhatsApp, Facebook, YouTube } from "@/app/icons/social";
 *   <Instagram className="h-5 w-5" />
 *
 * Brand marks use their recognizable filled silhouettes. They intentionally
 * remain brand-accurate rather than being redrawn as Lucide-style outlines.
 */

function SocialSvg({ children, size = 20, title, className, ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function Instagram(props) {
  return (
    <SocialSvg {...props}>
      <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
    </SocialSvg>
  );
}

export function LinkedIn(props) {
  return (
    <SocialSvg {...props}>
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.45H4.98V9h2.95v9.45ZM6.45 7.71a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12 10.74H15.5v-4.6c0-1.1-.02-2.51-1.53-2.51-1.53 0-1.76 1.2-1.76 2.43v4.68H9.27V9h2.82v1.29h.04c.39-.74 1.35-1.52 2.78-1.52 2.97 0 3.54 1.95 3.54 4.48v5.2Z" />
    </SocialSvg>
  );
}

export function WhatsApp(props) {
  return (
    <SocialSvg {...props}>
      <path d="M12.04 2a9.86 9.86 0 0 0-8.48 14.9L2 22l5.23-1.53A9.96 9.96 0 0 0 12.04 22 10 10 0 0 0 12.04 2Zm0 18a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.1.91.93-3.02-.2-.31A8 8 0 1 1 12.04 20Zm4.4-5.98c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.51.1.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
    </SocialSvg>
  );
}

export function Facebook(props) {
  return (
    <SocialSvg {...props}>
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.4c0-3.03 1.79-4.71 4.53-4.71 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.96.93-1.96 1.88v2.3h3.34l-.53 3.49h-2.81V24C19.61 23.1 24 18.1 24 12.07Z" />
    </SocialSvg>
  );
}

export function YouTube(props) {
  return (
    <SocialSvg {...props}>
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.56 12 3.56 12 3.56s-7.55 0-9.4.53A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12c0 1.64.13 3.28.5 4.9a3 3 0 0 0 2.1 2.12c1.85.53 9.4.53 9.4.53s7.55 0 9.4-.53a3 3 0 0 0 2.1-2.12c.4-1.62.5-3.26.5-4.9s-.1-3.28-.5-5.8ZM9.6 15.55v-7.1L15.75 12 9.6 15.55Z" />
    </SocialSvg>
  );
}

export function X(props) {
  return (
    <SocialSvg {...props}>
      <path d="M18.9 2h3.68l-8.04 9.19L24 22h-7.4l-5.8-7.58L4.16 22H.47l8.6-9.83L0 2h7.59l5.24 6.93L18.9 2Zm-1.29 18h2.04L6.48 3.9H4.29L17.61 20Z" />
    </SocialSvg>
  );
}

export function Telegram(props) {
  return (
    <SocialSvg {...props}>
      <path d="M22.44 2.62a1.5 1.5 0 0 0-1.55-.22L2.3 9.7a1.5 1.5 0 0 0 .1 2.82l4.8 1.5 1.5 4.8a1.5 1.5 0 0 0 2.82.1l7.3-18.6a1.5 1.5 0 0 0-.38-1.7ZM9.2 13.4l8.3-7.2-6.8 8.4-.4 3.1-1.1-3.5Z" />
    </SocialSvg>
  );
}
