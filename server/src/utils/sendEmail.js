import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';

let transporter = null;

if (ENV.SMTP_HOST && ENV.SMTP_USER && ENV.SMTP_PASS) {
  try {
    transporter = nodemailer.createTransport({
      host: ENV.SMTP_HOST,
      port: Number(ENV.SMTP_PORT),
      secure: Number(ENV.SMTP_PORT) === 465,
      auth: {
        user: ENV.SMTP_USER,
        pass: ENV.SMTP_PASS,
      },
    });
  } catch (err) {
    console.warn('[Nodemailer] SMTP transport setup failed:', err.message);
  }
}

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    console.log(`[Email Mock (${to})] Subject: "${subject}"\n${text || html?.replace(/<[^>]+>/g, '') || ''}`);
    return { success: true, simulated: true };
  }

  try {
    const info = await transporter.sendMail({
      from: ENV.EMAIL_FROM,
      to,
      subject,
      text: text || '',
      html: html || '',
    });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Nodemailer] Failed to send email:', err.message);
    return { success: false, error: err.message };
  }
};
