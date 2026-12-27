import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";

import { QiblaDial } from "@/components/QiblaDial";
import { LiveTime, Toggle, useNow } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { askNotificationPermission } from "@/lib/os/notifications";
import { formatTime, hijriDate, nextPrayer, placeFromTimeZone, prayerTimes, qiblaBearing } from "@/lib/prayer";
import { update, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { hairline, space, useBrand, useThemeColors } from "@/lib/theme";

function compass(deg: number): string {
  return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(deg / 45) % 8];
}

export default function PrayerScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const b = useBrand();
  const pad = useTabPadding();
  const toast = useToast();
  const saved = useStore((s) => s.place);
  const method = useStore((s) => s.method);
  const hanafi = useStore((s) => s.hanafiAsr);
  const remindersOn = useStore((s) => s.reminders);
  const now = useNow("minute");

  const place = saved ?? placeFromTimeZone();
  const next = nextPrayer(place, now, method, hanafi);
  // After Isha the table turns to tomorrow, so the next prayer is always one of its rows.
  const tomorrow = next.time.getTime() - now.getTime() > 0 && prayerTimes(place, now, method, hanafi)[5].time.getTime() <= now.getTime();
  const day = tomorrow ? new Date(now.getTime() + 86400000) : now;
  const rows = prayerTimes(place, day, method, hanafi);
  const bearing = qiblaBearing(place);
  const hijri = hijriDate(day);
  

  const setReminders = async (on: boolean) => {
    if (!on) {
      update({ reminders: false });
      return;
    }
    update({ reminders: true });
    const allowed = await askNotificationPermission().catch(() => false);
    if (!allowed) {
      update({ reminders: false });
      toast.show({ message: "Allow notifications for Noor Quran in your phone's settings to get reminders", symbol: "bell.slash" });
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom + space.group }}>
      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Prayer times for ${place.name}. Change place`}
          onPress={() => router.push({ pathname: "/pick/[kind]", params: { kind: "place" } })}
          className="min-h-[44px] flex-row items-center gap-inline self-start active:opacity-60"
        >
          <SymbolView {...symbolProps("location.fill")} size={16} tintColor={c.primary} />
          <Text className="text-primary" style={{ fontSize: 17, lineHeight: 22, fontWeight: "600" }}>
            {place.name}
          </Text>
          <SymbolView {...symbolProps("chevron.down")} size={14} tintColor={c.primary} />
        </Pressable>
        {saved ? null : (
          <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }}>
            Tap to choose your city or use your location.
          </Text>
        )}

        <View style={{ paddingTop: space.group }}>
          <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600" }}>
            Next prayer
          </Text>
          <View className="flex-row items-baseline">
            <Text accessibilityRole="header" className="flex-1 text-foreground" style={{ fontSize: 56, lineHeight: 66, fontWeight: "700", letterSpacing: -1.2 }}>
              {next.name}
            </Text>
            <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: "600", color: c.primary, fontVariant: ["tabular-nums"] }}>{formatTime(next.time, place.tz)}</Text>
          </View>
          <LiveTime date={next.time} format="relative" size={17} color={c.mutedForeground} />
        </View>
      </View>

      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.group }]}>
        <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600", marginBottom: space.stack }}>
          {tomorrow ? "Tomorrow · " : ""}
          {day.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
          {hijri ? `  ·  ${hijri}` : ""}
        </Text>
        {rows.map((r, i) => {
          const isNext = r.name === next.name && r.time.getTime() === next.time.getTime();
          const passed = r.time.getTime() <= now.getTime();
          return (
            <View
              key={r.name}
              className="flex-row items-center"
              style={{
                borderRadius: isNext ? 12 : 0,
                minHeight: 52,
                paddingHorizontal: space.item,
                marginHorizontal: -space.item,
                backgroundColor: isNext ? b.wash : "transparent",
                borderTopWidth: i === 0 || isNext || rows[i - 1].name === next.name ? 0 : hairline,
                borderTopColor: c.border,
              }}
            >
              <Text className="flex-1" style={{ fontSize: 17, lineHeight: 22, fontWeight: isNext ? "700" : "400", color: isNext ? c.primary : passed ? c.mutedForeground : c.foreground }}>
                {r.name}
              </Text>
              <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: isNext ? "700" : "400", color: isNext ? c.primary : passed ? c.mutedForeground : c.foreground, fontVariant: ["tabular-nums"] }}>
                {formatTime(r.time, place.tz)}
              </Text>
            </View>
          );
        })}
        <View style={{ paddingTop: space.inset }}>
          <Toggle label="Remind me at each prayer" value={remindersOn} onChange={setReminders} />
        </View>
      </View>

      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.pause, flexDirection: "row", alignItems: "center", gap: space.margin }]}>
        <QiblaDial bearing={bearing} live={saved?.tz === null} />
        <View className="flex-1">
          <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600" }}>
            Qibla
          </Text>
          <Text className="text-foreground" style={{ fontSize: 34, lineHeight: 41, fontWeight: "700", fontVariant: ["tabular-nums"] }}>
            {Math.round(bearing)}°
          </Text>
          <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
            {saved?.tz === null ? `Turn until the gold arrow points up. From ${place.name} the Kaaba lies to the ${compass(bearing)}.` : `From ${place.name} the Kaaba lies to the ${compass(bearing)}, measured from north.`}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
