import { verifyPasswordResetCode } from "@/connectobpc/auth/services/token.service";
import { ValidationError } from "@/connectobpc/errors";

interface VerifyPasswordResetOtpParams {
  token: string;
  code: string;
}

interface VerifyPasswordResetOtpResult {
  resetToken: string;
}

export class VerifyPasswordResetOtpAction {
  execute = async ({
    token,
    code,
  }: VerifyPasswordResetOtpParams): Promise<VerifyPasswordResetOtpResult> => {
    const payload = verifyPasswordResetCode(token, code);

    if (!payload) {
      throw new ValidationError("Invalid or expired code", {});
    }

    // The same token can be used for the reset step
    // since it's stateless and contains all necessary info
    return { resetToken: token };
  };
}
