import { useRouter } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

import { IconButton } from "@/components/IconButton";
import { EmptyState } from "@/components/native";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { arabicLines, englishLines, refLabel } from "@/lib/quran";
import { type Bookmark, update, useStore } from "@/lib/store";
import { useTabPadding } from "@/lib/tab-padding";
import { ARABIC_FONT, hairline, space, useBrand, useThemeColors } from "@/lib/theme";

export default function SavedScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const b = useBrand();
  const pad = useTabPadding();
  const toast = useToast();
  const bookmarks = useStore((s) => s.bookmarks);
  const hasExamples = bookmarks.some((x) => x.example);

  const remove = (item: Bookmark) => {
    const before = bookmarks;
    update({ bookmarks: before.filter((x) => x !== item) });
    toast.show({ message: `Removed ${refLabel(item.surah, item.ayah)}`, action: { label: "Undo", onPress: () => update({ bookmarks: before }) } });
  };

  return (
    <FlatList
      data={bookmarks}
      keyExtractor={(x) => `${x.surah}:${x.ayah}`}
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: pad.paddingTop, paddingBottom: pad.paddingBottom, flexGrow: 1 }}
      ListHeaderComponent={
        <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.item }]}>
          <Text accessibilityRole="header" className="text-foreground" style={{ fontSize: 34, lineHeight: 41, fontWeight: "700", letterSpacing: -0.4 }}>
            Saved
          </Text>
          {hasExamples ? (
            <View className="flex-row items-center">
              <Text className="flex-1 text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
                A few verses to start with
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => update({ bookmarks: bookmarks.filter((x) => !x.example) })}
                className="min-h-[44px] justify-center pl-item active:opacity-60"
              >
                <Text className="text-primary" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600" }}>
                  Clear examples
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          title="No saved verses yet"
          description="Tap the bookmark beside any verse and it will wait for you here."
          action={{ label: "Open the Quran", onPress: () => router.navigate("/") }}
        />
      }
      renderItem={({ item, index }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${refLabel(item.surah, item.ayah)}`}
          onPress={() => router.push({ pathname: "/surah/[id]", params: { id: String(item.surah), ayah: String(item.ayah) } })}
          className="active:bg-secondary"
        >
          <View style={[readable, { paddingHorizontal: space.margin }]}>
            <View style={{ borderTopWidth: index === 0 ? 0 : hairline, borderTopColor: c.border, paddingTop: space.stack, paddingBottom: space.inset }}>
              <View className="flex-row items-center">
                <Text className="flex-1" style={{ fontSize: 15, lineHeight: 20, fontWeight: "600", color: b.gold }}>
                  {refLabel(item.surah, item.ayah)}
                </Text>
                <IconButton icon="bookmark.fill" label={`Remove ${refLabel(item.surah, item.ayah)} from saved`} onPress={() => remove(item)} color={c.primary} size={20} />
              </View>
              <Text numberOfLines={2} style={{ fontFamily: ARABIC_FONT, fontSize: 22, lineHeight: 50, color: c.foreground, textAlign: "right", writingDirection: "rtl" }}>
                {arabicLines(item.surah)[item.ayah - 1]}
              </Text>
              <Text numberOfLines={3} className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 22, marginTop: space.inline }}>
                {englishLines(item.surah)[item.ayah - 1]}
              </Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}
