# Offility

Expo + TypeScript + Expo Router app to discover and book nearby flexible workspaces.

## Brand

Coral `#FF6B6B` · Navy `#1D3557` · Soft White `#F8F9FA` · Poppins  
Design tokens live in `src/theme/tokens.ts`.

## Stack

- Expo SDK 58
- Expo Router
- TypeScript
- AsyncStorage (session)
- Express API (`app-backend`)

## Run

```bash
npm install
npm start
```

Then open in Expo Go / Android emulator / iOS simulator.

## Backend integration

The app talks to the Express API via `EXPO_PUBLIC_API_URL` (see `.env`).

1. Start MongoDB-connected backend: `cd app-backend && npm run dev`
2. Start Expo: `npm start`

Seeded login accounts (created on first backend start):

- Booker: `alex@example.com` / `password123`
- Host: `jordan@example.com` / `password123`

**Android emulator:** use `http://10.0.2.2:5000/api/v1` in `.env`.  
**Physical device:** use your computer’s LAN IP.

Payments are still not real — checkout creates a pending booking on the API.

## Main journeys

### Booker
Explore → Search → Workspace details → Configure booking → Demo checkout → Confirmation → My bookings

### Host
Dashboard → My workspaces → Add/Edit listing → Booking requests (accept/reject)

## Project layout

```text
app/                 # Expo Router screens
src/
  components/        # Shared UI
  context/           # AppProviders / session
  data/              # Mock catalog
  services/          # API client
  theme/             # Design tokens (Offility brand)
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
