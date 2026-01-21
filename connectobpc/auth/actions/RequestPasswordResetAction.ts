import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { emailService } from "@/connectobpc/email/services/email.service";
import { getPasswordResetEmailTemplate } from "@/connectobpc/email/templates/password-reset.template";
import { generatePasswordResetToken } from "@/connectobpc/auth/services/token.service";

const OTP_EXPIRATION_MINUTES = 15;

interface RequestPasswordResetParams {
  email: string;
}

interface RequestPasswordResetResult {
  token: string;
}

export class RequestPasswordResetAction {
  execute = async ({
    email,
  }: RequestPasswordResetParams): Promise<RequestPasswordResetResult | null> => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // For security, don't reveal if email exists
      // Return a fake token to prevent enumeration
      const { token } = generatePasswordResetToken("fake-user-id", email);
      return { token };
    }

    const { token, code } = generatePasswordResetToken(user.id, email);

    const emailHtml = getPasswordResetEmailTemplate({
      userName: user.name,
      otpCode: code,
      expirationMinutes: OTP_EXPIRATION_MINUTES,
    });

    await emailService.sendEmail({
      to: user.email,
      subject: "Recuperação de Senha - OBPC Connect",
      html: emailHtml,
    });

    return { token };
  };
}
