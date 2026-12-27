import { Text, View } from "react-native";

import { useBrand, useThemeColors } from "@/lib/theme";

/**
 * The app's one mark: the eight-pointed ayah roundel of a printed mushaf, two gold squares turned on each other
 * with the number inside. It numbers surahs, juz and verses wherever they appear.
 */
export function Roundel({ number, size = 36 }: { number: number; size?: number }) {
  const b = useBrand();
  const c = useThemeColors();
  const side = size * 0.7;
  const square = { position: "absolute" as const, width: side, height: side, borderWidth: 1.25, borderColor: b.gold, borderRadius: side * 0.16 };
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={square} />
      <View style={[square, { transform: [{ rotate: "45deg" }] }]} />
      <Text style={{ fontSize: number > 99 ? size * 0.3 : size * 0.36, lineHeight: size * 0.5, fontWeight: "600", color: c.foreground, fontVariant: ["tabular-nums"] }}>{number}</Text>
    </View>
  );
}
