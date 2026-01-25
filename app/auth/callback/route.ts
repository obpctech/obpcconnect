import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get("next") ?? "/";

  console.log("Auth Callback Request:", {
    url: request.url,
    code: code ? "Present" : "Missing",
    next,
    origin,
    baseUrl: process.env.NEXT_PUBLIC_APP_URL,
  });

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                console.log("Setting cookie:", name);
                cookieStore.set(name, value, options);
              });
            } catch (error) {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
              console.error("Error setting cookies:", error);
            }
          },
        },
      },
    );
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      console.log("Exchange successful. Session user:", data.session?.user?.id);

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? origin;
      const redirectUrl = `${baseUrl}${next}`;

      console.log("Redirecting to:", redirectUrl);
      return NextResponse.redirect(redirectUrl);
    } else {
      console.error("Auth callback error during exchange:", error);
    }
  } else {
    console.error("Auth callback called without code");
  }

  // return the user to an error page with instructions
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? origin;
  return NextResponse.redirect(`${baseUrl}/login?error=auth_code_error`);
}
