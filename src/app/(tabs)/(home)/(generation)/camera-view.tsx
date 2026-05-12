import { ScreenHeader } from "@/components/navigation";
import { CameraViewScreen } from "@/components/screens/CameraViewScreen";
import { Stack, useRouter } from "expo-router";

export default function CameraView() {
  const router = useRouter();

  return (
    <Stack.Screen options={{ title: "" }}>
      <ScreenHeader />
      <CameraViewScreen onImageAdded={() => router.back()} />
    </Stack.Screen>
  );
}
