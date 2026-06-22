# Part Time Pathways

**AI-Based Part-Time Job Matching and Booking Platform**

A full-stack final-year UG project that connects **Workers**, **Work Givers**, and **Admins** through job posting, smart matching, booking, wallet, complaints, ratings, and analytics.

## Stack

- Mobile App: React Native Expo + TypeScript
- Website: Next.js + TypeScript + Tailwind CSS
- Backend: Node.js Express + TypeScript
- Database: MongoDB + Mongoose
- Auth: JWT
- Storage-ready: Cloudinary/Supabase Storage can be added later

## Project Structure

```txt
part-time-pathways/
  mobile-app/
  website/
  backend/
  docs/
```

## Development Phases

1. Backend + database + authentication
2. Worker and Work Giver mobile app
3. Website landing page + admin dashboard
4. Wallet, complaints, reviews, notifications, chat
5. AI recommendation, reports, polish, testing

## Quick Start

Open three terminals.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Website

```bash
cd website
npm install
npm run dev
```

### Mobile App

```bash
cd mobile-app
npm install
npx expo start
```

## Demo Users After Seed

```txt
Admin: admin@ptp.com / Admin@123
Worker: worker@ptp.com / Worker@123
Work Giver: giver@ptp.com / Giver@123
```

Seed command:

```bash
cd backend
npm run seed
```


## New Upgrade Added: Field Verification

This version includes GPS based check-in/check-out, total work time calculation, and geo-tagged proof image support.

New mobile screen: `Field Verification`

New backend endpoints:

```txt
PATCH /api/bookings/:id/check-in
POST  /api/bookings/:id/proof-images
PATCH /api/bookings/:id/check-out
```

Install new mobile dependencies:

```bash
cd mobile-app
npx expo install expo-location expo-image-picker expo-media-library
```


## Phase 4 Upgrade: Smart Trust & Field Intelligence

Added extraordinary-level modules:

- Geo-fence based check-in/check-out
- Live route tracking and work timer
- Geo-tagged proof images with watermark text
- OTP/QR completion verification
- AI fraud detection
- Trust score calculation
- Skill badge test module
- Emergency SOS alerts
- Smart invoice with commission split
- Admin live map, fraud dashboard, trust leaderboard, CSV exports

New documentation file: `docs/SMART_FIELD_INTELLIGENCE_MODULE.md`

Run extra mobile dependencies if not installed:

```bash
cd mobile-app
npx expo install expo-location expo-image-picker expo-media-library
```


## Phase 5 AI + Verification Upgrade

Added AI chat assistant, AI worker ranking, demand forecasting, offline field sync, selfie/face attendance verification, PDF job contract, worker certificate, referral system, subscription plans, and in-app training badges.

Important docs:
- `docs/PHASE_5_AI_VERIFICATION_MODULE.md`
- `docs/SMART_FIELD_INTELLIGENCE_MODULE.md`

Main new mobile screen:
- `mobile-app/src/screens/main/AiWorkspaceScreen.tsx`

Main new backend modules:
- `/api/ai/*`
- `/api/offline/sync`
- `/api/verification/*`
- `/api/documents/*`
- `/api/business/*`


## Phase 6 Final Review Pack

Added demo mode, notification center, saved filters, worker shortlist, auto worker replacement, calendar, performance dashboard, employer reliability score, admin verification queue, PDF summary report, SRS, ER explanation, DFD, use case, test cases, viva questions, deployment guide and demo script.

Important new pages/endpoints:
- Website: `/review`
- Admin PDF: `GET /api/admin/reports/summary.pdf`
- Demo login: `POST /api/auth/demo-login/:role`
- Notifications: `GET /api/notifications`
- Saved filters: `POST /api/production/saved-filters`
- Replacement workers: `GET /api/production/replacement-workers/:jobId`

## Phase 7 Ultimate Final Pack

This version adds the final production/security/deployment layer:

- Refresh token authentication
- Forgot/reset password OTP
- Cloudinary/Supabase-ready upload metadata API
- Booking chat API
- Admin audit logs and error logs
- Rate limiting and input sanitization
- Docker and docker-compose
- GitHub Actions CI
- Postman collection
- Website `/final` and `/deployment` pages
- Mobile Final Complete Pack screen

After this phase, do not add more features. Start final testing, deployment, report, PPT and demo practice.
