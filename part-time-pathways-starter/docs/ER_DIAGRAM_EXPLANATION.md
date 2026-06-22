# ER Diagram Explanation

## Main entities
1. User
2. Profile
3. Job
4. Application
5. Booking
6. Payment
7. Review
8. Notification
9. Message
10. Complaint
11. SafetyAlert
12. SkillBadge
13. SavedFilter
14. WorkerShortlist

## Relationships
- One User has one Profile.
- One Work Giver posts many Jobs.
- One Job has many Applications.
- One Worker can submit many Applications.
- Accepted Application creates a Booking.
- One Booking belongs to one Job, one Worker, and one Work Giver.
- One Booking can have one Payment.
- One Booking can have many proof images and route points.
- Users can receive many Notifications.
- Users can raise Complaints related to Bookings.
- Workers can have many SkillBadges.
- Workers can save many SavedFilters.
- Work Givers can shortlist many Workers.

## Important cardinality
- User 1:1 Profile
- WorkGiver 1:M Job
- Job 1:M Application
- Worker 1:M Application
- Job 1:M Booking
- Booking 1:1 Payment
- User 1:M Notification
- Booking 1:M Complaint
