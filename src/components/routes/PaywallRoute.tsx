import {
  androidHeaderActions,
  ScreenAction,
  ScreenHeader,
  ScreenToolbar,
} from "@/components/navigation";
import { PaywallScreen } from "@/components/screens/PaywallScreen";
import { usePaywallDismiss } from "@/hooks/usePaywallDismiss";
import { router, Stack } from "expo-router";

export function PaywallRoute() {
  const isDismissable = usePaywallDismiss();

  const actions: ScreenAction[] = [
    {
      key: "dismiss",
      label: "",
      onPress: () => router.back(),
      ios: {
        variant: "plain",
        icon: "xmark",
        tintColor: "gray",
        hidesSharedBackground: true,
        hidden: !isDismissable,
      },
      android: { icon: "close", hidden: !isDismissable },
    },
  ];

  return (
    <Stack.Screen
      options={{
        title: "",
        headerBackButtonDisplayMode: "minimal",
        gestureEnabled: isDismissable,
        ...androidHeaderActions(actions, "left"),
      }}
    >
      <ScreenHeader blurEffect={undefined} transparent />
      <ScreenToolbar actions={actions} placement="left" />
      <PaywallScreen />
    </Stack.Screen>
  );
}
