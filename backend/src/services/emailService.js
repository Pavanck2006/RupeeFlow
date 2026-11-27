/**
 * Email service for RupeeFlow.
 * Uses Nodemailer with SMTP to send password reset emails.
 */

import nodemailer from "nodemailer";

let transporter = null;

const getTransporter = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const user = process.env.SMTP_USER?.trim();
  const rawPass = process.env.SMTP_PASS?.trim();
  const pass = host === "smtp.gmail.com" && rawPass ? rawPass.replace(/\s+/g, "") : rawPass;

  if (!host || !user || !pass) {
    throw new Error("SMTP email configuration is incomplete");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: String(process.env.SMTP_PORT) === "465",
      auth: {
        user,
        pass,
      },
    });
  }
  return transporter;
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  const mailOptions = {
    from: `"RupeeFlow" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: "Password Reset Request - RupeeFlow",
    text: `You requested a password reset for your RupeeFlow account. Open this link to set a new password (expires in 15 minutes): ${resetUrl}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Password Reset - RupeeFlow</title>
        </head>
        <body style="font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; color: #1e293b;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td align="center" style="padding: 40px 0;">
                <table width="100%" max-width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  <tr>
                    <td align="center" style="padding: 40px 40px 20px 40px;">
                      <div style="width: 48px; height: 48px; background-color: #0284c7; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center;">
                        <span style="color: #ffffff; font-weight: bold; font-size: 24px;">R</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 0 40px 30px 40px;">
                      <h1 style="font-size: 24px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0; text-align: center;">Reset Your Password</h1>
                      <p style="font-size: 16px; color: #64748b; line-height: 1.6; text-align: center; margin: 0 0 30px 0;">
                        You requested a password reset for your RupeeFlow account. Click the button below to set a new password:
                      </p>
                      <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="display: inline-block; background-color: #0284c7; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">Reset Password</a>
                      </div>
                      <p style="font-size: 14px; color: #94a3b8; text-align: center; margin: 0;">
                        This link will expire in 15 minutes. If you didn't request this, please ignore this email.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding: 30px 40px 40px 40px; border-top: 1px solid #e2e8f0;">
                      <p style="font-size: 12px; color: #94a3b8; margin: 0;">
                        © ${new Date().getFullYear()} RupeeFlow. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  };

  return await getTransporter().sendMail(mailOptions);
};
