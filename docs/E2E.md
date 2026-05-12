# E2E Testing

Maestro flows live in `maestro-e2e/`. App ID: `dev.cwb.platano`.

Build artifacts are copied to `maestro-e2e/builds/` (replacing the old one) so Maestro can find them in a predictable spot:

- `maestro-e2e/builds/Platano.app` — iOS simulator bundle
- `maestro-e2e/builds/platano.apk` — Android release APK

## iOS (Simulator `.app`)

A Debug build includes expo-dev-client and shows the launcher, so e2e needs a Release build.

```bash
./maestro-e2e/build-ios.sh
```

Runs `xcodebuild` against `Platano.xcworkspace` (scheme `Platano`, configuration `Release`, SDK `iphonesimulator`) and copies the result to `maestro-e2e/builds/Platano.app`.

Install and run the flow:

```bash
xcrun simctl boot "iPhone 16" 2>/dev/null; open -a Simulator
xcrun simctl install booted maestro-e2e/builds/Platano.app
maestro test maestro-e2e/onboarding_flow.yaml
```

## Android (Release APK)

A debug build launches expo-dev-client instead of the bundled app, so e2e needs a release build.

```bash
./maestro-e2e/build-android.sh
```

Runs `./gradlew assembleRelease` and copies the APK to `maestro-e2e/builds/platano.apk`.

Install and run the flow:

```bash
adb install -r maestro-e2e/builds/platano.apk
maestro test maestro-e2e/onboarding_flow.yaml
```
