"use client";

import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.87v2.33A9 9 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.97 10.72a5.41 5.41 0 0 1 0-3.44V4.95H.87a9 9 0 0 0 0 8.1l3.1-2.33z"/>
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A8.98 8.98 0 0 0 9 0 9 9 0 0 0 .87 4.95l3.1 2.33C4.68 5.16 6.66 3.58 9 3.58z"/>
    </svg>
  );
}

const ENABLED = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === "1";

export function GoogleButton({ next }: { next?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const redirectTo = new URL("/auth/callback", window.location.origin);
    if (next) redirectTo.searchParams.set("next", next);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo.toString() },
    });
    if (error) {
      setBusy(false);
      setError(error.message);
    }
    // otherwise the browser is on its way to Google
  }

  if (!ENABLED) return null;
  return (
    <div>
      <button type="button" onClick={onClick} disabled={busy} className="mx-btn-ghost w-full flex items-center justify-center gap-2.5">
        <GoogleMark />
        {busy ? "Opening Google..." : "Continue with Google"}
      </button>
      {error && <p role="alert" className="mx-err mt-3">{error}</p>}
    </div>
  );
}

export function OrDivider() {
  if (!ENABLED) return null;
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="h-px flex-1 bg-[rgba(60,40,20,0.14)]" />
      <span className="text-xs mx-dim">or</span>
      <div className="h-px flex-1 bg-[rgba(60,40,20,0.14)]" />
    </div>
  );
}
