"use client";

import { Star } from "lucide-react";
import { REPO_URL } from "@/lib/brand";
import { GithubMark } from "./github";
import { Reveal } from "./motion";

const LINES = ["git clone " + REPO_URL, "cd cuedelta && npm install", "cp .env.example .env.local", "npm run dev"];

export function OpenSource() {
  return (
    <section id="open-source" className="border-t ed-line px-5 md:px-10 py-14 md:py-24 grid md:grid-cols-12 gap-10 items-center">
      <Reveal className="md:col-span-5">
        <p className="font-num uppercase tracking-[0.18em] text-[11px] ed-acc">Open source</p>
        <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[0.98]">Read the code. Run it yourself.</h2>
        <p className="ed-dim mt-5 max-w-md leading-relaxed">Cuedelta is built in the open. Browse the source, follow along, file an issue or star the repo.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3.5 bg-[var(--ed-ink)] text-[var(--ed-bg)] font-medium hover:bg-[var(--ed-acc)] transition"><GithubMark /> View on GitHub</a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3.5 border ed-line font-medium hover:bg-[var(--ed-ink)] hover:text-[var(--ed-bg)] transition"><Star size={15} /> Star the repo</a>
        </div>
      </Reveal>
      <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
        <div className="border ed-line bg-[#111110] text-[#f2efe8] p-5 font-num text-[13px] leading-7 overflow-x-auto shadow-[10px_10px_0_var(--ed-line)]">
          <p className="text-[11px] uppercase tracking-[0.18em] opacity-60 mb-3">terminal</p>
          {LINES.map((l) => <div key={l} className="whitespace-nowrap"><span className="text-[#e2744d]">$</span> {l}</div>)}
        </div>
      </Reveal>
    </section>
  );
}
