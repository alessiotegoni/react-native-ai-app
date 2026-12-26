import { Stack } from "expo-router";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function HomeLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerTransparent: true }} />
      <Stack.Screen name="preview" />
      <Stack.Screen name="(generation)/index" />
      <Stack.Screen name="(generation)/camera-view" />
      <Stack.Screen
        name="(generation)/preview"
        options={{
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="(generation)/action-sheet"
        options={{
          presentation: "formSheet",
          sheetGrabberVisible: true,
          sheetCornerRadius: 30,
          sheetAllowedDetents: [0.7],
        }}
      />
      <Stack.Screen
        name="paywall"
        options={{
          presentation: "fullScreenModal",
          animation: "slide_from_bottom",
          gestureEnabled: false,
        }}
      />
    </Stack>
  );
}
