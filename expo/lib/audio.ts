import { requireOptionalNativeModule } from "expo";
import type * as AudioModule from "expo-audio";
import { Platform } from "react-native";

export const Audio: typeof AudioModule | null = Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") ? require("expo-audio") : null;
