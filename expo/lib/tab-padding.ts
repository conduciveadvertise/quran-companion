import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Top and bottom room for a tab screen's scroll content: iPhone's bar insets it itself, Android and web do not. */
export function useTabPadding(): { paddingTop: number; paddingBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: 0, paddingBottom: 0 };
  if (Platform.OS === "android") return { paddingTop: insets.top, paddingBottom: 0 };
  return { paddingTop: insets.top, paddingBottom: clearance };
}
