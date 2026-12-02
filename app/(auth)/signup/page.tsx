"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const inviteToken = params.get("invite");
  const [agency, setAgency] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const { error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      setBusy(false);
      setError(signUpError.message);
      return;
    }
    const res = await fetch("/api/auth/create-agency", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ agencyName: agency, displayName: name, inviteToken }),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Could not create the workspace. Try logging in instead.");
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <main className="min-h-dvh flex items-center justify-center px-6">
      <div className="panel w-full max-w-sm p-8">
        <h1 className="font-title text-3xl mb-1">
          {inviteToken ? "Join your agency" : "Create your agency"}
        </h1>
        <p className="text-dim text-sm mb-6">
          {inviteToken ? "Accept the invite and join the workspace." : "One minute to your first AI crew."}
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
          {!inviteToken && (
            <div>
              <label htmlFor="agency" className="block text-xs text-dim mb-1">Agency name</label>
              <input id="agency" required value={agency} onChange={(e) => setAgency(e.target.value)}
                placeholder="e.g. Lighthouse Events"
                className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
            </div>
          )}
          <div>
            <label htmlFor="name" className="block text-xs text-dim mb-1">Your name</label>
            <input id="name" required value={name} onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs text-dim mb-1">Work email</label>
            <input id="email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs text-dim mb-1">Password</label>
            <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
          </div>
          {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={busy}
            className="w-full py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-50">
            {busy ? "Setting up..." : inviteToken ? "Join workspace" : "Create workspace"}
          </button>
        </form>
        <p className="mt-6 text-xs text-faint text-center">
          Already have an account? <Link href="/login" className="text-[var(--accent)]">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh flex items-center justify-center"><div className="skeleton w-full max-w-sm h-96" /></main>}>
      <SignupForm />
    </Suspense>
  );
}
