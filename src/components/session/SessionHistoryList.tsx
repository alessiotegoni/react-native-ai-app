import { GenerationContext } from "@/context/GenerationContext";
import { useSystemColors } from "@/theme/colors";
import { SPACING } from "@/theme/dimensions";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import { use } from "react";
import { FlatList, Pressable, View } from "react-native";
import { SessionHistoryItem } from "./SessionHistoryItem";

const ITEM_SIZE = 50;

export function SessionHistoryList() {
  const {
    sessionGenerations,
    activeGenerationIndex,
    setActiveGenerationIndex,
    deleteGeneration,
    saveImage,
    shareImage,
    reset,
  } = use(GenerationContext);
  const { secondaryText } = useSystemColors();

  if (sessionGenerations.length === 0) {
    return null;
  }

  return (
    <View>
      <FlatList
        data={sessionGenerations}
        renderItem={({ item: imageGroup, index }) => (
          <SessionHistoryItem
            uri={imageGroup[0]}
            secondUri={imageGroup[1]}
            imageCount={imageGroup.length}
            isActive={activeGenerationIndex === index}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setActiveGenerationIndex(index);
            }}
            onSave={() => saveImage(imageGroup[0])}
            onShare={() => shareImage(imageGroup[0])}
            onDelete={() => deleteGeneration(index)}
          />
        )}
        ListFooterComponent={
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              reset();
            }}
            hitSlop={8}
            style={{
              justifyContent: "center",
              alignItems: "center",
              width: ITEM_SIZE,
              height: ITEM_SIZE,
            }}
          >
            <SymbolView
              name={{ ios: "xmark.bin", android: "delete" }}
              size={20}
              tintColor={secondaryText}
            />
          </Pressable>
        }
        keyExtractor={(item, index) => `generation-${index}-${item[0] || ""}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: SPACING.MD,
          gap: SPACING.SM,
          alignItems: "center",
        }}
        getItemLayout={(_, index) => ({
          length: ITEM_SIZE,
          offset: ITEM_SIZE * index + SPACING.SM * index,
          index,
        })}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
        initialNumToRender={10}
      />
    </View>
  );
}
