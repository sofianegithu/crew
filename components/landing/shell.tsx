"use client";

import Link from "next/link";
import { Logo } from "@/components/landing/logo";
import { MotionRoot } from "@/components/landing/motion";
import { ThemeToggle } from "@/components/theme-toggle";

export function Shell({ children, look = "stage" }: { children: React.ReactNode; look?: "stage" | "studio" }) {
  return (
    <MotionRoot>
      <main className={`mx mx-${look} min-h-dvh overflow-x-clip relative flex flex-col`}>
        <div aria-hidden="true" className="mx-gridbg absolute inset-x-0 top-0 h-[640px] pointer-events-none" />
        <div className="sticky top-0 z-40 px-3 md:px-6 pt-3">
          <header className="mx-card !shadow-none !rounded-full max-w-7xl mx-auto h-14 pl-5 pr-2 flex items-center justify-between backdrop-blur-xl text-sm">
            <Link href="/" aria-label="Cuedelta home"><Logo /></Link>
            <nav className="flex items-center gap-1">
              <Link href="/pricing" className="hidden sm:inline px-3 py-2 mx-dim hover:text-[var(--mx-fg)] transition">Pricing</Link>
              <Link href="/login" className="px-3 py-2 mx-dim hover:text-[var(--mx-fg)] transition whitespace-nowrap">Log in</Link>
              <span className="mx-1 [&>button]:size-11 [&>button]:grid [&>button]:place-items-center [&>button]:rounded-full"><ThemeToggle /></span>
              <Link href="/signup" className="whitespace-nowrap rounded-full bg-[var(--mx-fg)] text-[var(--mx-bg)] px-4 py-2.5 font-medium hover:opacity-85 transition">Start free</Link>
            </nav>
          </header>
        </div>
        <div className="relative flex-1">{children}</div>
        <footer className="relative border-t mx-ln">
          <div className="max-w-7xl mx-auto px-5 md:px-10 py-8 flex flex-wrap items-center justify-between gap-3 text-sm mx-dim">
            <Link href="/" className="font-semibold text-[var(--mx-fg)]">Cuedelta</Link>
            <p>Built by Eventech LLC</p>
            <a href="mailto:help@eventech.cloud" className="hover:text-[var(--mx-fg)] transition">help@eventech.cloud</a>
          </div>
        </footer>
      </main>
    </MotionRoot>
  );
}
