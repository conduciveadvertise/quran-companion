import { requireOptionalNativeModule } from "expo";
import type * as LocationModule from "expo-location";
import { Platform } from "react-native";

export const Location: typeof LocationModule | null = Platform.OS === "web" || requireOptionalNativeModule("ExpoLocation") ? require("expo-location") : null;
