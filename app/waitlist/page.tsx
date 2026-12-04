import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WaitlistForm } from "./waitlist-form";

const lightVars: React.CSSProperties = {
  ["--bg" as string]: "#f6f3ed", ["--panel" as string]: "#fdfcf9", ["--panel-raised" as string]: "#efeae1",
  ["--border" as string]: "rgb(46 38 28 / 0.10)", ["--border-strong" as string]: "rgb(46 38 28 / 0.18)",
  ["--text" as string]: "#1f1c17", ["--text-dim" as string]: "#5f584c", ["--text-faint" as string]: "#968e7e",
  ["--accent" as string]: "#c45b38", ["--accent-soft" as string]: "rgb(196 91 56 / 0.11)", ["--ok" as string]: "#3f7a52",
};

export const metadata = { title: "Early access - Cuedelta" };

export default function Waitlist() {
  return (
    <main style={lightVars} className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link href="/" className="font-title text-xl leading-none tracking-tight">Cuedelta</Link>
        <Link href="/" className="text-sm text-dim hover:text-[var(--text)] transition flex items-center gap-1.5">
          <ArrowLeft size={14} /> Back to site
        </Link>
      </header>

      <section className="max-w-4xl mx-auto px-6 pt-12 md:pt-20 pb-24">
        <div className="grid md:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-faint mb-5">Early access</p>
            <h1 className="font-title text-4xl md:text-5xl leading-tight">Your next event gets a crew, not a chatbot.</h1>
            <p className="text-dim mt-5 leading-relaxed">
              We are letting agencies in gradually so every crew stays sharp. Join the list and we will invite
              you as soon as a spot opens, founding pricing locked in for early members.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-dim">
              <li>Free Starter plan when your invite lands</li>
              <li>Founding pricing on Studio and Agency, for life</li>
              <li>A direct line to the team building Cuedelta</li>
            </ul>
          </div>
          <div className="panel rounded-2xl p-8">
            <WaitlistForm />
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)]">
        <div className="max-w-4xl mx-auto px-6 py-8 flex items-center justify-between text-xs text-faint">
          <span className="font-title text-base">Cuedelta</span>
          <p>Built by Eventech LLC</p>
          <a href="mailto:help@eventech.cloud" className="hover:text-[var(--text)] transition">help@eventech.cloud</a>
        </div>
      </footer>
    </main>
  );
}
