# Deployment and Build Notes

## Validated Local Outputs

### API

- Typecheck: `C:\fintech\nerra\services\api\dist` generated successfully.
- Verified endpoints against local MySQL/XAMPP:
  - `GET /api/v1/health`
  - `POST /api/v1/auth/register`
  - `GET /api/v1/wallets/:userId/summary`
  - `POST /api/v1/transfers/internal`

### Admin

- Production build output: `C:\fintech\nerra\apps\admin\.next`

### Mobile

- Expo export output: `C:\fintech\nerra\apps\mobile\dist`
- Generated bundles:
  - `C:\fintech\nerra\apps\mobile\dist\_expo\static\js\android\AppEntry-72beafb7938d757e50a262308c942399.hbc`
  - `C:\fintech\nerra\apps\mobile\dist\_expo\static\js\ios\AppEntry-78de2749414ae13f52f19f339f47ae09.hbc`
  - `C:\fintech\nerra\apps\mobile\dist\metadata.json`

## Android Native Packaging

Actual APK and AAB files were not generated on this machine because no JDK installation is available locally. The Android SDK and `adb` exist, but Java is missing from PATH and no local JDK directory was discovered.

Once Java 17+ is installed and configured, the expected release outputs after `expo prebuild` and Gradle release builds are:

- APK: `C:\fintech\nerra\apps\mobile\android\app\build\outputs\apk\release\app-release.apk`
- AAB: `C:\fintech\nerra\apps\mobile\android\app\build\outputs\bundle\release\app-release.aab`

Required Android signing materials:

- release keystore file,
- key alias,
- keystore password,
- key password.

## iOS Packaging

An `.ipa` file cannot be produced locally on Windows. The project is prepared for Expo/EAS or macOS-native Xcode builds.

Expected iOS output path when built on macOS or EAS local macOS runner:

- IPA: `C:\fintech\nerra\apps\mobile\ios\build\Build\Products\Release-iphoneos\Nerra.ipa`

Required Apple assets:

- Apple Developer account,
- App ID: `com.nerra.mobile`,
- Apple Distribution certificate,
- App Store provisioning profile,
- TestFlight-capable App Store Connect app record.

## Rebuild Commands

### Root

- `cd /d C:\fintech\nerra`
- `npm run db:migrate`

### API

- `cd /d C:\fintech\nerra\services\api`
- `npm install --workspaces=false`
- `npm run typecheck`
- `npm run build`
- `node dist\server.js`

### Admin

- `cd /d C:\fintech\nerra\apps\admin`
- `npm install --workspaces=false`
- `npm run lint`
- `npm run typecheck`
- `npm run build`

### Mobile

- `cd /d C:\fintech\nerra\apps\mobile`
- `npm install --workspaces=false`
- `npm run typecheck`
- `npm run build`

For Android release packaging after Java is installed:

- `npx expo prebuild --platform android`
- `cd android`
- `gradlew.bat assembleRelease`
- `gradlew.bat bundleRelease`

For iOS release packaging on macOS or EAS:

- `npx eas build --platform ios --profile production`

## Remaining Machine-Level Improvements

- Upgrade Node.js from `20.12.2` to `20.19.4` or newer to satisfy React Native and Metro engine requirements cleanly.
- Install Java 17+ and expose it via `JAVA_HOME` and PATH.
- Keep MySQL running in XAMPP before starting the API.
