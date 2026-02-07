# BarLine Mobile (Expo)

React Native frontend for the BarLine app — track wait times at Charleston bars.

---

## Prerequisites

- **Node.js** ≥ 18
- **Expo CLI** (comes via `npx`, no global install needed)
- **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- The BarLine backend running on `http://localhost:8000`

---

## Quick Start

```bash
# 1. Navigate to the mobile folder
cd mobile

# 2. Install dependencies
npm install

# 3. Start the Expo dev server
npx expo start
```

Then:
- **iOS Simulator**: Press `i` in the terminal (requires Xcode)
- **Android Emulator**: Press `a` in the terminal (requires Android Studio)
- **Expo Go on phone**: Scan the QR code shown in the terminal

---

## Connecting to the Backend

The API base URL is configured in `src/services/config.ts`.

### iOS Simulator / Android Emulator
The default `http://localhost:8000` works out of the box for iOS Simulator.
For Android Emulator, use `http://10.0.2.2:8000` (Android's alias for host localhost).

### Expo Go on a Physical Device
Your phone must be on the **same Wi-Fi network** as your dev machine.

1. Find your machine's local IP:
   ```bash
   # macOS
   ipconfig getifaddr en0
   ```
2. Update `BASE_URL` in `src/services/config.ts`:
   ```ts
   const BASE_URL = "http://192.168.x.x:8000";
   ```
3. Make sure your backend is listening on `0.0.0.0`:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port 8000
   ```

---

## Project Structure

```
mobile/
├── App.tsx                    # Root entry point
├── app.json                   # Expo manifest
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript config
├── babel.config.js            # Babel config
└── src/
    ├── navigation/
    │   └── AppNavigator.tsx   # Stack navigator (Home → Detail)
    ├── screens/
    │   ├── HomeScreen.tsx     # Bar list with search + pull-to-refresh
    │   └── BarDetailScreen.tsx# Single bar detail view
    ├── components/
    │   ├── BarCard.tsx        # Bar card for the list
    │   ├── LoadingState.tsx   # Loading spinner/skeleton
    │   └── ErrorState.tsx     # Error message with retry
    ├── services/
    │   ├── config.ts          # API base URL configuration
    │   └── api.ts             # API client (fetchBars, fetchBarDetail)
    ├── types/
    │   └── models.ts          # TypeScript interfaces matching backend
    └── theme/
        ├── colors.ts          # Color palette
        └── spacing.ts         # Spacing constants
```

---

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run ios` | Start on iOS Simulator |
| `npm run android` | Start on Android Emulator |
| `npm run web` | Start web version |
