import { RecentCreations } from "@/components/home/RecentCreations";
import { useHeaderHeight } from "@react-navigation/elements";
import { Platform, ScrollView, StyleSheet } from "react-native";

export function HomeScreen() {
  const headerHeight = useHeaderHeight();

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.content,
        Platform.OS === "android" && { paddingTop: headerHeight },
      ]}
    >
      <RecentCreations />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {},
});
