# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability, please email security@regautoai.com

Please do NOT open a public issue for security vulnerabilities.

## Security Best Practices

### For Production Deployment:

1. **Change Default Credentials**
   - Update `VITE_ADMIN_EMAIL` and `VITE_ADMIN_PASSWORD_HASH` in environment variables
   - Never use `demo2024` password in production

2. **API Keys**
   - Keep your `VITE_GEMINI_API_KEY` secret
   - Use Netlify environment variables, not `.env.local`
   - Rotate keys regularly

3. **Backend Authentication**
   - The current admin authentication is CLIENT-SIDE ONLY (demo purposes)
   - For production, implement proper backend authentication with:
     - JWT tokens
     - Secure password hashing (bcrypt, argon2)
     - Rate limiting
     - Session management

4. **Database Security**
   - If using Baserow, keep API tokens in environment variables
   - Use row-level security policies
   - Implement proper access controls

5. **HTTPS Only**
   - Always use HTTPS in production
   - Enable HSTS headers
   - Netlify provides this automatically

## Known Limitations

- Admin authentication is client-side only (suitable for demo/internal use)
- Simple hash function used (not cryptographically secure)
- No rate limiting on login attempts
- No session timeout mechanism

## Recommendations for Production

1. Implement backend API with proper authentication
2. Use OAuth 2.0 or similar for admin access
3. Add CAPTCHA to prevent brute force attacks
4. Implement audit logging
5. Add Content Security Policy (CSP) headers
6. Enable CORS properly if using external APIs
