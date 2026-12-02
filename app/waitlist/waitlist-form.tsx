"use client";

import { useState } from "react";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [agency, setAgency] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState("sending");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: email.trim(), agency: agency.trim(), note: note.trim() }),
    });
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") {
    return (
      <div className="text-center py-8">
        <p className="font-title text-2xl mb-2">You are on the list.</p>
        <p className="text-sm text-dim">We will write to {email} when your invite is ready.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="font-title text-2xl">Join the waitlist</p>
      <div>
        <label htmlFor="wl-email" className="text-xs text-dim block mb-1.5">Work email</label>
        <input id="wl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@agency.com"
          className="w-full bg-transparent hairline rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)] transition placeholder:text-[var(--text-faint)]" />
      </div>
      <div>
        <label htmlFor="wl-agency" className="text-xs text-dim block mb-1.5">Agency <span className="text-faint">(optional)</span></label>
        <input id="wl-agency" type="text" value={agency} onChange={(e) => setAgency(e.target.value)}
          placeholder="Aurora Events"
          className="w-full bg-transparent hairline rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)] transition placeholder:text-[var(--text-faint)]" />
      </div>
      <div>
        <label htmlFor="wl-note" className="text-xs text-dim block mb-1.5">What do you produce? <span className="text-faint">(optional)</span></label>
        <textarea id="wl-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="Galas, brand launches, conferences..."
          className="w-full bg-transparent hairline rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[var(--border-strong)] transition placeholder:text-[var(--text-faint)] resize-none" />
      </div>
      <button type="submit" disabled={state === "sending"}
        className="w-full px-4 py-3 rounded-xl bg-[var(--accent)] text-white font-medium text-sm hover:opacity-90 transition disabled:opacity-50">
        {state === "sending" ? "Joining..." : "Get early access"}
      </button>
      {state === "error" && <p className="text-xs text-[var(--danger,#b43b2e)] text-center">Something went wrong. Try again or email help@eventech.cloud.</p>}
      <p className="text-[11px] text-faint text-center">No spam. One invite email, then only what matters.</p>
    </form>
  );
}
