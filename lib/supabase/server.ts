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
type Member = { id: string; agency_id: string; role: string; display_name: string | null; email: string | null };
// Short-lived per-isolate cache of the membership row: it saves a database round trip on the polling routes.
// Entries expire after 30s, so a role change or removal takes effect within that window.
const MEMBER_TTL_MS = 30_000;
const memberCache = new Map<string, { at: number; member: Member | null }>();

export async function getSessionContext() {
  const supabase = await getServerSupabase();
  // Local token verification (no auth-server round trip). Admin and signup routes still use getUser.
  const { data: claimsData } = await supabase.auth.getClaims();
  const c = claimsData?.claims;
  if (!c?.sub) return { supabase, user: null, member: null };
  const user = { id: c.sub as string, email: (c.email as string | undefined) ?? null };
  const hit = memberCache.get(user.id);
  if (hit && Date.now() - hit.at < MEMBER_TTL_MS && hit.member) return { supabase, user, member: hit.member };
  const { data } = await supabase
    .from("members")
    .select("id, agency_id, role, display_name, email")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  const member = (data as Member | null) ?? null;
  if (member) {
    if (memberCache.size > 500) memberCache.clear();
    memberCache.set(user.id, { at: Date.now(), member });
  }
  return { supabase, user, member };
}
