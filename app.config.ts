import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Ai App",
  slug: "ai-app",
  version: "1.0.0",
  orientation: "portrait",
  scheme: "ai-app",
  userInterfaceStyle: "automatic",
  ios: {
    icon: "./assets/platano.icon",
    bundleIdentifier: "dev.cwb.platano",
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    softwareKeyboardLayoutMode: "resize",
    package: "dev.cwb.platano",
    permissions: [
      "android.permission.RECORD_AUDIO",
      "android.permission.CAMERA",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.READ_MEDIA_VISUAL_USER_SELECTED",
      "android.permission.ACCESS_MEDIA_LOCATION",
      "android.permission.READ_MEDIA_IMAGES",
    ],
  },
  web: {
    output: "server",
  },
  plugins: [
    [
      "expo-router",
      {
        unstable_useServerMiddleware: true,
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission:
          "Allow $(PRODUCT_NAME) to access your photos to let you select a tattoo to try on.",
      },
    ],
    [
      "expo-camera",
      {
        cameraPermission:
          "Allow $(PRODUCT_NAME) to access your camera to take a photo of your arm, leg, or face to try on a tattoo.",
        microphonePermission:
          "Allow $(PRODUCT_NAME) to access your microphone to take a photo of your arm, leg, or face to try on a tattoo.",
        recordAudioAndroid: true,
      },
    ],
    [
      "expo-media-library",
      {
        photosPermission:
          "Allow $(PRODUCT_NAME) to access your photos to select a photo to try on a tattoo.",
        savePhotosPermission:
          "Allow $(PRODUCT_NAME) to save photos to select a photo to try on a tattoo.",
        isAccessMediaLocationEnabled: true,
        granularPermissions: ["photo"],
      },
    ],
    [
      "expo-sharing",
      {
        ios: {
          enabled: true,
          appGroupId: "group.dev.cwb.platano",
          activationRule: {
            supportsImageWithMaxCount: 4,
          },
        },
        android: {
          enabled: true,
          singleShareMimeTypes: ["image/*"],
          multipleShareMimeTypes: ["image/*"],
        },
      },
    ],
    "expo-sqlite",
    "expo-image",
    "expo-web-browser",
    "expo-video",
    "expo-localization",
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {
      unstable_useServerMiddleware: true,
    },
  },
});
