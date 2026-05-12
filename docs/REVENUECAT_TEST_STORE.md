# RevenueCat Test Store

<!-- Docs: https://www.revenuecat.com/docs/test-and-launch/sandbox/test-store -->

Test Store is RevenueCat's built-in testing environment that works immediately without platform setup.

Test Store works automatically with the RevenueCat SDK—no additional configuration is required beyond using your Test Store API key. Test purchases made through Test Store behave like real purchases and subscriptions: they update CustomerInfo, trigger entitlements, and appear in your RevenueCat dashboard.

## Getting started

During the setup of a new RevenueCat project, a Test Store will be automatically created with products. You can create them manually following the steps below.

## Create a Test Store

- Configure test products and offerings
  - get your test keys
- Initialize the SDK with your Test Store API key
- Make test purchases in your app

## Create a Test Store

If you have not created a Test Store for this project, create one on the Apps and providers tab in the sidebar. In the Test configuration section, create a new Test Store and you will be presented with an API key to use in the SDK.

## Configure test products and offerings

Next, create products and attach them to an offering so users can purchase them in your app. Do this in the Product catalog tab in the sidebar. Create products for the Test Store in the Products tab, then attach those products to an offering in the Offerings tab. Alternatively, if you already have an existing offering, you can create the Test Store products directly on the offering edit page.

## Initialize the SDK with your Test Store API key

To configure your SDK to use the Test Store instead of the real store, use the Test Store API Key generated above whenever you initialize the RevenueCat SDK. Before shipping to production, switch this key back to the platform-specific API keys for each platform your app supports. You can find all your keys in Project Settings > API keys.

> ❗️CRITICAL: Never submit apps with a Test Store API key
> Never submit an app to the App Store or Google Play that is configured with a Test Store API key. Always use the correct platform-specific API key (iOS, Android, etc.) for release builds.

> We recommend using build configurations or environment variables to automatically select the correct API key for each build type:

> Development/Debug builds: Test Store API key
> Production/Release builds: Platform-specific API key (iOS, Android, etc.)

### Subscription renewals and expiration

When testing subscriptions in the Test Store, renewals and expirations occur much faster than with real purchases. Each test subscription will renew automatically up to **5 times**, after which it will cancel and its associated entitlements will become inactive.

| Product Duration | Test Store Renewal Interval | Total Time Until Subscription Ends (after 5 renewals) |
| ---------------- | --------------------------- | ----------------------------------------------------- |
| 1 week           | 5 minutes                   | 25 minutes                                            |
| 1 month          | 5 minutes                   | 25 minutes                                            |
| 2 months         | 10 minutes                  | 50 minutes                                            |
| 3 months         | 15 minutes                  | 75 minutes                                            |
| 6 months         | 30 minutes                  | 150 minutes                                           |
| 1 year           | 1 hour                      | 5 hours                                               |

## TestFlight (iOS only)

> **Note:** As of December 2024, Apple changed TestFlight subscription renewals to occur **once every 24 hours**, regardless of the subscription duration.
>
> Previously, TestFlight subscriptions renewed every few minutes for accelerated testing. Now, each TestFlight subscription will only renew once per day, making it much slower to test multiple billing cycles. This change is reflected in Apple's documentation, though it was not formally announced.

| Production subscription period | Sandbox renewal interval | **TestFlight renewal interval** |
| ------------------------------ | ------------------------ | ------------------------------- |
| 3 days                         | 2 minutes                | 1 day                           |
| 1 week                         | 3 minutes                | 1 day                           |
| 1 month                        | 5 minutes                | 1 day                           |
| 2 months                       | 10 minutes               | 1 day                           |
| 3 months                       | 15 minutes               | 1 day                           |
| 6 months                       | 30 minutes               | 1 day                           |
| 1 year                         | 1 hour                   | 1 day                           |

> ⚠️ **Tip:** Use the sandbox tester (not TestFlight) for fast subscription cycle testing, as TestFlight is now limited to 1 renewal per day per subscription.

## Google Play Store (Android only)

In the the sandbox environment, subscription renewals happen at an accelerated rate, and auto-renewable subscriptions renew a maximum of six times. This enables you to test how your app handles a subscription renewal, a subscription lapse, and a subscription history that includes gaps.

Because of the accelerated expiration and renewal rates, sometimes not all renewals are reflected in the RevenueCat customer dashboard.

| Production subscription period | Sandbox subscription renewal |
| ------------------------------ | ---------------------------- |
| 1 week                         | 5 minutes                    |
| 1 month                        | 5 minutes                    |
| 3 months                       | 10 minutes                   |
| 6 months                       | 15 minutes                   |
| 1 year                         | 30 minutes                   |
