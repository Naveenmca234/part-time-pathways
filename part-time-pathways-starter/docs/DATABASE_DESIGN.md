# Database Design

## users

- id
- name
- email
- phone
- passwordHash
- role: WORKER | WORK_GIVER | ADMIN
- profileImage
- verified
- status: ACTIVE | BLOCKED
- createdAt
- updatedAt

## profiles

- userId
- location
- latitude
- longitude
- bio
- skills
- interests
- availability
- rating
- completedJobs
- documents

## jobs

- workGiverId
- title
- description
- category
- location
- latitude
- longitude
- date
- startTime
- endTime
- amount
- requiredWorkers
- filledWorkers
- status
- createdAt

## applications

- jobId
- workerId
- status
- message
- appliedAt

## bookings

- jobId
- workerId
- workGiverId
- status
- checkInTime
- checkOutTime
- proofImage
- completedAt

## payments

- bookingId
- workerId
- workGiverId
- amount
- commission
- status
- paymentMode
- createdAt

## reviews

- bookingId
- fromUserId
- toUserId
- rating
- comment
- createdAt

## notifications

- userId
- title
- message
- type
- read
- createdAt

## messages

- bookingId
- senderId
- receiverId
- message
- createdAt

## complaints

- bookingId
- raisedBy
- againstUserId
- reason
- description
- status
- adminReply
- createdAt
