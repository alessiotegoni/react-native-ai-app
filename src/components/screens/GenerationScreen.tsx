import { GenerationResult } from "@/components/generation/GenerationResult";
import { InputControls } from "@/components/generation/InputControls";
import { SessionHistoryList } from "@/components/session/SessionHistoryList";
import { GenerationContext } from "@/context/GenerationContext";
import { useSwipeFocusGesture } from "@/hooks/useSwipeFocusGesture";
import { SPACING } from "@/theme/dimensions";
import { useRouter } from "expo-router";
import { use } from "react";
import { Platform, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";

export function GenerationScreen() {
  const router = useRouter();
  const { prompt, setPrompt, focusInput, blurInput, generate } =
    use(GenerationContext);
  const gesture = useSwipeFocusGesture({
    onSwipeUp: focusInput,
    onSwipeDown: blurInput,
  });

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={{
          flex: 1,
          paddingTop: Platform.select({ android: SPACING.SM }),
        }}
      >
        <SessionHistoryList />

        <GenerationResult />

        <InputControls
          prompt={prompt}
          onChangeText={setPrompt}
          onSubmit={generate}
          onPressAdd={() => {
            router.push(
              "/(tabs)/(home)/(generation)/action-sheet?from=generation",
            );
          }}
        />
      </View>
    </GestureDetector>
  );
}
