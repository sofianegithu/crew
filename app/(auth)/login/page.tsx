"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  async function onGoogle() {
    setError(null);
    const supabase = getBrowserSupabase();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/api/auth/oauth-callback` },
    });
    if (error) setError(error.message);
  }

  return (
    <main className="min-h-dvh flex items-center justify-center px-6">
      <div className="panel w-full max-w-sm p-8">
        <h1 className="font-title text-3xl mb-1">Welcome back</h1>
        <p className="text-dim text-sm mb-6">Log in to your agency workspace.</p>
        <button type="button" onClick={onGoogle}
          className="w-full py-2.5 mb-4 rounded-lg hairline text-sm font-medium hover:bg-[var(--panel-raised)] transition">
          Continue with Google
        </button>
        <p className="text-xs text-faint text-center mb-4">or use your email</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs text-dim mb-1">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs text-dim mb-1">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-base md:text-sm" />
          </div>
          {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={busy}
            className="w-full py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-50">
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="mt-6 text-xs text-faint text-center">
          New agency? <Link href="/signup" className="text-[var(--accent)]">Create your workspace</Link>
        </p>
      </div>
    </main>
  );
}
