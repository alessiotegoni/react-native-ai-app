import { appConfig } from "@/config/app";
import type { AppConfig } from "@/config/app.types";
import { useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";

const { paywallMode, softPaywallDelaySeconds = 3 } =
  appConfig.monetization as AppConfig["monetization"];

/**
 * Drives paywall dismiss behavior based on `appConfig.monetization.paywallMode`.
 *
 * - `"hard"`        — never dismissable
 * - `"soft"`        — dismissable after `softPaywallDelaySeconds` (default 3)
 * - `"dismissible"` — immediately dismissable
 *
 * Blocks the Android hardware back button while dismiss is not allowed.
 */
export function usePaywallDismiss() {
  const [isDismissable, setIsDismissable] = useState(
    paywallMode === "dismissible",
  );

  useEffect(() => {
    if (paywallMode !== "soft") return;
    const timeout = setTimeout(
      () => setIsDismissable(true),
      softPaywallDelaySeconds * 1000,
    );
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (Platform.OS !== "android" || isDismissable) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, [isDismissable]);

  return isDismissable;
}
