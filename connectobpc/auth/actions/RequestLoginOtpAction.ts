import { userRepository } from "@/connectobpc/users/repositories/user.repository";
import { emailService } from "@/connectobpc/email/services/email.service";
import { getLoginOtpEmailTemplate } from "@/connectobpc/email/templates/login-otp.template";
import { generateLoginOtpToken } from "@/connectobpc/auth/services/token.service";

const OTP_EXPIRATION_MINUTES = 15;

interface RequestLoginOtpParams {
  email: string;
}

interface RequestLoginOtpResult {
  token: string;
}

export class RequestLoginOtpAction {
  execute = async ({
    email,
  }: RequestLoginOtpParams): Promise<RequestLoginOtpResult | null> => {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // For security, don't reveal if email exists
      // Return a fake token to prevent enumeration
      const { token } = generateLoginOtpToken("fake-user-id", email);
      return { token };
    }

    const { token, code } = generateLoginOtpToken(user.id, email);

    const emailHtml = getLoginOtpEmailTemplate({
      userName: user.name,
      otpCode: code,
      expirationMinutes: OTP_EXPIRATION_MINUTES,
    });

    await emailService.sendEmail({
      to: user.email,
      subject: "Código de Acesso - OBPC Connect",
      html: emailHtml,
    });

    return { token };
  };
}
