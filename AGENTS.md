# Repository Guidelines

## Project Structure & Modules
- `src/app/`: Expo Router screens, layouts, styles, and app context (e.g., `src/app/(tabs)`, `src/app/pages`, `src/app/context`).
- `src/components/`: Reusable UI and feature components (e.g., camera, platform, speech, progress bar).
- `hooks/`: Custom React hooks (e.g., `useVoiceRecognition.tsx`, OCR, PDF parsing, platform).
- `assets/`: Images, fonts, lottie animations, and type stubs.
- Native config lives in `android/` and `ios/`; Expo config in `app.json`, `eas.json`.

## Build, Test, and Development
- `npm start`: Launch Expo (Metro bundler / dev tools).
- `npm run android`: Build/run on Android via `expo run:android`.
- `npm run ios`: Build/run on iOS via `expo run:ios`.
- `npm run web`: Start web preview.
Notes: Use a physical device or emulator/simulator. Ensure proper SDKs (Android Studio/Xcode) are installed.

## Coding Style & Naming
- Language: TypeScript + React Native; 2‑space indentation.
- Components: PascalCase filenames in `src/components` and screen files in `src/app` (e.g., `IdemToolsScreen.tsx`).
- Hooks: camelCase `useX.tsx` in `hooks/` (e.g., `useVoiceRecognition.tsx`).
- Context: `XContextProvider.tsx` in `src/app/context`.
- Prefer functional components with hooks; avoid inline styles where shared styles exist in `src/app/styles`.

## Testing Guidelines
- This repo currently has no configured test runner. If adding tests, prefer Jest + React Native Testing Library and place tests next to source as `*.test.tsx`.
- Keep units small and mock native modules (voice, camera, file system) in tests.

## Commit & Pull Requests
- Commits: Short, imperative subject (e.g., "Fix voice auto‑restart on iOS"). Reference issues/PRs (e.g., `#123`).
- PRs must include: clear description, before/after notes or screenshots for UI, steps to validate (devices/platforms), and any config changes (`app.json`, native files).
- Keep changes scoped; avoid unrelated refactors.

## Security & Config Tips
- Do not commit secrets. Replace local credentials with environment variables or EAS secrets. Review `credentials.json` and remove sensitive values before commit.
- When touching native folders, test both platforms. For voice features, verify Android/iOS parity (silence handling, auto‑restart, permissions).
