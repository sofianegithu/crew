import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

/** Refreshes the Supabase session cookie on app and admin routes; records first-touch signup source on public pages. */
const PUBLIC_TRACKED = ["/", "/pricing", "/signup", "/login"];

/** First-touch signup source: utm_source / ref param, else the external referrer host, else direct. */
function trackSource(req: NextRequest, res: NextResponse) {
  if (req.cookies.get("cd_src")) return;
  const q = req.nextUrl.searchParams;
  let src = q.get("utm_source") || q.get("ref") || "";
  if (!src) {
    try {
      const h = new URL(req.headers.get("referer") ?? "").hostname.replace(/^www\./, "");
      if (h && h !== req.nextUrl.hostname) src = h;
    } catch {}
  }
  if (!src && req.nextUrl.pathname !== "/") return; // only mark "direct" on the landing page
  res.cookies.set("cd_src", (src || "direct").toLowerCase().slice(0, 60), { maxAge: 60 * 60 * 24 * 30, path: "/", sameSite: "lax" });
}

export async function middleware(req: NextRequest) {
  if (PUBLIC_TRACKED.includes(req.nextUrl.pathname)) {
    const r = NextResponse.next();
    trackSource(req, r);
    return r;
  }
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    }
  );
  // Verify the signed token locally (asymmetric keys, cached): no network call to the auth server on every request.
  const { data: claimsData } = await supabase.auth.getClaims();
  const user = claimsData?.claims?.sub ? { id: claimsData.claims.sub as string } : null;
  if (!user && (req.nextUrl.pathname.startsWith("/app") || req.nextUrl.pathname.startsWith("/admin"))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return res;
}

export const config = { matcher: ["/", "/pricing", "/signup", "/login", "/app/:path*", "/admin/:path*"] };
