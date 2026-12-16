import nodemailer from 'nodemailer';
import { ENV, isWorkersRuntime } from '../config/env.js';

let transporter = null;
let transporterSignature = '';

const getTransporter = () => {
  if (isWorkersRuntime()) {
    return null;
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = ENV;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  const sig = `${SMTP_HOST}:${SMTP_PORT}:${SMTP_USER}:${SMTP_PASS}`;
  if (!transporter || transporterSignature !== sig) {
    try {
      transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: Number(SMTP_PORT) === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS,
        },
      });
      transporterSignature = sig;
    } catch (err) {
      console.warn('[Nodemailer] SMTP transport setup failed:', err.message);
      return null;
    }
  }

  return transporter;
};

const sendViaResend = async ({ to, subject, html, text }) => {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${ENV.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: ENV.EMAIL_FROM,
      to: Array.isArray(to) ? to : [to],
      subject,
      text: text || undefined,
      html: html || undefined,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Resend email API failed (${res.status})`);
  }
  return { success: true, messageId: data.id };
};

export const sendEmail = async ({ to, subject, html, text }) => {
  // 1. Prefer HTTPS email API (Resend) when configured — works natively in Cloudflare Workers & Node
  if (ENV.RESEND_API_KEY) {
    try {
      return await sendViaResend({ to, subject, html, text });
    } catch (err) {
      console.error('[Resend] Failed to send email:', err.message);
      return { success: false, error: err.message };
    }
  }

  // 2. Standard SMTP via Nodemailer in Node.js (Workers restricts raw outbound SMTP ports)
  if (isWorkersRuntime()) {
    console.warn(
      `[Email Skipped in Workers (${to})] Raw SMTP is not supported in Cloudflare Workers. Set RESEND_API_KEY to send emails. Subject: "${subject}"`
    );
    return { success: true, simulated: true, reason: 'smtp_unsupported_in_workers' };
  }

  const smtpTransporter = getTransporter();
  if (!smtpTransporter) {
    console.log(`[Email Mock (${to})] Subject: "${subject}"\n${text || html?.replace(/<[^>]+>/g, '') || ''}`);
    return { success: true, simulated: true };
  }

  try {
    const info = await smtpTransporter.sendMail({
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
