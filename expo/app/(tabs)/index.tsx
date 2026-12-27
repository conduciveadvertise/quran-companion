import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { IconButton } from "@/components/IconButton";
import { Roundel } from "@/components/Roundel";
import { SegmentedControl, useNow } from "@/components/native";
import { readable } from "@/lib/layout";
import { hijriDate } from "@/lib/prayer";
import { arabicLines, englishLines, getSurah, juzStarts, progressThrough, surahs, verseOfDay } from "@/lib/quran";
import { useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTabPadding } from "@/lib/tab-padding";
import { ARABIC_FONT, hairline, space, useBrand, useThemeColors } from "@/lib/theme";

type Row = { key: string; number: number; title: string; detail: string; arabic?: string; surah: number; ayah: number };

export default function QuranScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const b = useBrand();
  const pad = useTabPadding();
  const lastRead = useStore((s) => s.lastRead);
  const [view, setView] = useState<"surah" | "juz">("surah");
  const today = useNow("minute");
  const hijri = hijriDate(today);
  const daily = verseOfDay(today);
  const dailySurah = getSurah(daily.surah);

  const rows = useMemo<Row[]>(
    () =>
      view === "surah"
        ? surahs.map((s) => ({
            key: `s${s.number}`,
            number: s.number,
            title: s.name,
            detail: `${s.meaning} · ${s.ayahs} verses`,
            arabic: s.arabic,
            surah: s.number,
            ayah: 1,
          }))
        : juzStarts.map((j) => ({
            key: `j${j.juz}`,
            number: j.juz,
            title: `Juz ${j.juz}`,
            detail: `Begins at ${getSurah(j.surah)?.name} ${j.surah}:${j.ayah}`,
            surah: j.surah,
            ayah: j.ayah,
          })),
    [view],
  );

  const open = (surah: number, ayah: number) => router.push({ pathname: "/surah/[id]", params: { id: String(surah), ayah: String(ayah) } });

  const resume = lastRead ?? { surah: 1, ayah: 1 };
  const resumeSurah = getSurah(resume.surah);
  const done = lastRead ? progressThrough(lastRead.surah, lastRead.ayah) : 0;

  const header = (
    <View>
      <View className="flex-row items-center px-margin pt-stack">
        <View className="flex-1">
          <Text accessibilityRole="header" className="text-foreground" style={{ fontSize: 34, lineHeight: 41, fontWeight: "700", letterSpacing: -0.4 }}>
            Quran
          </Text>
          {hijri ? <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>{hijri}</Text> : null}
        </View>
        <IconButton icon="magnifyingglass" label="Search the Quran" onPress={() => router.push("/search")} />
        <IconButton icon="gearshape" label="Settings" onPress={() => router.push("/settings")} />
      </View>

      {/* The book, where it was last closed: the cover runs to the screen's edges. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${lastRead ? "Continue reading" : "Start reading"} ${resumeSurah?.name}, verse ${resume.ayah}`}
        onPress={() => open(resume.surah, resume.ayah)}
        className="mt-inset active:opacity-90"
        style={{ backgroundColor: b.cover, boxShadow: b.shadow }}
      >
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.margin, paddingBottom: space.margin }]}>
          <View className="flex-row items-end">
            <View className="flex-1">
              <Text style={{ fontSize: 13, lineHeight: 18, fontWeight: "600", color: b.onCoverMuted }}>{lastRead ? "Continue reading" : "Start reading"}</Text>
              <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: "700", color: b.onCover, letterSpacing: -0.3 }}>{resumeSurah?.name}</Text>
              <Text style={{ fontSize: 15, lineHeight: 20, color: b.onCoverMuted }}>
                Verse {resume.ayah} of {resumeSurah?.ayahs}
              </Text>
            </View>
            <Text style={{ fontFamily: ARABIC_FONT, fontSize: 34, lineHeight: 68, color: b.coverGold }}>{resumeSurah?.arabic}</Text>
          </View>
          <View className="mt-inset flex-row items-center gap-item">
            <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: b.coverTrack, overflow: "hidden" }}>
              <View style={{ width: `${Math.max(done * 100, 1)}%`, height: 4, borderRadius: 2, backgroundColor: b.coverGold }} />
            </View>
            <Text style={{ fontSize: 13, lineHeight: 18, color: b.onCoverMuted, fontVariant: ["tabular-nums"] }}>
              {lastRead ? `${(done * 100).toFixed(done < 0.1 ? 1 : 0)}% of the Quran` : "114 surahs"}
            </Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={b.onCover} />
          </View>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Verse of the day, ${dailySurah?.name} ${daily.surah}:${daily.ayah}`}
        onPress={() => open(daily.surah, daily.ayah)}
        className="px-margin pt-group active:opacity-70"
      >
        <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, fontWeight: "600" }}>
          Verse of the day
        </Text>
        <Text style={{ fontFamily: ARABIC_FONT, fontSize: 26, lineHeight: 58, color: c.foreground, textAlign: "right", writingDirection: "rtl" }}>
          {arabicLines(daily.surah)[daily.ayah - 1]}
        </Text>
        <Text className="text-foreground" style={{ fontSize: 17, lineHeight: 24 }}>
          {englishLines(daily.surah)[daily.ayah - 1]}
        </Text>
        <Text style={{ fontSize: 15, lineHeight: 20, color: b.gold, fontWeight: "600", marginTop: space.inline }}>
          {dailySurah?.name} {daily.surah}:{daily.ayah}
        </Text>
      </Pressable>

      <View className="px-margin pb-stack pt-group">
        <SegmentedControl
          options={[
            { label: "Surahs", value: "surah" },
            { label: "Juz", value: "juz" },
          ]}
          value={view}
          onChange={setView}
        />
      </View>
    </View>
  );

  return (
    <FlatList
      data={rows}
      keyExtractor={(r) => r.key}
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom }}
      ListHeaderComponent={header}
      initialNumToRender={12}
      renderItem={({ item, index }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.title}, ${item.detail}`}
          onPress={() => open(item.surah, item.ayah)}
          className="active:bg-secondary"
        >
          <View style={[readable, { flexDirection: "row", alignItems: "center", gap: space.item, paddingHorizontal: space.margin, minHeight: 64 }]}>
            <Roundel number={item.number} />
            <View
              style={{ flex: 1, flexDirection: "row", alignItems: "center", minHeight: 64, borderTopWidth: index === 0 ? 0 : hairline, borderTopColor: c.border }}
            >
              <View className="flex-1">
                <Text className="text-foreground" style={{ fontSize: 17, lineHeight: 22, fontWeight: "600" }}>
                  {item.title}
                </Text>
                <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }} numberOfLines={1}>
                  {item.detail}
                </Text>
              </View>
              {item.arabic ? <Text style={{ fontFamily: ARABIC_FONT, fontSize: 20, lineHeight: 44, color: c.primary }}>{item.arabic}</Text> : null}
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}
