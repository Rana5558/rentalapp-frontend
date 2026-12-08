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

### Payments (Razorpay test / mock)

Checkout creates a Razorpay order, collects payment, verifies the signature on the API, then creates a **paid + pending** booking for host approval.

1. In `app-backend/.env`, either:
   - leave keys empty (or `RAZORPAY_MOCK=true`) for local **mock** success, or
   - set `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` from Razorpay Dashboard → **Test Mode**
2. Restart the backend, then use **Pay** on checkout.
3. With real test keys, use [Razorpay test cards](https://razorpay.com/docs/payments/payments/test-card-details/).

## Main journeys

### Chat & notifications
- **Messages** tab (booker + host): booking-linked chats, polished bubbles UI
- Open chat from booking detail (**Message host** / **Message guest**)
- In-app notification inbox + Profile toggles for message/booking alerts
- Push via `expo-notifications` + Expo Push Service (physical device / dev build; Android Expo Go has limited remote push on SDK 53+)

### GPS nearby (no maps)
- Explore/Search use device GPS (`expo-location`) only — results sort by distance.
- Hosts save coordinates with **Use GPS** or **Find address** when publishing.
- Restart the API after pulling so demo listings get latitude/longitude backfilled.

### Booker
Explore → Search (Use my location) → Workspace details → Configure booking → Razorpay checkout → Confirmation → My bookings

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

## Password reset

Forgot password sends a 6-digit code via SMTP when configured in `app-backend/.env`.  
Without SMTP (local/dev), the code is logged in the backend console and returned as `devResetCode` for testing in the app.

## Reviews

Tenants can write a review after a booking is **completed**, or after a **confirmed** booking’s end time has passed. Hosts can tap **Mark as completed** on a confirmed booking. Reviews update the workspace rating on space cards and the space detail screen.
