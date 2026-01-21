import nodemailer from "nodemailer";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

const getTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "127.0.0.1",
    port: parseInt(process.env.SMTP_PORT || "54325", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  });
};

export const emailService = {
  sendEmail: async ({ to, subject, html }: SendEmailParams): Promise<void> => {
    const transporter = getTransporter();
    const from = process.env.SMTP_FROM || "noreply@connectobpc.com";

    await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });
  },
};
