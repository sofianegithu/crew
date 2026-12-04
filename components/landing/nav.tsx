"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { Logo } from "./logo";
import { GithubLink } from "./github";
import { ThemeToggle } from "@/components/theme-toggle";

const link = "hidden md:inline px-3 py-2 font-num text-[12px] uppercase tracking-[0.14em] hover:text-[var(--ed-acc)] transition";

export function Nav() {
  return (
    <m.header initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="sticky top-0 z-40 border-b ed-line bg-[color-mix(in_srgb,var(--ed-bg)_90%,transparent)] backdrop-blur-md">
      <div className="px-5 md:px-10 h-16 flex items-center justify-between">
        <Link href="/" aria-label="Home"><Logo /></Link>
        <nav className="flex items-center gap-1">
          <a href="#how" className={link}>How</a>
          <a href="#features" className={link}>Features</a>
          <a href="#pricing" className={link}>Pricing</a>
          <GithubLink label="GitHub" className="hidden sm:inline-flex px-3 py-2 font-num text-[12px] uppercase tracking-[0.14em] hover:text-[var(--ed-acc)] transition" />
          <Link href="/login" className="whitespace-nowrap px-3 py-2 font-num text-[12px] uppercase tracking-[0.14em] hover:text-[var(--ed-acc)] transition">Log in</Link>
          <span className="mx-1"><ThemeToggle /></span>
          <Link href="/signup" className="whitespace-nowrap bg-[var(--ed-ink)] text-[var(--ed-bg)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--ed-acc)] transition">Start free</Link>
        </nav>
      </div>
    </m.header>
  );
}
