import crypto from "crypto";

const TOKEN_SECRET =
  process.env.PASSWORD_RESET_SECRET ||
  process.env.SUPABASE_SECRET_KEY ||
  "your-secret-key-change-in-production";
const PASSWORD_RESET_EXPIRY_MINUTES = 15;

export interface PasswordResetTokenPayload {
  userId: string;
  email: string;
  codeHash: string;
  type: "password_reset";
  expiresAt: number;
}

/**
 * Generates a 6-digit numeric verification code
 */
const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hashes a code using SHA-256
 */
const hashCode = (code: string): string => {
  return crypto.createHash("sha256").update(code).digest("hex");
};

/**
 * Generates a password reset token with a hashed 6-digit code.
 * Returns both the token (to send to client) and the code (to send in email).
 * The code is hashed inside the token so it's safe to send the token to the client.
 */
export const generatePasswordResetToken = (
  userId: string,
  email: string,
): { token: string; code: string } => {
  const expiresAt = Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000;
  const code = generateVerificationCode();
  const codeHash = hashCode(code);

  const payload: PasswordResetTokenPayload = {
    userId,
    email,
    codeHash,
    type: "password_reset",
    expiresAt,
  };

  const payloadString = JSON.stringify(payload);
  const hmac = crypto.createHmac("sha256", TOKEN_SECRET);
  hmac.update(payloadString);
  const signature = hmac.digest("hex");

  const token =
    Buffer.from(payloadString).toString("base64url") + "." + signature;
  return { token, code };
};

/**
 * Verifies a password reset token (signature and expiry only).
 * Used for the final reset step after code has been verified.
 */
export const verifyPasswordResetToken = (
  token: string,
): PasswordResetTokenPayload | null => {
  try {
    const [payloadBase64, signature] = token.split(".");

    if (!payloadBase64 || !signature) {
      return null;
    }

    const payloadString = Buffer.from(payloadBase64, "base64url").toString(
      "utf-8",
    );
    const payload: PasswordResetTokenPayload = JSON.parse(payloadString);

    // Verify this is a password reset token
    if (payload.type !== "password_reset") {
      return null;
    }

    // Verify signature
    const hmac = crypto.createHmac("sha256", TOKEN_SECRET);
    hmac.update(payloadString);
    const expectedSignature = hmac.digest("hex");

    if (signature !== expectedSignature) {
      return null;
    }

    // Check expiration
    if (Date.now() > payload.expiresAt) {
      return null;
    }

    return payload;
  } catch (error) {
    console.error("Error verifying password reset token:", error);
    return null;
  }
};

/**
 * Verifies a 6-digit code against a password reset token.
 * Used when user enters the code manually.
 */
export const verifyPasswordResetCode = (
  token: string,
  code: string,
): PasswordResetTokenPayload | null => {
  const payload = verifyPasswordResetToken(token);

  if (!payload) {
    return null;
  }

  // Hash the input code and compare with the stored hash
  const inputCodeHash = hashCode(code);
  if (inputCodeHash !== payload.codeHash) {
    return null;
  }

  return payload;
};
