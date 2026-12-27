import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";

import { Location } from "@/lib/location";
import { symbolProps } from "@/lib/symbols";
import { useBrand, useThemeColors } from "@/lib/theme";

const SIZE = 176;

/**
 * Where the Kaaba lies from here. With the phone's compass (after location is allowed) the dial turns with the
 * phone, so the gold needle points the way; without it north is at the top, as on a map.
 */
export function QiblaDial({ bearing, live }: { bearing: number; live: boolean }) {
  const c = useThemeColors();
  const b = useBrand();
  const [heading, setHeading] = useState<number | null>(null);

  useEffect(() => {
    if (!live || !Location || Platform.OS === "web") return;
    let sub: { remove: () => void } | undefined;
    let gone = false;
    Location.watchHeadingAsync((h) => setHeading(h.trueHeading >= 0 ? h.trueHeading : h.magHeading))
      .then((s) => {
        if (gone) s.remove();
        else sub = s;
      })
      .catch(() => {});
    return () => {
      gone = true;
      sub?.remove();
    };
  }, [live]);

  const turn = heading ?? 0;
  const facing = heading !== null && Math.abs(((bearing - turn + 540) % 360) - 180) < 5;

  return (
    <View
      accessible
      accessibilityLabel={`Qibla is ${Math.round(bearing)} degrees from north${facing ? ". You are facing it" : ""}`}
      style={{ width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 1.5, borderColor: facing ? b.gold : c.border, backgroundColor: c.card, transform: [{ rotate: `${-turn}deg` }] }}>
        {(["N", "E", "S", "W"] as const).map((label, i) => (
          <View key={label} style={{ position: "absolute", width: SIZE - 3, height: SIZE - 3, alignItems: "center", transform: [{ rotate: `${i * 90}deg` }] }}>
            <Text style={{ fontSize: 13, lineHeight: 18, marginTop: 6, fontWeight: "600", color: label === "N" ? c.foreground : c.mutedForeground }}>{label}</Text>
          </View>
        ))}
        <View style={{ position: "absolute", width: SIZE - 3, height: SIZE - 3, alignItems: "center", transform: [{ rotate: `${bearing}deg` }] }}>
          <View style={{ marginTop: 26 }}>
            <SymbolView {...symbolProps("location.north.fill")} size={34} tintColor={b.gold} />
          </View>
        </View>
      </View>
      <View style={{ position: "absolute", width: 8, height: 8, borderRadius: 4, backgroundColor: c.foreground }} />
    </View>
  );
}
