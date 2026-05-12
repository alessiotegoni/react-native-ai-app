/**
 * This file to handle the incoming share intent. This allows you to inspect the incoming path and redirect to a specific route.
 * https://docs.expo.dev/versions/v55.0.0/sdk/sharing/#expo-router
 */

export async function redirectSystemPath({
  path,
  initial,
}: {
  path: string;
  initial: boolean;
}) {
  try {
    // Check if the URL is from the share extension/intent
    if (new URL(path).hostname === "expo-sharing") {
      return "/(tabs)/(home)/(generation)";
    }
    return path;
  } catch {
    // Fallback to the root path on error
    return "/";
  }
}
