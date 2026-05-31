import nodemailer from 'nodemailer';
import { getNodemailerConfig } from '@/lib/env';

export async function sendPasswordResetEmail(to: string, code: string): Promise<void> {
  const config = getNodemailerConfig();
  const transporter = nodemailer.createTransport(config);

  const mailOptions = {
    from: config.from,
    to,
    subject: 'Password Reset Code - Freedom Tech Center',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p style="color: #666;">You requested a password reset for your Freedom Tech Center account.</p>
        <p style="color: #666;">Your password reset code is:</p>
        <div style="background: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
          <span style="font-size: 32px; font-weight: bold; color: #333; letter-spacing: 5px;">${code}</span>
        </div>
        <p style="color: #666;">This code expires in 15 minutes.</p>
        <p style="color: #999; font-size: 12px;">If you did not request this, you can ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Failed to send reset email');
  }
}
