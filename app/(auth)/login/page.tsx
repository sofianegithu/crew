"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame, Field } from "@/components/landing/auth-card";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setError(e);
  }, []);

  async function onReset(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const redirectTo = new URL("/auth/callback", window.location.origin);
    redirectTo.searchParams.set("next", "/login/reset");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectTo.toString() });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    setResetSent(true);
  }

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

  return (
    <AuthFrame title="Welcome back" sub="Your crew kept working. Log in to see what needs you.">
      <GoogleButton />
      <OrDivider />
      {resetMode ? (
        resetSent ? (
          <p className="text-sm mx-dim text-center">Reset link sent. Open the email from this device and choose a new password.</p>
        ) : (
          <form onSubmit={onReset} className="space-y-4">
            <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {error && <p role="alert" className="mx-err">{error}</p>}
            <button type="submit" disabled={busy} className="mx-btn">{busy ? "Sending..." : "Send reset link"}</button>
            <button type="button" onClick={() => { setResetMode(false); setError(null); }} className="w-full text-sm mx-acc text-center">Back to log in</button>
          </form>
        )
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Field id="password" label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="text-right -mt-2">
            <button type="button" onClick={() => { setResetMode(true); setError(null); }} className="text-xs mx-acc">Forgot password?</button>
          </div>
          {error && <p role="alert" className="mx-err">{error}</p>}
          <button type="submit" disabled={busy} className="mx-btn">{busy ? "Logging in..." : "Log in"}</button>
        </form>
      )}
      <p className="mt-6 text-sm mx-dim text-center">
        New agency? <Link href="/signup" className="mx-acc font-medium">Create your workspace</Link>
      </p>
    </AuthFrame>
  );
}
