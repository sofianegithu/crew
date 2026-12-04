import { Buddy } from "@/components/landing/buddy";
import { Shell } from "@/components/landing/shell";
import { WaitlistForm } from "./waitlist-form";

export const metadata = { title: "Early access - Cuedelta" };

export default function Waitlist() {
  return (
    <Shell>
      <section className="max-w-6xl mx-auto px-5 md:px-10 pt-12 md:pt-20 pb-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[13px] font-medium tracking-wide mx-acc">Early access</p>
            <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[1.02]">Your next event gets a crew, not a chatbot.</h1>
            <p className="mx-dim mt-5 leading-relaxed max-w-lg">
              We let agencies in gradually so every crew stays sharp. Join the list and we will invite you as soon as a spot opens, with founding pricing locked in.
            </p>
            <ul className="mt-7 space-y-3 text-[15px]">
              {["Free Starter plan when your invite lands", "Founding pricing on Studio and Agency, for life", "A direct line to the team building Cuedelta"].map((t) => (
                <li key={t} className="flex items-center gap-3"><span className="size-1.5 rounded-full bg-[var(--mx-acc)]" />{t}</li>
              ))}
            </ul>
            <div className="mt-9 flex items-end -space-x-3">
              {(["creative", "budget", "show", "comms", "boss"] as const).map((k, i) => <Buddy key={k} kind={k} state={i % 2 ? "queued" : "done"} size={72} />)}
            </div>
          </div>
          <div className="mx-card p-7 md:p-9"><WaitlistForm /></div>
        </div>
      </section>
    </Shell>
  );
}
