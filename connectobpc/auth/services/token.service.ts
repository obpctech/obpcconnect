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

export interface LoginOtpTokenPayload {
  userId: string;
  email: string;
  codeHash: string;
  type: "login_otp";
  expiresAt: number;
}

export type TokenPayload = PasswordResetTokenPayload | LoginOtpTokenPayload;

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

const createToken = (
  payload: TokenPayload,
): { token: string; code: string } => {
  const payloadString = JSON.stringify(payload);
  const hmac = crypto.createHmac("sha256", TOKEN_SECRET);
  hmac.update(payloadString);
  const signature = hmac.digest("hex");

  const token =
    Buffer.from(payloadString).toString("base64url") + "." + signature;
  return { token, code: "" };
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

  const { token } = createToken(payload);
  return { token, code };
};

export const generateLoginOtpToken = (
  userId: string,
  email: string,
): { token: string; code: string } => {
  const expiresAt = Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000;
  const code = generateVerificationCode();
  const codeHash = hashCode(code);

  const payload: LoginOtpTokenPayload = {
    userId,
    email,
    codeHash,
    type: "login_otp",
    expiresAt,
  };

  const { token } = createToken(payload);
  return { token, code };
};

/**
 * Verifies a token (signature and expiry only).
 */
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const [payloadBase64, signature] = token.split(".");

    if (!payloadBase64 || !signature) {
      return null;
    }

    const payloadString = Buffer.from(payloadBase64, "base64url").toString(
      "utf-8",
    );
    const payload: TokenPayload = JSON.parse(payloadString);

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
    console.error("Error verifying token:", error);
    return null;
  }
};

export const verifyPasswordResetToken = (
  token: string,
): PasswordResetTokenPayload | null => {
  const payload = verifyToken(token);
  if (!payload || payload.type !== "password_reset") return null;
  return payload as PasswordResetTokenPayload;
};

export const verifyLoginOtpToken = (
  token: string,
): LoginOtpTokenPayload | null => {
  const payload = verifyToken(token);
  if (!payload || payload.type !== "login_otp") return null;
  return payload as LoginOtpTokenPayload;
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

export const verifyLoginOtpCode = (
  token: string,
  code: string,
): LoginOtpTokenPayload | null => {
  const payload = verifyLoginOtpToken(token);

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
