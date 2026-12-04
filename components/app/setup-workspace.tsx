"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** For a signed-in account that has no workspace yet: name it and continue without signing up again. */
export function SetupWorkspace() {
  const router = useRouter();
  const [agency, setAgency] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/create-agency", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ agencyName: agency, displayName: name }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setBusy(false);
      setError(j.error ?? "Could not create the workspace. Try again.");
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 text-left">
      <input className="mx-input" required placeholder="Agency name, e.g. Lighthouse Events" value={agency} onChange={(e) => setAgency(e.target.value)} aria-label="Agency name" />
      <input className="mx-input" required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Your name" />
      {error && <p role="alert" className="mx-err">{error}</p>}
      <button type="submit" disabled={busy} className="mx-btn">{busy ? "Creating..." : "Create workspace"}</button>
    </form>
  );
}
