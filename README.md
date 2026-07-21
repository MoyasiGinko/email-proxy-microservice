# Email Proxy Microservice (Vercel Serverless)

Standalone Vercel Serverless Email Proxy microservice for English Connect AI.
Bypasses host outbound SMTP port blocks (e.g. Render) by providing a secure HTTPS POST API endpoint that dispatches transactional emails via Gmail.

## API Endpoint

`POST /send-email`

### Headers:
- `Content-Type: application/json`
- `X-Proxy-Secret: <PROXY_SECRET>`

### Body:
```json
{
  "to": "recipient@example.com",
  "subject": "Verification Code",
  "body": "Your OTP code is 123456"
}
```

## Deployment

Deploy directly to Vercel:
1. Connect this repository to Vercel.
2. Set Environment Variables: `PROXY_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASS`.
3. Done!