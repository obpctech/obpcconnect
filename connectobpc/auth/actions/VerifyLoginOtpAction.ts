import { verifyLoginOtpCode } from "@/connectobpc/auth/services/token.service";
import { UnauthorizedError, UnexpectedError } from "@/connectobpc/errors";
import { supabaseAdmin } from "@/lib/supabase/admin";

interface VerifyLoginOtpParams {
  token: string;
  code: string;
  origin?: string;
}

interface VerifyLoginOtpResult {
  session: {
    access_token: string;
    refresh_token: string;
  };
  user: {
    id: string;
    email?: string;
  };
}

export class VerifyLoginOtpAction {
  execute = async ({
    token,
    code,
    origin,
  }: VerifyLoginOtpParams): Promise<VerifyLoginOtpResult> => {
    const payload = verifyLoginOtpCode(token, code);

    if (!payload || payload.type !== "login_otp") {
      throw new UnauthorizedError("Código inválido ou expirado");
    }

    // 1. Generate magic link to get a valid token hash
    const { data: linkData, error } =
      await supabaseAdmin.auth.admin.generateLink({
        type: "magiclink",
        email: payload.email,
        options: {
          // Redirect URL is not strictly used since we exchange server-side,
          // but good practice to keep it valid.
          redirectTo: "http://localhost:3000/auth/callback",
        },
      });

    if (error || !linkData.properties?.action_link) {
      console.error("VerifyLoginOtpAction: Error generating link", error);
      throw new UnexpectedError("Failed to generate login link", {
        originalError: error,
      });
    }

    // 2. Consume the magic link server-side to get the auth code
    // We use redirect: 'manual' to intercept the redirect to our callback
    const response = await fetch(linkData.properties.action_link, {
      method: "GET",
      redirect: "manual",
    });

    const location = response.headers.get("location");
    console.log("VerifyLoginOtpAction: Redirect location", location);

    if (!location) {
      throw new UnexpectedError(
        "Magic link did not return a redirect location",
      );
    }

    // 3. Extract the 'code' from the location header
    const redirectUrl = new URL(location, "http://localhost:3000");
    const codeExchange = redirectUrl.searchParams.get("code");

    if (!codeExchange) {
      throw new UnexpectedError(
        "Failed to extract code from redirect location",
      );
    }

    // 4. Exchange the code for a session
    const { data: sessionData, error: sessionError } =
      await supabaseAdmin.auth.exchangeCodeForSession(codeExchange);

    if (sessionError || !sessionData.session || !sessionData.user) {
      console.error(
        "VerifyLoginOtpAction: Error exchanging code",
        sessionError,
      );
      throw new UnexpectedError("Failed to exchange code for session", {
        originalError: sessionError,
      });
    }

    return {
      session: {
        access_token: sessionData.session.access_token,
        refresh_token: sessionData.session.refresh_token,
      },
      user: {
        id: sessionData.user.id,
        email: sessionData.user.email,
      },
    };
  };
}
