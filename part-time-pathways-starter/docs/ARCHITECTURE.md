# Final Architecture

```txt
Mobile App (React Native Expo)       Website + Admin (Next.js)
             \                         /
              \                       /
               REST API - Node Express TypeScript
                         |
                    MongoDB Atlas
                         |
              Auth / Jobs / Bookings / Wallet
```

## Request Flow

1. User opens mobile app or website.
2. User logs in through API.
3. Backend validates credentials and sends JWT token.
4. Frontend stores token and sends it in Authorization header.
5. Backend checks role and returns proper data.
6. Worker and Work Giver actions update jobs, applications, bookings, payments, notifications, and analytics.

## Modules

- Auth Module
- User/Profile Module
- Job Module
- Application Module
- Booking Module
- Payment Module
- Review Module
- Notification Module
- Chat Module
- Complaint Module
- Admin Analytics Module
