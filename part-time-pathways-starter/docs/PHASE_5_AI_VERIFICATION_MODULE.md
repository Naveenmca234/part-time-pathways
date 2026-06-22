# Phase 5: AI + Verification + Business Intelligence Upgrade

## Added Modules

1. AI Chat Assistant
   - Role-aware assistant for workers, work givers, and admin.
   - Helps with job search, earnings, worker ranking, fraud explanation, contracts, certificates, and field verification.

2. AI Worker Ranking
   - Work Giver can rank applicants for a job.
   - Scoring factors: skill match, distance, trust score, rating, completed jobs, fraud risk, and availability readiness.

3. Demand Forecasting
   - Admin can view high-demand job categories and active locations.
   - Uses job volume, location activity, and average wage to generate a demand score.

4. Offline Field Sync
   - Field actions can be queued when network is weak.
   - Supported events: agreement, check-in, route point, proof image, checkout, and SOS.
   - Backend ignores duplicate client event IDs.

5. Face Verification Attendance
   - Worker captures selfie before attendance verification.
   - Demo-safe match score and liveness score are stored on the booking.
   - Manual Work Giver/Admin review is available.

6. PDF Job Contract
   - Contract PDF includes worker, work giver, location, amount, geo-fence rules, and safety terms.

7. Worker Certificate PDF
   - Certificate includes completed jobs, trust score, rating, skills, and paid earnings.

8. Referral, Subscription, and Training
   - Referral code and points.
   - Free / Pro / Business plans.
   - In-app training modules issue skill badges and improve verification score.

## New Backend Routes

- `POST /api/ai/chat`
- `GET /api/ai/recommendations/jobs`
- `GET /api/ai/rank-workers/:jobId`
- `GET /api/ai/demand-forecast`
- `POST /api/offline/sync`
- `POST /api/verification/bookings/:bookingId/face`
- `PATCH /api/verification/bookings/:bookingId/face/review`
- `GET /api/documents/contracts/:bookingId.pdf`
- `GET /api/documents/certificates/me.pdf`
- `GET /api/business/plans`
- `POST /api/business/plans/choose`
- `GET /api/business/referral/my`
- `POST /api/business/referral/apply`
- `GET /api/business/training`
- `POST /api/business/training/:moduleId/complete`

## Demo Explanation

This upgrade makes Part Time Pathways look like a complete field-work startup platform. It does not only list jobs. It verifies the worker, tracks location, proves work with geo-tag evidence, ranks workers intelligently, detects fraud, supports poor network conditions, and generates professional documents.
