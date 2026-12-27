import { Pressable, ScrollView, Text, View } from "react-native";

import { ProgressRing } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { impact, success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { dayKey, getState, update, useStore } from "@/lib/store";
import { useTabPadding } from "@/lib/tab-padding";
import { ARABIC_FONT, space, useBrand, useThemeColors } from "@/lib/theme";

const phrases = [
  { arabic: "سُبْحَانَ ٱللَّٰهِ", name: "SubhanAllah", meaning: "Glory be to Allah", target: 33 },
  { arabic: "ٱلْحَمْدُ لِلَّٰهِ", name: "Alhamdulillah", meaning: "All praise is for Allah", target: 33 },
  { arabic: "ٱللَّٰهُ أَكْبَرُ", name: "Allahu Akbar", meaning: "Allah is the Greatest", target: 34 },
  { arabic: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", name: "La ilaha illa Allah", meaning: "There is no god but Allah", target: 100 },
  { arabic: "أَسْتَغْفِرُ ٱللَّٰهَ", name: "Astaghfirullah", meaning: "I seek Allah's forgiveness", target: 100 },
];

export default function DhikrScreen() {
  const c = useThemeColors();
  const b = useBrand();
  const pad = useTabPadding();
  const toast = useToast();
  const dhikr = useStore((s) => s.dhikr);
  const today = dayKey(new Date());
  const phrase = phrases[dhikr.preset] ?? phrases[0];
  const count = dhikr.counts[dhikr.preset] ?? 0;
  const todayTotal = dhikr.day === today ? dhikr.today : 0;

  const tap = () => {
    const d = getState().dhikr;
    const counts = [...d.counts];
    const value = (counts[d.preset] ?? 0) + 1;
    counts[d.preset] = value;
    const total = (d.day === today ? d.today : 0) + 1;
    const target = phrases[d.preset].target;
    if (value === target) {
      success();
      // The tasbih after prayer runs 33, 33, 34: finishing one moves on to the next by itself.
      if (d.preset < 2) {
        counts[d.preset + 1] = 0;
        update({ dhikr: { preset: d.preset + 1, counts, day: today, today: total } });
        toast.show({ message: `${phrases[d.preset].name} complete`, symbol: "checkmark.circle.fill" });
        return;
      }
      toast.show({ message: `${phrases[d.preset].name} complete`, symbol: "checkmark.circle.fill" });
    } else {
      tick();
    }
    update({ dhikr: { ...d, counts, day: today, today: total } });
  };

  const reset = () => {
    const before = getState().dhikr;
    if (!before.counts[before.preset]) return;
    impact();
    const counts = [...before.counts];
    counts[before.preset] = 0;
    update({ dhikr: { ...before, counts } });
    toast.show({ message: "Count reset", action: { label: "Undo", onPress: () => update({ dhikr: before }) } });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom + space.group }}>
      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack }]}>
        <Text accessibilityRole="header" className="text-foreground" style={{ fontSize: 34, lineHeight: 41, fontWeight: "700", letterSpacing: -0.4 }}>
          Dhikr
        </Text>
        <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20, fontVariant: ["tabular-nums"] }}>
          {todayTotal === 0 ? "Nothing counted yet today" : `${todayTotal} counted today`}
        </Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack, paddingTop: space.inset }}>
        {phrases.map((p, i) => {
          const selected = i === dhikr.preset;
          return (
            <Pressable
              key={p.name}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${p.name}, ${p.target} times`}
              onPress={() => {
                tick();
                update({ dhikr: { ...dhikr, preset: i } });
              }}
              className="min-h-[44px] justify-center rounded-full px-inset active:opacity-70"
              style={{ backgroundColor: selected ? c.primary : c.secondary }}
            >
              <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: "600", color: selected ? c.primaryForeground : c.foreground }}>{p.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[readable, { alignItems: "center", paddingHorizontal: space.margin, paddingTop: space.group }]}>
        <Text style={{ fontFamily: ARABIC_FONT, fontSize: 40, lineHeight: 88, color: c.foreground, textAlign: "center" }}>{phrase.arabic}</Text>
        <Text className="text-center text-muted-foreground" style={{ fontSize: 17, lineHeight: 22 }}>
          {phrase.meaning}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Count ${phrase.name}. ${count} of ${phrase.target}`}
          onPress={tap}
          className="mt-group items-center justify-center rounded-full active:opacity-80"
          style={{ width: 264, height: 264, backgroundColor: b.wash }}
        >
          <ProgressRing progress={count / phrase.target} size={240} stroke={12} label={String(count)} caption={`of ${phrase.target}`} next="Tap to count" color={b.gold} />
        </Pressable>

        <View className="mt-group self-stretch">
          <Button variant="tinted" onPress={reset}>
            Reset count
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}
