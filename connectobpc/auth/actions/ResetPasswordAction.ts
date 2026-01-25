import { verifyPasswordResetToken } from "@/connectobpc/auth/services/token.service";
import { authService } from "@/connectobpc/auth/services/auth.service";
import { ValidationError } from "@/connectobpc/errors";

interface ResetPasswordParams {
  resetToken: string;
  newPassword: string;
}

export class ResetPasswordAction {
  execute = async ({
    resetToken,
    newPassword,
  }: ResetPasswordParams): Promise<void> => {
    const payload = verifyPasswordResetToken(resetToken);

    if (!payload) {
      console.error("Invalid or expired reset token");
      throw new ValidationError("Invalid or expired reset token", {});
    }

    await authService.updatePassword(payload.userId, newPassword);
  };
}
