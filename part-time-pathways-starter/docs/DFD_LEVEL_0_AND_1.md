# Data Flow Diagram Explanation

## Level 0 DFD
External entities:
- Worker
- Work Giver
- Admin

Main process:
- Part Time Pathways Platform

Data stores:
- User Database
- Job Database
- Booking Database
- Payment Database
- Complaint Database
- Notification Database

High-level flow:
1. Worker registers, searches jobs, applies, checks in, uploads proof and receives payment.
2. Work Giver posts jobs, manages applications, verifies completion and rates worker.
3. Admin manages users, jobs, complaints, fraud risk, verification queue and reports.

## Level 1 DFD
### Process 1: Authentication
Input: name, email, phone, password, role
Output: JWT token and role-based access

### Process 2: Job Management
Input: job title, category, location, time, amount
Output: searchable job list and matching score

### Process 3: Application and Booking
Input: worker application
Output: accepted/rejected status and booking record

### Process 4: Field Verification
Input: GPS check-in, route points, proof image, OTP/QR
Output: verified work duration, geo status and fraud score

### Process 5: Payment and Review
Input: completed booking
Output: simulated payment, invoice and rating

### Process 6: Admin Analytics
Input: platform records
Output: dashboard, verification queue, fraud reports and PDF exports
