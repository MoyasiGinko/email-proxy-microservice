const nodemailer = require("nodemailer");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, X-Proxy-Secret"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const PROXY_SECRET = process.env.PROXY_SECRET || "my-secret-proxy-key-123";
  const GMAIL_USER = process.env.SMTP_USER || process.env.EMAIL_USER || "aniversestudio.av@gmail.com";
  const GMAIL_PASS = (process.env.SMTP_PASS || process.env.EMAIL_PASS || "twgqquvhhyztpjty").replace(/\s+/g, "");

  const secret = req.headers["x-proxy-secret"];
  if (secret !== PROXY_SECRET) {
    return res.status(401).json({ error: "Unauthorized: Invalid proxy secret" });
  }

  const { to, from, subject, body, html } = req.body;

  if (!to || !subject || (!body && !html)) {
    return res.status(400).json({ error: "Missing required fields: to, subject, and body/html" });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: from || `"Aniverse Inc." <${GMAIL_USER}>`,
      to,
      subject,
      text: body,
      html: html || undefined,
    });

    return res.status(200).json({
      success: true,
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({
      error: error.message || "Failed to send email",
    });
  }
};
