import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { z } from "zod";
import { VerifyLoginOtpAction } from "@/connectobpc/auth/actions/VerifyLoginOtpAction";
import {
  AbstractError,
  ValidationError,
  UnexpectedError,
} from "@/connectobpc/errors";

const VerifySchema = z.object({
  token: z.string().min(1),
  code: z.string().length(6),
});

export const POST = async (request: Request) => {
  try {
    const body = await request.json();

    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError("Invalid data", {
        errors: parsed.error.issues,
      });
    }

    // We don't need origin anymore as we don't rely on redirect loop
    const result = await new VerifyLoginOtpAction().execute({
      token: parsed.data.token,
      code: parsed.data.code,
    });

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
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options),
              );
            } catch {
              // The `setAll` method was called from a Server Component.
            }
          },
        },
      },
    );

    // Set the session validation directly
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: result.session.access_token,
      refresh_token: result.session.refresh_token,
    });

    if (sessionError) {
      throw new UnexpectedError("Failed to set session", {
        originalError: sessionError,
      });
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    if (error instanceof AbstractError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: "Código inválido ou expirado" },
      { status: 500 },
    );
  }
};
