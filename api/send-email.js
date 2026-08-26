import nodemailer from "nodemailer";

const DEFAULT_CONFIG = {
  PROXY_SECRET: "my-secret-proxy-key-123",
  GMAIL_USER: "aniversestudio.av@gmail.com",
  GMAIL_APP_PASS: "twgqquvhhyztpjty",
  DEFAULT_FROM_EMAIL: "aniverse-inc <aniversestudio.av@gmail.com>",
  DEFAULT_SUBJECT: "Notification",
};

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, X-Proxy-Secret"
  );

  // Handle OPTIONS preflight
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Security Secret check
  const secretHeader = req.headers["x-proxy-secret"];
  const expectedSecret = process.env.PROXY_SECRET || DEFAULT_CONFIG.PROXY_SECRET;
  if (secretHeader !== expectedSecret) {
    return res.status(401).json({ error: "Unauthorized: Invalid proxy secret" });
  }

  const { to, from, subject, body, html } = req.body || {};

  if (!to || (!body && !html)) {
    return res.status(400).json({ error: "Missing required fields: 'to' and 'body'/'html'" });
  }

  try {
    const gmailUser = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.GMAIL_USER || DEFAULT_CONFIG.GMAIL_USER;
    const rawPass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_APP_PASS || DEFAULT_CONFIG.GMAIL_APP_PASS;
    const gmailPass = (rawPass || "").replace(/\s+/g, "");
    const fromEmail = from || process.env.DEFAULT_FROM_EMAIL || DEFAULT_CONFIG.DEFAULT_FROM_EMAIL;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const info = await transporter.sendMail({
      from: fromEmail,
      to,
      subject: subject || DEFAULT_CONFIG.DEFAULT_SUBJECT,
      text: body,
      html: html || undefined,
    });

    return res.status(200).json({
      status: "sent",
      success: true,
      to,
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
}
