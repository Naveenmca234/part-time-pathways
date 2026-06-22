# Software Requirements Specification (SRS)

## Project Title
AI-Based Part-Time Job Matching Platform with Geo-Fencing, Trust Intelligence, Face Verification, Smart Worker Recommendation, and Admin Review Analytics.

## 1. Introduction
Part Time Pathways is a mobile and web platform that connects part-time Workers with Work Givers. It solves the problem of finding trustworthy short-term work and reliable workers by using smart job matching, booking management, field verification, wallet, complaints, analytics, and admin moderation.

## 2. Scope
The system contains:
- Mobile app for Workers and Work Givers
- Website landing page
- Admin panel
- Backend REST API
- MongoDB database
- Documentation and deployment guide

## 3. Users
- Worker
- Work Giver
- Admin

## 4. Functional Requirements
### Worker
- Register/login
- Manage profile, skills, availability and documents
- Search and filter jobs
- Save job filters
- Apply for jobs
- View bookings/calendar
- Check-in/check-out using geo-fence
- Upload geo-tag proof images
- Complete face verification
- Use SOS safety alert
- View wallet, certificates, ratings and notifications

### Work Giver
- Register/login
- Post/edit/delete jobs
- Manage applications
- Accept/reject workers
- Shortlist reliable workers
- View replacement suggestions
- Verify work completion using OTP/QR
- Rate workers
- View invoices and spending

### Admin
- Manage users, jobs, bookings, payments and complaints
- View dashboard analytics
- Review verification queue
- Detect fraud risk
- View live map and trust leaderboard
- Export CSV/PDF reports

## 5. Non-Functional Requirements
- Clean responsive UI
- TypeScript codebase
- JWT authentication
- Role-based access control
- REST API design
- Error handling and validation
- Seed data for demo
- Deployment-ready configuration

## 6. Hardware and Software Requirements
- Node.js
- MongoDB Atlas/local MongoDB
- Expo Go or Android emulator
- Browser for website/admin
- VS Code

## 7. Constraints
- Payment is simulated for academic demo.
- Face verification uses demo-safe scoring and can later be replaced with a production ML API.
- Map rendering is map-ready; Google Maps/Mapbox keys can be added later.
