# Security & Privacy Architecture

## 1. Data Collection & Privacy Policy

- **Zero Tracking**: No Google Analytics, cookies, pixels, or trackers are embedded.
- **Contact Inquiries**: Information submitted via `/contact` is transmitted directly to `gamesbrickstar@gmail.com`.
- **No Third-Party Sharing**: Data is strictly used for replying to legitimate developer inquiries.

## 2. Anti-Abuse & Rate Limiting

The `/api/contact` endpoint implements:
- **Rate Limiting**: In-memory IP tracking limiting requests to 5 per minute per IP address.
- **Validation**: Strict validation of name, email format (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`), and message length (max 5,000 characters).
- **HTTP 429 & 400**: Returns appropriate error status codes with descriptive client error messaging.

## 3. Security Headers & Boundaries

- All client inputs are sanitized.
- No database credentials, API secrets, or private keys are exposed to the client bundle (`NEXT_PUBLIC_` prefixes are restricted to public URLs only).
