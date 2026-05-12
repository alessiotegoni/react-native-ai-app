/**
 * useGenerationLimit — gates AI generation behind monetization.
 *
 * When payments are enabled:
 *   - Pro users (active RevenueCat entitlement) → unlimited
 *   - Free users → allowed up to `appConfig.monetization.freeGenerations`
 *   - When limit reached → navigates to paywall
 *
 * When payments are disabled (`features.payments: false`):
 *   - Always allows generation (backwards compatible)
 */

import { appConfig } from "@/config/app";
import { AppSettingsContext } from "@/context/AppSettings";
import { RevenueCatContext } from "@/context/RevenueCatContext";
import { useRouter } from "expo-router";
import { use } from "react";

export function useGenerationLimit() {
  const { settings } = use(AppSettingsContext);
  const { isProUser, isLoading } = use(RevenueCatContext);
  const router = useRouter();

  if (!appConfig.features.payments) {
    return {
      canGenerate: true,
      isLoading: false,
      limitMessage: "",
      onLimitReached: undefined as (() => void) | undefined,
    };
  }

  if (isProUser) {
    return {
      canGenerate: true,
      isLoading,
      limitMessage: "",
      onLimitReached: undefined as (() => void) | undefined,
    };
  }

  const { freeGenerations } = appConfig.monetization;
  const canGenerate = settings.freeGenerationCount < freeGenerations;

  return {
    canGenerate,
    isLoading,
    limitMessage: canGenerate ? "" : "You've used all your free generations",
    onLimitReached: () => router.push("/(paywall)"),
  };
}
