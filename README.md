# Email Proxy Microservice (Vercel Serverless)

Standalone Vercel Serverless Email Proxy microservice.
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
  "from": "Optional Sender Name <sender@example.com>",
  "subject": "Notification (Optional - Defaults to 'Notification')",
  "body": "Your email content body"
}
```

## Deployment

Deploy directly to Vercel:
1. Connect this repository to Vercel.
2. Set Environment Variables: `PROXY_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASS`.
3. Done!