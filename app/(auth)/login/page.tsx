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
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setError(e);
  }, []);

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
      <form onSubmit={onSubmit} className="space-y-4">
        <Field id="email" label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="password" label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="mx-err">{error}</p>}
        <button type="submit" disabled={busy} className="mx-btn">{busy ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="mt-6 text-sm mx-dim text-center">
        New agency? <Link href="/signup" className="mx-acc font-medium">Create your workspace</Link>
      </p>
    </AuthFrame>
  );
}
