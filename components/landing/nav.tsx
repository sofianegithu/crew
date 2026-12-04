"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { Logo } from "./logo";
import { GithubLink } from "./github";
import { ThemeToggle } from "@/components/theme-toggle";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <m.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`sticky top-0 z-40 transition-[background,border-color,backdrop-filter] duration-300 border-b ${
        scrolled ? "bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl border-[var(--border)]" : "border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" aria-label="Home"><Logo /></Link>
        <nav className="flex items-center gap-1 text-sm">
          <a href="#how" className="hidden md:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">How it works</a>
          <a href="#features" className="hidden md:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Features</a>
          <a href="#pricing" className="hidden md:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Pricing</a>
          <GithubLink label="GitHub" className="hidden sm:inline-flex px-3 py-2 text-dim hover:text-[var(--text)] transition" />
          <Link href="/login" className="whitespace-nowrap px-3 py-2 text-dim hover:text-[var(--text)] transition">Log in</Link>
          <span className="mx-1"><ThemeToggle /></span>
          <m.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} className="inline-block whitespace-nowrap">
            <Link href="/signup" className="inline-block px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium">Start free</Link>
          </m.span>
        </nav>
      </div>
    </m.header>
  );
}
