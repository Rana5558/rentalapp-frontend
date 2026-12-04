# Space Rental Mobile App (Expo MVP)

Expo + TypeScript + Expo Router frontend MVP for the space rental marketplace.

## Stack

- Expo SDK 58
- Expo Router
- TypeScript
- AsyncStorage (demo session)
- Demo repository (mock data) ready to swap for real API services

## Run

```bash
cd apps
npm install
npm start
```

Then open in Expo Go / Android emulator / iOS simulator.

## Backend integration

The app talks to the Express API via `EXPO_PUBLIC_API_URL` (see `.env`).

1. Start MongoDB-connected backend: `cd ../backend && npm run dev`
2. Start Expo: `npm start`

Seeded login accounts (created on first backend start):

- Booker: `alex@example.com` / `password123`
- Host: `jordan@example.com` / `password123`

Welcome “Explore / Continue as host” buttons log into those seeded API users.

**Android emulator:** use `http://10.0.2.2:5000/api/v1` in `.env`.  
**Physical device:** use your computer’s LAN IP.

Payments are still not real — checkout creates a pending booking on the API.

## Main journeys

### Booker
Explore → Search → Space details → Configure booking → Demo checkout → Confirmation → My bookings

### Host
Dashboard → My spaces → Add/Edit listing → Booking requests (accept/reject)

## Project layout

```text
app/                 # Expo Router screens
src/
  components/        # Shared UI
  context/           # AppProviders / session
  data/              # Mock catalog
  services/          # demoRepository + API client stub
  theme/             # Design tokens
  types/             # Domain types
  utils/             # Pricing / dates
```

## Scripts

```bash
npm start
npm run android
npm run ios
npm run typecheck
```

## Backend

API base URL: `EXPO_PUBLIC_API_URL` (see `.env.example`).  
Health client: `src/services/api.ts` — marketplace endpoints are not wired yet.
