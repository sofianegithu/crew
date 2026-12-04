import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function getServerSupabase() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component; session refresh happens in middleware/route handlers.
          }
        },
      },
    }
  );
}

/** Current user + their agency membership, or null when signed out. */
export async function getSessionContext() {
  const supabase = await getServerSupabase();
  // Local token verification (no auth-server round trip). Admin and signup routes still use getUser.
  const { data: claimsData } = await supabase.auth.getClaims();
  const c = claimsData?.claims;
  if (!c?.sub) return { supabase, user: null, member: null };
  const user = { id: c.sub as string, email: (c.email as string | undefined) ?? null };
  const { data: member } = await supabase
    .from("members")
    .select("id, agency_id, role, display_name, email")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return { supabase, user, member };
}
