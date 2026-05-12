/**
 * RevenueCatContext — manages in-app purchases via RevenueCat.
 *
 * Handles SDK initialization, subscription status, purchasing, and restore.
 * Only activates when `appConfig.features.payments` is true.
 *
 * In development (__DEV__), uses the test store API key for quick testing.
 * In production, uses the platform-specific production API key.
 *
 * Entitlements are read from `appConfig.monetization.entitlements` — the user
 * is considered "pro" if ANY of those entitlements are active.
 */

import { appConfig } from "@/config/app";
import * as Haptics from "expo-haptics";
import React, { createContext, useCallback, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import Purchases, {
  type CustomerInfo,
  LOG_LEVEL,
  type PurchasesOfferings,
  type PurchasesPackage,
} from "react-native-purchases";
import { toast } from "sonner-native";

function hasActiveEntitlement(customerInfo: CustomerInfo | null): boolean {
  if (!customerInfo) return false;
  return appConfig.monetization.entitlements.some(
    (id) => customerInfo.entitlements.active[id] !== undefined,
  );
}

function getApiKey(): string {
  if (__DEV__) {
    const testKey =
      Platform.OS === "ios"
        ? appConfig.monetization.revenueCatApiKeyTestStore.ios
        : appConfig.monetization.revenueCatApiKeyTestStore.android;

    return testKey;
  }

  return Platform.OS === "ios"
    ? appConfig.monetization.revenueCatApiKey.ios
    : appConfig.monetization.revenueCatApiKey.android;
}

type RevenueCatContextType = {
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOfferings | null;
  isProUser: boolean;
  isLoading: boolean;
  purchase: (pkg: PurchasesPackage) => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
};

export const RevenueCatContext = createContext<RevenueCatContextType>({
  customerInfo: null,
  offerings: null,
  isProUser: false,
  isLoading: true,
  purchase: () => Promise.resolve(false),
  restorePurchases: () => Promise.resolve(false),
});

export function RevenueCatProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isProUser = hasActiveEntitlement(customerInfo);

  // Initialize SDK
  useEffect(() => {
    if (!appConfig.features.payments) {
      setIsLoading(false);
      return;
    }

    if (getApiKey().includes("...") || !getApiKey()) {
      Alert.alert(
        "No RevenueCat test key found.",
        "Please add your test key to the app.ts file or set features.payments to false in the app.ts file.",
      );
      return;
    }

    async function init() {
      try {
        if (__DEV__) {
          Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
        }

        Purchases.configure({ apiKey: getApiKey() });

        const [info, offers] = await Promise.all([
          Purchases.getCustomerInfo(),
          Purchases.getOfferings(),
        ]);

        setCustomerInfo(info);
        setOfferings(offers);
      } catch (error) {
        console.error("[RevenueCat] init failed:", error);
      } finally {
        setIsLoading(false);
      }
    }

    init();

    // Listen for subscription changes (e.g. renewal, expiration, family sharing)

    const cleanup: any = Purchases.addCustomerInfoUpdateListener((info) => {
      setCustomerInfo(info);
    });

    return () => {
      cleanup?.remove?.() ?? cleanup?.();
    };
  }, []);

  const purchase = useCallback(
    async (pkg: PurchasesPackage): Promise<boolean> => {
      try {
        const { customerInfo: info } = await Purchases.purchasePackage(pkg);
        setCustomerInfo(info);

        if (hasActiveEntitlement(info)) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          toast.success("Purchase successful! You're now a Pro user.");
          return true;
        }

        return false;
      } catch (error: any) {
        if (error.userCancelled) return false;

        console.error("[RevenueCat] purchase failed:", error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        toast.error("Purchase failed. Please try again.");
        return false;
      }
    },
    [],
  );

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    try {
      const info = await Purchases.restorePurchases();
      setCustomerInfo(info);

      if (hasActiveEntitlement(info)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        toast.success("Purchases restored!");
        return true;
      }

      toast("No active purchases found.");
      return false;
    } catch (error) {
      console.error("[RevenueCat] restore failed:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error("Restore failed. Please try again.");
      return false;
    }
  }, []);

  return (
    <RevenueCatContext.Provider
      value={{
        customerInfo,
        offerings,
        isProUser,
        isLoading,
        purchase,
        restorePurchases,
      }}
    >
      {children}
    </RevenueCatContext.Provider>
  );
}
