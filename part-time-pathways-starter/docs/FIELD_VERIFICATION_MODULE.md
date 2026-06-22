# Field Verification Module

This upgrade makes Part Time Pathways stronger than a normal part-time job app.

## Purpose

When a Worker accepts a job, the app records:

1. Correct assigned job location
2. Worker check-in GPS location
3. Worker check-out GPS location
4. Total time spent at the workplace
5. Geo-tagged proof photos of assigned work
6. Distance between worker GPS and job GPS
7. Work Giver verification before payment

## Worker Flow

1. Worker opens accepted booking.
2. Worker taps **Check Current GPS Location**.
3. Worker taps **Check In** at the assigned job location.
4. Backend saves latitude, longitude, address, accuracy, check-in time and distance from job location.
5. Worker captures **Before / During / After** proof photo.
6. Each proof photo stores image URL, GPS, address, timestamp, booking ID and job title.
7. Worker taps **Check Out**.
8. Backend calculates total work minutes and readable time like `3 hr 20 min`.
9. Work Giver reviews proof and confirms completion.
10. Payment is released in simulated wallet.

## Work Giver Flow

Work Giver can see:

- Worker check-in time
- Worker check-out time
- Total time spent
- Check-in location
- Check-out location
- Distance from assigned job location
- Geo-tag proof images
- Location warning if worker is outside allowed radius

## Admin Flow

Admin can audit:

- Fake check-in attempts
- Location mismatch warnings
- Proof image history
- Time spent per booking
- Complaints with proof

## Database Additions

### jobs

- latitude
- longitude
- allowedRadiusMeters

### bookings

- checkInLocation
- checkOutLocation
- locationVerified
- locationWarning
- totalWorkMinutes
- totalWorkText
- proofImages[]

### proofImages[]

- imageUrl
- type: BEFORE / DURING / AFTER / OTHER
- note
- latitude
- longitude
- address
- accuracy
- capturedAt
- distanceFromJobMeters
- geoTagText

## API Endpoints

```txt
PATCH /api/bookings/:id/check-in
POST  /api/bookings/:id/proof-images
PATCH /api/bookings/:id/check-out
PATCH /api/bookings/:id/complete
```

## Validation Rules

- Worker must send latitude and longitude for check-in.
- Worker must send latitude and longitude for checkout.
- Worker must attach at least one proof image before completion.
- Backend compares worker GPS with job GPS.
- If worker is outside allowed radius, backend returns a warning.
- Work Giver cannot complete booking until check-in, checkout and proof image exist.

## Why this is extraordinary

This module proves that the worker actually reached the correct assigned place, spent real time there, and submitted work proof with geo-tag data. This improves trust, safety and payment transparency.
