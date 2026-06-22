# Deployment Guide

## Backend deployment
Recommended free/low-cost options:
- Render
- Railway
- Koyeb

Steps:
1. Push project to GitHub.
2. Create MongoDB Atlas database.
3. Add environment variables from `backend/.env.example`.
4. Build command: `npm install && npm run build`
5. Start command: `npm start`
6. Seed command locally or via one-time console: `npm run seed`

## Website deployment
Recommended:
- Vercel

Steps:
1. Import GitHub repository in Vercel.
2. Select `website` as root directory.
3. Add backend API URL if needed.
4. Deploy.

## Mobile app testing
1. Install Expo Go on phone.
2. Run:
   ```bash
   cd mobile-app
   npm install
   npx expo start
   ```
3. Scan QR code.

## APK build
1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Login:
   ```bash
   eas login
   ```
3. Configure:
   ```bash
   eas build:configure
   ```
4. Build APK:
   ```bash
   eas build -p android --profile preview
   ```

## Environment variables
Backend requires:
- PORT
- MONGO_URI
- JWT_SECRET
- JWT_EXPIRES_IN
- CLIENT_URL
