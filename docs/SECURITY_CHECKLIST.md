# Security Checklist

| Area | Implemented |
|---|---|
| Password hashing | bcryptjs |
| JWT access token | Yes |
| Refresh token | Yes |
| Logout token revoke | Yes |
| Role-based access | Yes |
| Blocked user protection | Yes |
| Rate limiting | Memory-based middleware |
| Helmet security headers | Yes |
| Input sanitization | Basic script/operator protection |
| Upload validation | File type and purpose validation |
| Audit logs | Admin-viewable AuditLog model |
| Error logs | ErrorLog model |
| Environment variables | .env.example and .env.production.example |

For production, use long random secrets and enable HTTPS on deployed URLs.
