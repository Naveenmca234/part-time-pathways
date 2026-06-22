# Expo APK Build Guide

```bash
cd mobile-app
npm install
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Set backend URL before build:

```bash
EXPO_PUBLIC_API_URL=https://your-backend.onrender.com/api
```

Demo accounts:
- Worker: worker@ptp.com / Worker@123
- Work Giver: giver@ptp.com / Giver@123
- Admin: admin@ptp.com / Admin@123
