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
      <div className="text-center py-6">
        <p className="text-2xl font-semibold tracking-[-0.03em] mb-2">You are on the list.</p>
        <p className="text-sm mx-dim">We will write to {email} when your invite is ready.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-2xl font-semibold tracking-[-0.03em]">Join the waitlist</p>
      <div>
        <label htmlFor="wl-email" className="text-[13px] font-medium block mb-1.5">Work email</label>
        <input id="wl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@agency.com"
          className="mx-input" />
      </div>
      <div>
        <label htmlFor="wl-agency" className="text-[13px] font-medium block mb-1.5">Agency <span className="mx-dim font-normal">(optional)</span></label>
        <input id="wl-agency" type="text" value={agency} onChange={(e) => setAgency(e.target.value)}
          placeholder="Aurora Events"
          className="mx-input" />
      </div>
      <div>
        <label htmlFor="wl-note" className="text-[13px] font-medium block mb-1.5">What do you produce? <span className="mx-dim font-normal">(optional)</span></label>
        <textarea id="wl-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="Galas, brand launches, conferences..."
          className="mx-input resize-none" />
      </div>
      <button type="submit" disabled={state === "sending"}
        className="mx-btn">
        {state === "sending" ? "Joining..." : "Get early access"}
      </button>
      {state === "error" && <p className="mx-err text-center">Something went wrong. Try again or email help@eventech.cloud.</p>}
      <p className="text-[13px] mx-dim text-center">No spam. One invite email, then only what matters.</p>
    </form>
  );
}
