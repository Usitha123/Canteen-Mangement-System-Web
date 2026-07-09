import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Role-to-path mapping:
 *   admin          → /admindashboard
 *   canteen_owner  → /canteendashboard
 *   cashier        → /cashierdashboard
 */
const ROLE_DASHBOARD: Record<string, string> = {
  admin: "/admindashboard",
  canteen_owner: "/canteendashboard",
  cashier: "/cashierdashboard",
};

/** Public paths that don't require authentication */
const PUBLIC_PATHS = ["/", "/forgot_password", "/auth/callback"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths through
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  // Create a response so we can read & set cookies
  const response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session — this also reads the auth cookie
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not logged in → redirect to login
  if (!user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/";
    return NextResponse.redirect(loginUrl);
  }

  // Fetch the user's profile to check their role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = (profile?.role as string) ?? null;

  // Determine which dashboard path the request is targeting
  const targetDashboard = Object.values(ROLE_DASHBOARD).find((d) =>
    pathname.startsWith(d)
  );

  if (targetDashboard) {
    const expectedRole = Object.keys(ROLE_DASHBOARD).find(
      (r) => ROLE_DASHBOARD[r] === targetDashboard
    );

    if (!role || role !== expectedRole) {
      // User doesn't have the right role → redirect to their own dashboard (or login)
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = role ? (ROLE_DASHBOARD[role] ?? "/") : "/";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Match all dashboard routes
    "/admindashboard/:path*",
    "/canteendashboard/:path*",
    "/cashierdashboard/:path*",
  ],
};
