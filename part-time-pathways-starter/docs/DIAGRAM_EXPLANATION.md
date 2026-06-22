# Diagram Explanation

## Use Case Diagram

Actors:

- Worker
- Work Giver
- Admin

Worker use cases:

- Register/Login
- Search jobs
- Apply job
- View bookings
- Check-in/check-out
- Upload proof
- View wallet
- Rate Work Giver
- Raise complaint

Work Giver use cases:

- Register/Login
- Post job
- Manage applications
- Accept/reject worker
- Confirm completion
- Make simulated payment
- Rate worker
- Raise complaint

Admin use cases:

- Manage users
- Manage jobs
- Manage bookings
- Manage payments
- Handle complaints
- View analytics

## ER Diagram

Important relationships:

- User has one Profile
- Work Giver creates many Jobs
- Worker applies for many Jobs through Applications
- Accepted Application creates Booking
- Booking creates Payment
- Booking can have Reviews
- Booking can have Messages
- Booking can have Complaints
- Admin manages all records
