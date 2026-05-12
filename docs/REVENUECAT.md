# RevenueCat Setup Guide

Platano uses RevenueCat to manage subscriptions without requiring user authentication. Purchases are tied to the user's App Store or Play Store account — no backend auth needed.

**No hardcoded tiers** — the paywall renders whatever packages exist in your RevenueCat offering dynamically. You configure products, pricing, and entitlements entirely in the RevenueCat dashboard.

---

## Quick Start (Test Store)

You can test the full purchase flow **without configuring App Store Connect or Google Play Console**. RevenueCat provides a test store with sandbox products out of the box.

### 1. Create a RevenueCat Project

1. Sign up at [revenuecat.com](https://www.revenuecat.com)
2. Create a new **Project** (e.g., "My AI App")
3. Create an **Entitlement** (e.g., "Premium") — this is what gates access in the app
4. Create an **Offering** with packages (e.g., weekly, monthly)
5. The test store provides sandbox products automatically — no need to create real store products yet

### 2. Get Your Test Store API Key

1. In your RC project → **API Keys**
2. Copy the **Test Store API Key** (starts with `test_`)
3. This key works for both iOS and Android

### 3. Configure the App

In `src/config/app.ts`:

```ts
monetization: {
  revenueCatApiKeyTestStore: {
    ios: "test_YOUR_KEY_HERE",      // ← paste your test key
    android: "test_YOUR_KEY_HERE",  // ← same key for both platforms
  },
  revenueCatApiKey: {
    ios: "appl_...",      // configure later for production
    android: "goog_...",  // configure later for production
  },
  freeGenerations: 0,
  entitlements: ["Premium"],  // ← must match your RC entitlement identifier
},

features: {
  payments: true,  // ← enable payments
},
```

### 4. Run the App

```bash
npx expo run:ios
# or
npx expo run:android
```

The paywall will display your test store products. You can complete purchases in sandbox — no real charges.

> **How it works:** In development (`__DEV__`), the app automatically uses `revenueCatApiKeyTestStore`. In production builds, it uses `revenueCatApiKey`.

---

## Configuration Reference

| Field | Description |
|---|---|
| `revenueCatApiKeyTestStore` | Test store key from RevenueCat (starts with `test_`). Same for iOS/Android. |
| `revenueCatApiKey.ios` | Production Apple API key (starts with `appl_`). Required for App Store builds. |
| `revenueCatApiKey.android` | Production Google API key (starts with `goog_`). Required for Play Store builds. |
| `freeGenerations` | Number of free generations before paywall. `0` = paywall before first generation. |
| `entitlements` | Array of entitlement identifiers to check. User is "pro" if ANY are active. |
| `features.payments` | Master toggle — `false` disables all payment logic (unlimited generations). |

---

## How It Works

### Purchase Flow
```
User taps Subscribe
  → PaywallScreen calls purchase(package)
  → RevenueCat SDK presents store payment sheet
  → On success: customerInfo updated → isProUser = true
  → useGenerationLimit returns canGenerate: true
  → User navigated back, can generate unlimited
```

### Generation Gating
```
User taps Generate
  → GenerationContext checks useGenerationLimit.canGenerate
  → If false: navigates to /(paywall)
  → If true: proceeds with generation
  → On success: increments freeGenerationCount (if not pro)
```

### API Key Selection
```
__DEV__ + test key configured → uses revenueCatApiKeyTestStore
Production build             → uses revenueCatApiKey (platform-specific)
```

---

## Going to Production

> **TODO:** This section will be expanded with step-by-step instructions for configuring real subscriptions on App Store Connect and Google Play Console.

### Overview

When you're ready to ship to the App Store / Play Store, you'll need to:

1. **App Store Connect (iOS)**
   - Create a Subscription Group and subscription products
   - Configure an App-Specific Shared Secret
   - Enable App Store Server Notifications v2
   - Connect to your RevenueCat project

2. **Google Play Console (Android)**
   - Create subscription products with base plans
   - Set up a service account with financial data access
   - Enable Real-time Developer Notifications (RTDN)
   - Connect to your RevenueCat project

3. **RevenueCat Dashboard**
   - Add your store products to RevenueCat
   - Attach them to your entitlement
   - Add packages to your offering
   - Copy production API keys (`appl_...` and `goog_...`) to `appConfig`

4. **Testing**
   - iOS: Create sandbox testers in App Store Connect
   - Android: Add license testers in Google Play Console
   - Use TestFlight / Internal Testing tracks for end-to-end validation
