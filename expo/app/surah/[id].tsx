import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { FlatList, type FlatListInstance, Pressable, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/IconButton";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast, useToastClearance } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { playAyah, recitationAvailable, reciters, skip, stopPlayback, togglePlayback, usePlaying } from "@/lib/player";
import { arabicDigits, arabicLines, BISMILLAH, getSurah, isSajda, opensWithBismillah, refLabel } from "@/lib/quran";
import { isBookmarked, toggleBookmark, update, useStore } from "@/lib/store";
import { ARABIC_FONT, hairline, space, useBrand, useThemeColors } from "@/lib/theme";
import { RTL_TRANSLATIONS, useTranslation } from "@/lib/translations";

const PLAYER_HEIGHT = 64;

export default function SurahScreen() {
  const params = useLocalSearchParams<{ id: string; ayah?: string }>();
  const number = Math.min(114, Math.max(1, Number(params.id) || 1));
  const startAyah = Number(params.ayah) || 1;
  const surah = getSurah(number)!;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const b = useBrand();
  const toast = useToast();
  const list = useRef<FlatListInstance>(null);

  const edition = useStore((s) => s.translation);
  const showTranslation = useStore((s) => s.showTranslation);
  const size = useStore((s) => s.arabicSize);
  const bookmarks = useStore((s) => s.bookmarks);
  const reciter = useStore((s) => s.reciter);
  const playing = usePlaying();
  const here = playing?.surah === number ? playing : null;

  const verses = useMemo(() => arabicLines(number), [number]);
  const { lines, failed, retry } = useTranslation(number, edition);
  const rtl = RTL_TRANSLATIONS.has(edition);

  useToastClearance(here ? PLAYER_HEIGHT + space.stack : 0);

  // Open at the verse the person came for; rows have no fixed height, so a far verse takes a second pass.
  useEffect(() => {
    if (startAyah <= 1) return;
    const t = setTimeout(() => list.current?.scrollToIndex({ index: startAyah - 1, animated: false, viewPosition: 0 }), 60);
    return () => clearTimeout(t);
  }, [startAyah, number]);

  useEffect(() => {
    if (!here) return;
    list.current?.scrollToIndex({ index: here.ayah - 1, animated: true, viewPosition: 0.15 });
  }, [here?.ayah]); // eslint-disable-line react-hooks/exhaustive-deps

  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    const first = viewableItems.find((v) => v.index != null);
    if (first?.index != null) update({ lastRead: { surah: number, ayah: first.index + 1, at: Date.now() } });
  }).current;

  const listen = useCallback(
    (ayah: number) => {
      if (!recitationAvailable) {
        toast.show({ message: "Recitation isn't available on this phone yet", symbol: "speaker.slash" });
        return;
      }
      tick();
      if (here?.ayah === ayah) togglePlayback();
      else playAyah(number, ayah);
    },
    [here?.ayah, number, toast],
  );

  const save = (ayah: number) => {
    tick();
    const saved = toggleBookmark(number, ayah);
    toast.show({
      message: saved ? `Saved ${refLabel(number, ayah)}` : `Removed ${refLabel(number, ayah)}`,
      symbol: saved ? "bookmark.fill" : "bookmark",
      action: { label: "Undo", onPress: () => toggleBookmark(number, ayah) },
    });
  };

  const share = (ayah: number) => {
    const translation = lines?.[ayah - 1];
    Share.share({ message: `${verses[ayah - 1]}\n\n${translation ? `${translation}\n\n` : ""}— Quran, ${refLabel(number, ayah)}` }).catch(() => {
      toast.show({ message: "Sharing isn't available here" });
    });
  };

  const header = (
    <View style={[readable, { alignItems: "center", paddingHorizontal: space.margin, paddingTop: space.inset, paddingBottom: space.group }]}>
      <Text style={{ fontFamily: ARABIC_FONT, fontSize: 40, lineHeight: 84, color: c.primary }}>{surah.arabic}</Text>
      <Text accessibilityRole="header" className="text-foreground" style={{ fontSize: 28, lineHeight: 34, fontWeight: "700", letterSpacing: -0.3 }}>
        {surah.name}
      </Text>
      <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
        {surah.meaning} · {surah.meccan ? "Makkah" : "Madinah"} · {surah.ayahs} verses
      </Text>
      {opensWithBismillah(number) ? (
        <Text style={{ fontFamily: ARABIC_FONT, fontSize: 26, lineHeight: 58, color: c.foreground, marginTop: space.group }}>{BISMILLAH}</Text>
      ) : null}
      {failed ? (
        <View className="mt-inset items-center gap-stack">
          <Text className="text-center text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
            The translation couldn't be loaded. Check your connection.
          </Text>
          <Button variant="tinted" onPress={retry}>
            Try again
          </Button>
        </View>
      ) : null}
    </View>
  );

  const next = getSurah(number + 1);
  const footer = (
    <View style={[readable, { alignItems: "center", gap: space.item, paddingHorizontal: space.margin, paddingTop: space.pause, paddingBottom: space.group }]}>
      <Text style={{ fontFamily: ARABIC_FONT, fontSize: 22, lineHeight: 48, color: b.gold }}>صَدَقَ ٱللَّهُ ٱلْعَظِيمُ</Text>
      <Text className="text-center text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
        You have reached the end of {surah.name}.
      </Text>
      {next ? (
        <Button className="self-stretch" onPress={() => router.replace({ pathname: "/surah/[id]", params: { id: String(next.number) } })}>
          {`Next: ${next.name}`}
        </Button>
      ) : (
        <Button className="self-stretch" onPress={() => router.replace({ pathname: "/surah/[id]", params: { id: "1" } })}>
          Begin again at Al-Faatiha
        </Button>
      )}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: surah.name }} />
      <HeaderActions
        tint={c.primary}
        actions={[
          { icon: here?.playing ? "pause.fill" : "play.fill", label: here?.playing ? "Pause recitation" : "Play recitation", onPress: () => listen(here?.ayah ?? 1) },
          { icon: "textformat.size", android: "format_size", label: "Reading settings", onPress: () => router.push("/settings") },
        ]}
      />
      <FlatList
        ref={list}
        data={verses}
        keyExtractor={(_, i) => String(i)}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        initialNumToRender={Math.max(8, Math.min(startAyah + 4, 60))}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          list.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
          setTimeout(() => list.current?.scrollToIndex({ index, animated: false, viewPosition: 0 }), 120);
        }}
        contentContainerStyle={{ paddingBottom: insets.bottom + (here ? PLAYER_HEIGHT + space.group : 0) }}
        renderItem={({ item, index }) => {
          const ayah = index + 1;
          const saved = isBookmarked(bookmarks, number, ayah);
          const active = here?.ayah === ayah;
          return (
            <View style={{ backgroundColor: active ? b.wash : "transparent" }}>
              <View style={[readable, { paddingHorizontal: space.margin }]}>
                <View style={{ borderTopWidth: index === 0 ? 0 : hairline, borderTopColor: c.border, paddingTop: space.stack, paddingBottom: space.margin }}>
                  <View className="flex-row items-center">
                    <Text className="flex-1 text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
                      {number}:{ayah}
                      {isSajda(number, ayah) ? "  ·  Sajdah" : ""}
                    </Text>
                    <IconButton
                      icon={active && here?.playing ? "pause.fill" : "play.fill"}
                      label={active && here?.playing ? `Pause verse ${ayah}` : `Play verse ${ayah}`}
                      onPress={() => listen(ayah)}
                      color={active ? c.primary : c.mutedForeground}
                      size={20}
                    />
                    <IconButton
                      icon={saved ? "bookmark.fill" : "bookmark"}
                      label={saved ? `Remove verse ${ayah} from saved` : `Save verse ${ayah}`}
                      selected={saved}
                      onPress={() => save(ayah)}
                      color={saved ? c.primary : c.mutedForeground}
                      size={20}
                    />
                    <IconButton icon="square.and.arrow.up" label={`Share verse ${ayah}`} onPress={() => share(ayah)} color={c.mutedForeground} size={20} />
                  </View>
                  <Text
                    selectable
                    style={{ fontFamily: ARABIC_FONT, fontSize: size, lineHeight: Math.round(size * 2.25), color: c.foreground, textAlign: "right", writingDirection: "rtl" }}
                  >
                    {item} {"\u06DD"}
                    {arabicDigits(ayah)}
                  </Text>
                  {showTranslation ? (
                    lines?.[index] ? (
                      <Text
                        selectable
                        className="text-foreground"
                        style={{ fontSize: rtl ? 19 : 17, lineHeight: rtl ? 38 : 26, marginTop: space.stack, textAlign: rtl ? "right" : "left", writingDirection: rtl ? "rtl" : "ltr" }}
                      >
                        {lines[index]}
                      </Text>
                    ) : failed ? null : (
                      <View className="mt-stack gap-stack" accessibilityLabel="Loading translation">
                        <View className="h-4 rounded-full bg-muted" style={{ width: "92%" }} />
                        <View className="h-4 rounded-full bg-muted" style={{ width: "64%" }} />
                      </View>
                    )
                  ) : null}
                </View>
              </View>
            </View>
          );
        }}
      />

      {here ? (
        <View
          style={{ position: "absolute", left: space.inset, right: space.inset, bottom: insets.bottom + space.stack, alignItems: "center" }}
          pointerEvents="box-none"
        >
          <View
            className="w-full flex-row items-center rounded-hero bg-card pl-inset pr-stack"
            style={{ maxWidth: 600, minHeight: PLAYER_HEIGHT, borderWidth: hairline, borderColor: c.border, boxShadow: b.float }}
          >
            <View className="flex-1">
              <Text className="text-foreground" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600" }} numberOfLines={1}>
                {surah.name} {number}:{here.ayah}
              </Text>
              <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }} numberOfLines={1}>
                {reciters.find((r) => r.id === reciter)?.name}
              </Text>
            </View>
            <IconButton icon="backward.fill" label="Previous verse" onPress={() => skip(-1)} size={20} />
            <IconButton icon={here.playing ? "pause.fill" : "play.fill"} label={here.playing ? "Pause" : "Play"} onPress={togglePlayback} color={c.primary} size={26} />
            <IconButton icon="forward.fill" label="Next verse" onPress={() => skip(1)} size={20} />
            <IconButton icon="xmark" label="Stop recitation" onPress={stopPlayback} color={c.mutedForeground} size={18} />
          </View>
        </View>
      ) : null}
    </View>
  );
}
