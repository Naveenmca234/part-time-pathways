# Phase 4: Smart Trust & Field Intelligence Module

This module upgrades Part Time Pathways from a normal job booking app into a field-verification based smart job platform.

## Added modules

1. Geo-fence check-in and checkout
2. Live work timer
3. Worker route tracking
4. Geo-tagged work proof with watermark text
5. QR / OTP job completion verification
6. Trust score system
7. AI fraud detection
8. Smart payment invoice
9. Worker skill test and badge
10. Emergency safety SOS
11. Admin live map dashboard
12. CSV report export

## Field workflow

1. Work Giver posts job with latitude, longitude and allowed radius.
2. Worker applies for job.
3. Work Giver accepts worker and booking is created.
4. Worker accepts digital job agreement.
5. Worker checks in only inside assigned geo-fence.
6. App tracks route points during work.
7. Worker uploads BEFORE / DURING / AFTER geo-tag proof images.
8. Worker checks out and total work duration is calculated.
9. Work Giver generates OTP/QR after checking proof.
10. Worker verifies completion using OTP/QR.
11. Work Giver releases simulated payment.
12. Invoice is generated and trust/fraud scores are updated.

## Fraud detection signals

- Check-in outside assigned job radius
- Checkout outside assigned job radius
- Route moved outside geo-fence
- Very short work duration
- No proof image
- Proof image captured away from job location
- Same proof image reused
- Complaints or low trust history

## Trust score formula summary

Trust score is calculated from:

- User verification
- Rating
- Completed jobs
- Location verified bookings
- Skill badges
- Cancellation count
- Complaint count

## Important API endpoints

```http
PATCH /api/bookings/:id/agree
PATCH /api/bookings/:id/check-in
POST  /api/bookings/:id/route-points
POST  /api/bookings/:id/proof-images
PATCH /api/bookings/:id/check-out
POST  /api/bookings/:id/completion-otp
PATCH /api/bookings/:id/verify-completion
PATCH /api/bookings/:id/complete
GET   /api/bookings/:id/intelligence
POST  /api/safety/alerts
GET   /api/admin/live-map
GET   /api/admin/fraud
GET   /api/admin/trust-leaderboard
GET   /api/admin/reports/export?type=bookings
```

## Demo explanation

This module proves that the worker actually reached the correct location, spent measurable time there, submitted geo-tagged proof, completed work with Work Giver OTP, and received a smart invoice. Admin can identify fake check-ins and high-risk bookings.
