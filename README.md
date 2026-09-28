# AirGo

AirGo is a cross-platform travel and accommodation application built with Expo and React Native. It is designed to give travellers one place to discover and book stays, with escrow protection presented as a core part of the booking experience. The product foundation also includes entry points for flights, rides, money transfers, and car hire.

The current implementation focuses on the stays flow. It includes:

- A responsive home screen for featured stays and popular destinations
- Destination search and city suggestions
- A multi-month check-in and checkout date picker
- Room, adult, and child selection
- Reusable, theme-driven UI components
- Support for Android, iOS, and web from one TypeScript codebase

The stays screens now use the AirGo backend for discovery, availability, quotes, bookings, payments, and cancellations. Set `EXPO_PUBLIC_API_URL` to a reachable backend URL. Phone verification is temporarily skipped in the checkout flow. Payments require a configured Paystack account and webhook. Send now uses the backend for geocoded destinations, delivery requests, rider bids, offer selection, and cancellation. Flights and Car hire remain visual entry points.

## Technology

- Expo SDK 57 and React Native
- Expo Router for file-based navigation
- Strict TypeScript
- React Native Paper and centralized design tokens
- Inter font family
- Zustand for client-side state
- TanStack Query for server state
- Zod for environment validation
- EAS profiles for development, preview, and production builds

## Prerequisites

Install the following before setting up the project:

- [Node.js](https://nodejs.org/) 22.13 or newer
- npm 10 or newer
- Git
- [Expo Go](https://expo.dev/go) on a physical device, or:
  - Android Studio and an Android emulator
  - Xcode and an iOS Simulator on macOS

The repository includes an `.nvmrc` file pinned to Node.js 22.13.1. Using `nvm` is recommended.

## Local setup

Clone the repository, enter the project directory, and select the expected Node.js version:

```bash
git clone <repository-url>
cd airgo
nvm install
nvm use
```

Create the local environment file:

```bash
cp .env.example .env
```

Update `.env` with the URL of the API you want the app to use:

```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api/
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_public_mapbox_token
EXPO_PUBLIC_MAPBOX_COUNTRY_CODE=NG
```

Variables beginning with `EXPO_PUBLIC_` are included in the client bundle. Do not place secrets, private keys, or privileged credentials in them.
Use a public Mapbox token with only the scopes the app needs; add URL restrictions for web deployments.
The Mapbox country code limits stay suggestions and defaults to Nigeria (`NG`). Ride destination suggestions use the
backend's Google Places endpoints; set `GOOGLE_MAPS_API_KEY` on the AirGo backend and enable Places API (New).

Use `http://10.0.2.2:5000/api/` for the Android Emulator. For a physical device,
replace `localhost` with your computer's LAN IP address and ensure both devices
are on the same network. In development, the app also uses Expo's local host when
the configured URL is `localhost`. Fully reload the app after changing `.env`.

## API requests

The stays screens use the typed API functions in `src/features/stays/stays-api.ts`.
They use the shared request layer for the base URL, JSON, errors, and bearer tokens:

```ts
import { staysApi } from '@/features/stays/stays-api';

const home = await staysApi.home();
const results = await staysApi.search({
  destination: 'Lagos', checkIn: '2026-10-01', checkOut: '2026-10-05', rooms: 1,
});
```

The app provider supplies the latest guest booking token to protected requests.
Each guest token grants access to its own booking.

Install dependencies:

```bash
npm install
```

## Running the app

Start the Expo development server:

```bash
npm start
```

From the Expo terminal you can:

- Scan the QR code with Expo Go to run on a physical device
- Press `a` to launch an available Android emulator
- Press `i` to launch the iOS Simulator on macOS
- Press `w` to open the web version

You can also start a platform directly:

```bash
npm run android
npm run ios
npm run web
```

Keep the computer and physical device on the same network when using Expo Go. If the device cannot connect, try:

```bash
npx expo start --tunnel
```

## Available commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start the Expo development server |
| `npm run android` | Start Expo and open Android |
| `npm run ios` | Start Expo and open iOS |
| `npm run web` | Start the web application |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm run lint` | Run Expo ESLint checks |
| `npm run check` | Run both type checking and linting |

## Quality checks

Before submitting changes, run:

```bash
npm run check
npx expo-doctor
```

If Metro serves stale files, restart it with a clean cache:

```bash
npx expo start --clear
```

## Project structure

```text
assets/             Images, icons, and other bundled assets
src/app/            Expo Router routes and root layout
src/components/     Shared application and UI components
src/config/         Runtime environment configuration
src/features/       Feature-owned screens, components, and logic
src/lib/            Shared infrastructure such as the API client
src/providers/      Root application providers
src/store/          Zustand state stores
src/theme/          Colors, spacing, typography, and theme configuration
```

New feature-specific code should live inside `src/features/<feature-name>`. Components shared across multiple features should live in `src/components`.

## Creating builds

Install or invoke the EAS CLI and authenticate with an Expo account:

```bash
npx eas-cli login
npx eas-cli init
```

Create an internal preview build:

```bash
npx eas-cli build --profile preview --platform all
```

Create production builds:

```bash
npx eas-cli build --profile production --platform all
```

The native application identifiers are configured as `com.somaconcepts.airgo` in `app.json`. Confirm the identifiers, signing credentials, environment variables, API endpoint, and store metadata before producing a release build.
