# Viva Questions and Answers

## 1. What is Part Time Pathways?
It is an AI-based part-time job matching and booking platform that connects Workers and Work Givers with job search, booking, geo-fence attendance, proof upload, wallet, complaints and admin analytics.

## 2. What problem does it solve?
It reduces difficulty in finding nearby part-time jobs and improves trust between Workers and Work Givers through verification, ratings, geo-tag proof and admin monitoring.

## 3. Why did you use React Native?
React Native Expo allows building Android/iOS mobile apps using React and TypeScript. It is suitable because the project already had a React Native base.

## 4. Why did you use Node.js Express?
Express is lightweight and suitable for REST API development. It supports middleware for authentication, validation, role-based access and error handling.

## 5. What is AI matching in your project?
AI matching ranks jobs and workers based on skills, distance, availability, rating, trust score, completed jobs and fraud risk.

## 6. What is geo-fencing?
Geo-fencing verifies whether the worker is inside the assigned job radius before check-in/check-out.

## 7. How do you calculate work duration?
The system stores check-in and check-out timestamps and calculates total minutes and readable duration.

## 8. What is geo-tag proof?
Proof images store latitude, longitude, time, address, distance from job and watermark text.

## 9. What is trust score?
Trust score is calculated using ratings, completed jobs, verification, complaints, cancellations, punctuality and fraud risk.

## 10. What is fraud detection?
The system flags suspicious cases such as outside-location proof, very short duration, repeated cancellations and location mismatch.

## 11. Is payment real?
For academic demo, payment is simulated. The structure supports real payment gateways later.

## 12. What is the role of admin?
Admin manages users, jobs, bookings, complaints, payments, verification queue, fraud dashboard, reports and analytics.
