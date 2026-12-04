"use client";

import { Star } from "lucide-react";
import { REPO_URL } from "@/lib/brand";
import { GithubMark } from "./github";
import { Reveal } from "./motion";

const LINES = [
  "git clone " + REPO_URL,
  "cd crew && npm install",
  "cp .env.example .env.local",
  "npm run dev",
];

export function OpenSource() {
  return (
    <section id="open-source" className="max-w-6xl mx-auto px-5 sm:px-6 py-12 md:py-20">
      <Reveal>
        <div className="panel rounded-3xl p-8 md:p-14 grid md:grid-cols-2 gap-10 items-center relative overflow-hidden">
          <div>
            <p className="text-[11px] tracking-widest uppercase text-faint">Open source</p>
            <h2 className="mt-3 text-3xl md:text-5xl font-semibold tracking-[-0.03em] leading-[1.06]">Read the code. Run it yourself.</h2>
            <p className="text-dim mt-4 max-w-md leading-relaxed">
              Cuedelta is built in the open. Browse the source, follow along, file an issue or star the repo.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--text)] text-[var(--bg)] font-medium">
                <GithubMark /> View on GitHub
              </a>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl hairline bg-[var(--panel)] font-medium">
                <Star size={15} /> Star the repo
              </a>
            </div>
          </div>
          <div className="rounded-2xl bg-[#1f1c17] text-[#ede8dd] p-5 font-mono text-[13px] leading-7 overflow-x-auto">
            <div className="flex gap-1.5 mb-3"><span className="h-2.5 w-2.5 rounded-full bg-[#e0685a]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#d9a441]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#6fa87f]/80" /></div>
            {LINES.map((l) => (
              <div key={l} className="whitespace-nowrap"><span className="text-[#d97757]">$</span> {l}</div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
