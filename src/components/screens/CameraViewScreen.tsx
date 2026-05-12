import { GenerationContext } from "@/context/GenerationContext";
import { cacheLocalImage } from "@/core/image-cache";
import { useSystemColors } from "@/theme/colors";
import { Text } from "@codewithbeto/ui";
import { useIsFocused } from "@react-navigation/native";
import {
  CameraType,
  CameraView,
  PermissionStatus,
  useCameraPermissions,
} from "expo-camera";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { impactAsync, ImpactFeedbackStyle } from "expo-haptics";
import { Image } from "expo-image";
import { type SymbolViewProps, SymbolView } from "expo-symbols";
import { PressableWithoutFeedback } from "pressto";
import { Activity, use, useEffect, useRef, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { EaseView } from "react-native-ease";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../ui/button";

interface CameraViewScreenProps {
  onImageAdded: () => void;
}

export function CameraViewScreen({ onImageAdded }: CameraViewScreenProps) {
  const [facing, setFacing] = useState<CameraType>("back");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const { top } = useSafeAreaInsets();
  const ref = useRef<CameraView>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isSwitchingCamera, setIsSwitchingCamera] = useState(false);
  const { pickImageFromGallery, addImagesToSession } = use(GenerationContext);
  const { text, secondaryText } = useSystemColors();

  const isFocused = useIsFocused();
  const [shouldRenderCamera, setShouldRenderCamera] = useState(isFocused);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isFocused) {
      if (unmountTimerRef.current) {
        clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }
      setShouldRenderCamera(true);
    } else {
      unmountTimerRef.current = setTimeout(() => {
        setShouldRenderCamera(false);
        setIsCameraReady(false);
        setFacing("back");
      }, 2000);
    }

    return () => {
      if (unmountTimerRef.current) {
        clearTimeout(unmountTimerRef.current);
      }
    };
  }, [isFocused]);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (permission?.status === PermissionStatus.UNDETERMINED) {
    return (
      <View style={styles.emptyContainer}>
        <SymbolView
          name={{ ios: "camera.fill", android: "photo_camera" }}
          size={60}
          tintColor={text}
        />
        <Text type="lg" weight={600} style={styles.emptyTitle}>
          Let&apos;s Get Started
        </Text>
        <Text type="sm" style={{ color: secondaryText }}>
          We need access to your camera to take photos.
        </Text>
        <Button onPress={requestPermission} title="Continue" color="primary" />
      </View>
    );
  }

  if (permission?.status === PermissionStatus.DENIED) {
    return (
      <View
        style={[
          styles.container,
          {
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          },
        ]}
      >
        <SymbolView
          name={{ ios: "exclamationmark.triangle.fill", android: "warning" }}
          size={60}
          tintColor={text}
        />
        <Text type="lg" weight={600} style={styles.emptyTitle}>
          Camera Access Needed
        </Text>
        <Text type="sm" style={{ color: secondaryText }}>
          This feature requires access to your camera. You can manage camera
          access in your device settings.
        </Text>
        <Button
          onPress={() => Linking.openSettings()}
          title="Open Settings"
          color="primary"
        />
      </View>
    );
  }

  function toggleCameraFacing() {
    setIsSwitchingCamera(true);
    setFacing((current) => (current === "back" ? "front" : "back"));
    setTimeout(() => setIsSwitchingCamera(false), 500);
  }

  async function takePhoto() {
    if (!isCameraReady || !ref.current) return;

    const photo = await ref.current.takePictureAsync({
      quality: 1,
      skipProcessing: true,
      imageType: "png",
      isImageMirror: false,
    });
    if (!photo?.uri) return;

    impactAsync(ImpactFeedbackStyle.Light);
    setPhotoUri(photo.uri);
  }

  async function handleConfirmPhoto() {
    if (!photoUri) return;

    const fileUri = cacheLocalImage(photoUri, "jpg");
    addImagesToSession([fileUri]);

    setPhotoUri(null);

    onImageAdded();
  }

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      {photoUri ? (
        <EaseView
          initialAnimate={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 300 }}
          style={{ flex: 1 }}
        >
          <Image
            source={{ uri: photoUri }}
            style={{ width: "100%", height: "100%" }}
          />
        </EaseView>
      ) : (
        <EaseView
          initialAnimate={{ opacity: 0 }}
          animate={{ opacity: isCameraReady && !isSwitchingCamera ? 1 : 0 }}
          transition={{ type: "timing", duration: 400 }}
          style={{ flex: 1 }}
        >
          <Activity mode={shouldRenderCamera ? "visible" : "hidden"}>
            <CameraView
              mirror={facing === "front"}
              onCameraReady={() => setIsCameraReady(true)}
              style={{ flex: 1 }}
              facing={facing}
              ref={ref}
            />
          </Activity>
        </EaseView>
      )}

      {/* Camera controls */}
      <EaseView
        initialAnimate={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: 300 }}
        style={{
          height: 100,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        <CameraControlButton
          onPress={async () => {
            const result = await pickImageFromGallery();
            if (result) {
              onImageAdded();
            }
          }}
          icon={{ ios: "photo.on.rectangle", android: "photo_library" }}
        />

        {photoUri ? (
          <CameraControlButton
            onPress={handleConfirmPhoto}
            icon={{ ios: "checkmark", android: "check" }}
            glassSize={70}
            symbolSize={50}
          />
        ) : (
          <CameraControlButton
            onPress={takePhoto}
            icon={{ ios: "circle", android: "circle" }}
            glassSize={70}
            symbolSize={50}
          />
        )}

        {photoUri ? (
          <CameraControlButton
            onPress={() => {
              setPhotoUri(null);
              impactAsync(ImpactFeedbackStyle.Heavy);
            }}
            icon={{ ios: "trash", android: "delete" }}
          />
        ) : (
          <CameraControlButton
            onPress={toggleCameraFacing}
            icon={{
              ios: "arrow.trianglehead.2.clockwise.rotate.90.camera",
              android: "flip_camera_android",
            }}
          />
        )}
      </EaseView>

      {/* Bottom tabs height */}
      <View style={{ height: 100 }} />
    </View>
  );
}

const CameraControlButton = ({
  onPress,
  icon,
  glassSize = 50,
  symbolSize = 30,
}: {
  onPress: () => void;
  icon: SymbolViewProps["name"];
  glassSize?: number;
  symbolSize?: number;
}) => {
  const { text: color, secondaryBackground } = useSystemColors();
  const content = (
    <PressableWithoutFeedback
      onPress={onPress}
      hitSlop={30}
      rippleColor={"transparent"}
    >
      <SymbolView name={icon} size={symbolSize} tintColor={color} />
    </PressableWithoutFeedback>
  );

  const containerStyle = {
    height: glassSize,
    width: glassSize,
    borderRadius: glassSize / 2,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };

  if (isLiquidGlassAvailable()) {
    return (
      <GlassView style={containerStyle} isInteractive>
        {content}
      </GlassView>
    );
  }

  return (
    <View style={[containerStyle, { backgroundColor: secondaryBackground }]}>
      {content}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    minHeight: 300,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: "center",
  },
  emptyDescription: {
    color: "#666",
    textAlign: "center",
    marginTop: 8,
  },
});
