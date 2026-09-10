# AirGo

Production-oriented Expo/React Native starter for AirGo. It targets iOS, Android, and web from one strict TypeScript codebase.

## Stack

- Expo SDK 57 and Expo Router
- React Native Paper with centralized AirGo light/dark themes
- TanStack Query for server state
- Zustand + AsyncStorage for persisted app preferences
- Zod for runtime configuration validation
- EAS build profiles for development, preview, and production

## Requirements

- Node.js 22.13 or newer (`nvm use` reads `.nvmrc`)
- npm 11+
- Expo Go for quick device testing, or an Android/iOS development environment

## Start

```bash
cp .env.example .env
npm install
npm start
```

Use `npm run android`, `npm run ios`, or `npm run web` for a specific platform.

## Quality checks

```bash
npm run check
npx expo-doctor
```

## Project structure

```text
src/app/          File-based routes and layouts
src/components/   Shared app and UI components
src/features/     Feature-owned screens and logic
src/providers/    Root service and theme providers
```

## Builds

After linking an Expo project with `eas init`:

```bash
npx eas-cli build --profile preview --platform all
npx eas-cli build --profile production --platform all
```
