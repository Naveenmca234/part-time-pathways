# API Documentation

Base URL:

```txt
http://localhost:5000/api
```

## Auth

### Register

`POST /auth/register`

```json
{
  "name": "Naveen",
  "email": "worker@ptp.com",
  "phone": "9876543210",
  "password": "Worker@123",
  "role": "WORKER"
}
```

### Login

`POST /auth/login`

```json
{
  "email": "worker@ptp.com",
  "password": "Worker@123"
}
```

### Me

`GET /auth/me`

Headers:

```txt
Authorization: Bearer TOKEN
```

## Jobs

- `GET /jobs`
- `GET /jobs/recommended`
- `GET /jobs/:id`
- `POST /jobs` Work Giver only
- `PATCH /jobs/:id` Work Giver only
- `DELETE /jobs/:id` Work Giver/Admin only

## Applications

- `POST /applications/:jobId/apply` Worker only
- `GET /applications/my` Worker only
- `GET /applications/job/:jobId` Work Giver only
- `PATCH /applications/:id/status` Work Giver only

## Bookings

- `GET /bookings/my`
- `PATCH /bookings/:id/check-in` Worker only
- `PATCH /bookings/:id/check-out` Worker only
- `PATCH /bookings/:id/complete` Work Giver only

## Complaints

- `POST /complaints`
- `GET /complaints/my`
- `GET /complaints/admin` Admin only
- `PATCH /complaints/:id/reply` Admin only

## Admin

- `GET /admin/dashboard`
- `GET /admin/users`
- `PATCH /admin/users/:id/status`


## Field Verification APIs

### Check in with GPS

`PATCH /api/bookings/:id/check-in`

Body:

```json
{
  "latitude": 13.0827,
  "longitude": 80.2707,
  "address": "Chennai Central",
  "accuracy": 12
}
```

### Add geo-tagged proof image

`POST /api/bookings/:id/proof-images`

Body:

```json
{
  "imageUrl": "https://storage.example.com/proof.jpg",
  "type": "DURING",
  "note": "Work in progress",
  "latitude": 13.0827,
  "longitude": 80.2707,
  "address": "Chennai Central",
  "accuracy": 12,
  "capturedAt": "2026-06-22T12:00:00.000Z"
}
```

### Checkout and calculate work time

`PATCH /api/bookings/:id/check-out`

Body:

```json
{
  "latitude": 13.0828,
  "longitude": 80.2708,
  "address": "Chennai Central",
  "accuracy": 14
}
```

Response includes `totalWorkMinutes`, `totalWorkText`, check-in location, check-out location and location verification warning if any.


## Phase 4 Smart Field Intelligence API

### Booking Field Intelligence

```http
PATCH /api/bookings/:id/agree
Authorization: Bearer WORKER_TOKEN
```
Accepts digital job agreement before field work.

```http
PATCH /api/bookings/:id/check-in
Authorization: Bearer WORKER_TOKEN
Body: { "latitude": 13.0827, "longitude": 80.2707, "address": "Chennai Central", "accuracy": 12 }
```
Geo-fence verified check-in.

```http
POST /api/bookings/:id/route-points
Authorization: Bearer WORKER_TOKEN
Body: { "latitude": 13.0828, "longitude": 80.2708, "event": "TRACK" }
```
Stores live worker route and outside-fence count.

```http
POST /api/bookings/:id/proof-images
Authorization: Bearer WORKER_TOKEN
Body: { "imageUrl": "https://...", "type": "DURING", "latitude": 13.0827, "longitude": 80.2707 }
```
Adds geo-tagged proof with watermark text.

```http
PATCH /api/bookings/:id/check-out
Authorization: Bearer WORKER_TOKEN
Body: { "latitude": 13.0827, "longitude": 80.2707 }
```
Calculates total work time.

```http
POST /api/bookings/:id/completion-otp
Authorization: Bearer WORK_GIVER_TOKEN
```
Generates OTP and QR payload after proof review.

```http
PATCH /api/bookings/:id/verify-completion
Authorization: Bearer WORKER_TOKEN
Body: { "otp": "123456" }
```
Worker verifies completion.

```http
PATCH /api/bookings/:id/complete
Authorization: Bearer WORK_GIVER_TOKEN
```
Releases simulated payment and generates invoice.

### Skill Badge API

```http
GET /api/skills/tests
POST /api/skills/tests/submit
GET /api/skills/badges/my
```

### Safety SOS API

```http
POST /api/safety/alerts
GET /api/safety/alerts
PATCH /api/safety/alerts/:id/resolve
```

### Admin Intelligence API

```http
GET /api/admin/live-map
GET /api/admin/fraud
GET /api/admin/trust-leaderboard
GET /api/admin/reports/export?type=bookings
GET /api/admin/reports/export?type=payments
```


## Phase 5 AI + Verification APIs

### AI Assistant and Ranking
- `POST /api/ai/chat` - role-aware AI chat assistant for workers, work givers, and admin.
- `GET /api/ai/recommendations/jobs` - worker job recommendations with match score and explanation.
- `GET /api/ai/rank-workers/:jobId` - work giver/admin worker ranking for a job.
- `GET /api/ai/demand-forecast` - admin demand forecasting by category and location.

### Offline Sync
- `POST /api/offline/sync` - sync queued field events after network returns.
Supported event types: `AGREE`, `CHECK_IN`, `ROUTE_POINT`, `PROOF_IMAGE`, `CHECK_OUT`, `SOS`.

### Face Verification Attendance
- `POST /api/verification/bookings/:bookingId/face` - worker selfie verification for attendance.
- `PATCH /api/verification/bookings/:bookingId/face/review` - work giver/admin manual face review.

### PDF Documents
- `GET /api/documents/contracts/:bookingId.pdf` - digital job contract PDF.
- `GET /api/documents/certificates/me.pdf` - worker experience certificate PDF.
- `GET /api/documents/certificates/:userId.pdf` - admin/user certificate PDF.

### Business Model Add-ons
- `GET /api/business/plans` - subscription plans.
- `POST /api/business/plans/choose` - choose plan.
- `GET /api/business/referral/my` - get referral code and points.
- `POST /api/business/referral/apply` - apply referral.
- `GET /api/business/training` - in-app training modules.
- `POST /api/business/training/:moduleId/complete` - complete training and issue badge.
