import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f3ea",
    foreground: "#1c1a15",
    card: "#fdfbf5",
    cardForeground: "#1c1a15",
    primary: "#0e5a45",
    primaryForeground: "#ffffff",
    secondary: "#e9e4d9",
    secondaryForeground: "#1c1a15",
    muted: "#e9e4d9",
    mutedForeground: "#666053",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e0dacd",
    input: "#e9e4d9",
  },
  dark: {
    background: "#0c1512",
    foreground: "#efeae0",
    card: "#14201c",
    cardForeground: "#efeae0",
    primary: "#5fc3a0",
    primaryForeground: "#06241b",
    secondary: "#1d2a26",
    secondaryForeground: "#efeae0",
    muted: "#1d2a26",
    mutedForeground: "#a29f94",
    destructive: "#ff6b5e",
    destructiveForeground: "#1a0000",
    border: "#26332f",
    input: "#1d2a26",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// The app's idea: an open mushaf — green cover, gold roundels, ink on page paper. Motion verb: turn.
// `cover` is the bound book the person picks up again; `gold` is only ever the ayah roundel and its progress.
export const brand = {
  light: { cover: "#0e5a45", onCover: "#f7f3ea", onCoverMuted: "#bfd6cc", gold: "#a07c22", coverGold: "#e2c477", coverTrack: "#2c7460", shadow: "0 8px 18px rgba(14, 90, 69, 0.22)", wash: "rgba(14, 90, 69, 0.07)", float: "0 6px 20px rgba(28, 26, 21, 0.14)" },
  dark: { cover: "#15463a", onCover: "#efeae0", onCoverMuted: "#a9c4b9", gold: "#d4b25e", coverGold: "#e2c477", coverTrack: "#2a6152", shadow: "0 0 0 1px rgba(255, 255, 255, 0.09)", wash: "rgba(95, 195, 160, 0.10)", float: "0 0 0 1px rgba(255, 255, 255, 0.10)" },
} as const;

export function useBrand() {
  return brand[useAppColorScheme()];
}

export const ARABIC_FONT = "AmiriQuran_400Regular";
