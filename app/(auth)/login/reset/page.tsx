"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthFrame, Field } from "@/components/landing/auth-card";
import { getBrowserSupabase } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

/** Reached from the reset email (via /auth/callback): pick a new password while the recovery session is live. */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = getBrowserSupabase();
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/app");
    router.refresh();
  }

  return (
    <AuthFrame title="Choose a new password" sub="At least 8 characters. You will land in your workspace right after.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field id="password" label="New password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field id="confirm" label="Repeat it" type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p role="alert" className="mx-err">{error}</p>}
        <button type="submit" disabled={busy} className="mx-btn">{busy ? "Saving..." : "Save password"}</button>
      </form>
      <p className="mt-6 text-sm mx-dim text-center">
        Link expired? <Link href="/login" className="mx-acc font-medium">Ask for a new one</Link>
      </p>
    </AuthFrame>
  );
}
