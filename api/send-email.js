import nodemailer from 'nodemailer'

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, X-Proxy-Secret'
  )

  // Handle OPTIONS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Security Secret check
  const secretHeader = req.headers['x-proxy-secret']
  const expectedSecret = process.env.PROXY_SECRET || 'my-secret-proxy-key-123'
  if (secretHeader !== expectedSecret) {
    return res.status(401).json({ error: 'Unauthorized: Invalid proxy secret' })
  }

  const { to, subject, body } = req.body || {}

  if (!to || !body) {
    return res.status(400).json({ error: "Missing required fields: 'to' and 'body'" })
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER || 'aniversestudio.av@gmail.com',
        pass: process.env.GMAIL_APP_PASS || 'wtml sztd bflr phox',
      },
    })

    const info = await transporter.sendMail({
      from: process.env.DEFAULT_FROM_EMAIL || 'English Connect AI <aniversestudio.av@gmail.com>',
      to,
      subject: subject || 'English Connect AI — Verification Code',
      text: body,
    })

    return res.status(200).json({
      status: 'sent',
      to,
      messageId: info.messageId,
    })
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Internal server error' })
  }
}
