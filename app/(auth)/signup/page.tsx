"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthFrame, Field } from "@/components/landing/auth-card";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { Turnstile, TURNSTILE_SITE_KEY } from "@/components/auth/turnstile";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";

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
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [emailHint, setEmailHint] = useState<string | null>(null);
  const onToken = useCallback((t: string | null) => setCaptcha(t), []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (TURNSTILE_SITE_KEY && !captcha) {
      setError("Please complete the check below.");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const { error: signUpError } = await supabase.auth.signUp({ email, password, options: captcha ? { captchaToken: captcha } : undefined });
    if (signUpError) {
      setBusy(false);
      setError(/already registered/i.test(signUpError.message) ? "An account already exists for this email." : signUpError.message);
      if (/already registered/i.test(signUpError.message)) setShowLogin(true);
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
      if (j.code === "signin") setShowLogin(true);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <AuthFrame buddy="show" title={inviteToken ? "Join your agency" : "Create your agency"} sub={inviteToken ? "Accept the invite and join the workspace." : "One minute to your first digital crew."}>
      {!inviteToken && (
        <>
          <GoogleButton />
          <OrDivider />
        </>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        {!inviteToken && <Field id="agency" label="Agency name" required value={agency} onChange={(e) => setAgency(e.target.value)} placeholder="e.g. Lighthouse Events" />}
        <Field id="name" label="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Field id="email" label="Work email" type="email" required autoComplete="email" value={email}
          onChange={(e) => { setEmail(e.target.value); if (emailHint) setEmailHint(null); }}
          onBlur={() => { if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email.trim())) setEmailHint("That email address does not look complete."); }} />
        {emailHint && <p className="text-xs mx-acc -mt-2">{emailHint}</p>}
        <Field id="password" label="Password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Turnstile onToken={onToken} />
        {error && <p role="alert" className="mx-err">{error}{showLogin && <> <Link href="/login" className="underline font-medium">Log in</Link></>}</p>}
        <button type="submit" disabled={busy} className="mx-btn">{busy ? "Setting up..." : inviteToken ? "Join workspace" : "Create workspace"}</button>
      </form>
      <p className="mt-6 text-sm mx-dim text-center">
        Already have an account? <Link href="/login" className="mx-acc font-medium">Log in</Link>
      </p>
    </AuthFrame>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <SignupForm />
    </Suspense>
  );
}
