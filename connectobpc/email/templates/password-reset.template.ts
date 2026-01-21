interface PasswordResetTemplateParams {
  userName: string;
  otpCode: string;
  expirationMinutes: number;
}

export const getPasswordResetEmailTemplate = ({
  userName,
  otpCode,
  expirationMinutes,
}: PasswordResetTemplateParams): string => {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Recuperação de Senha</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f7;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 0;">
        <table role="presentation" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background-color: #1a1a2e; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">
                OBPC Connect
              </h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 20px; color: #1a1a2e; font-size: 20px; font-weight: 600;">
                Olá, ${userName}!
              </h2>
              <p style="margin: 0 0 20px; color: #51545e; font-size: 16px; line-height: 1.6;">
                Recebemos uma solicitação para redefinir a senha da sua conta. Use o código abaixo para continuar:
              </p>
              
              <!-- OTP Code Box -->
              <table role="presentation" style="width: 100%; border-collapse: collapse; margin: 30px 0;">
                <tr>
                  <td align="center">
                    <div style="display: inline-block; padding: 20px 40px; background-color: #f4f4f7; border-radius: 8px; border: 2px dashed #1a1a2e;">
                      <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a2e;">
                        ${otpCode}
                      </span>
                    </div>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 0 0 10px; color: #51545e; font-size: 14px; line-height: 1.6;">
                ⏱️ Este código é válido por <strong>${expirationMinutes} minutos</strong>.
              </p>
              <p style="margin: 0 0 20px; color: #51545e; font-size: 14px; line-height: 1.6;">
                Se você não solicitou esta redefinição, ignore este e-mail. Sua senha permanecerá inalterada.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 40px; background-color: #f4f4f7; border-radius: 0 0 8px 8px; text-align: center;">
              <p style="margin: 0; color: #9a9ea6; font-size: 12px;">
                © ${new Date().getFullYear()} OBPC Connect. Todos os direitos reservados.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
};
