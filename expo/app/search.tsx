import { useRouter } from "expo-router";
import { useDeferredValue, useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Roundel } from "@/components/Roundel";
import { Input } from "@/components/ui/Input";
import { readable } from "@/lib/layout";
import { refLabel, searchSurahs, searchVerses, type SearchHit, type Surah } from "@/lib/quran";
import { ARABIC_FONT, hairline, space, useBrand, useThemeColors } from "@/lib/theme";

type Item = { key: string; surah?: Surah; hit?: SearchHit };
const suggestions = ["mercy", "patience", "2:255", "Yaseen", "gratitude", "الرحمن"];

export default function SearchScreen() {
  const router = useRouter();
  const c = useThemeColors();
  const b = useBrand();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query);

  const items = useMemo<Item[]>(
    () => [...searchSurahs(q).map((surah) => ({ key: `s${surah.number}`, surah })), ...searchVerses(q).map((hit) => ({ key: `${hit.surah}:${hit.ayah}`, hit }))],
    [q],
  );

  const open = (surah: number, ayah: number) => router.push({ pathname: "/surah/[id]", params: { id: String(surah), ayah: String(ayah) } });

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}
        ListHeaderComponent={
          <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.item }]}>
            <Input
              value={query}
              onChangeText={setQuery}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              clearButtonMode="while-editing"
              placeholder="A word, a surah or 2:255"
              accessibilityLabel="Search the Quran"
            />
            {query.trim().length < 2 ? (
              <View className="flex-row flex-wrap gap-stack pt-inset">
                {suggestions.map((s) => (
                  <Pressable key={s} accessibilityRole="button" onPress={() => setQuery(s)} className="min-h-[44px] justify-center rounded-full bg-secondary px-inset active:opacity-70">
                    <Text className="text-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text className="pt-item text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }}>
                {items.length === 0 ? `Nothing found for “${q.trim()}”. Try another word or spelling.` : items.length >= 60 ? "Showing the first matches" : `${items.length} ${items.length === 1 ? "match" : "matches"}`}
              </Text>
            )}
          </View>
        }
        renderItem={({ item, index }) =>
          item.surah ? (
            <Pressable accessibilityRole="button" onPress={() => open(item.surah!.number, 1)} className="active:bg-secondary">
              <View style={[readable, { flexDirection: "row", alignItems: "center", gap: space.item, paddingHorizontal: space.margin, minHeight: 60 }]}>
                <Roundel number={item.surah.number} />
                <View className="flex-1">
                  <Text className="text-foreground" style={{ fontSize: 17, lineHeight: 22, fontWeight: "600" }}>
                    {item.surah.name}
                  </Text>
                  <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
                    {item.surah.meaning} · {item.surah.ayahs} verses
                  </Text>
                </View>
              </View>
            </Pressable>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => open(item.hit!.surah, item.hit!.ayah)} className="active:bg-secondary">
              <View style={[readable, { paddingHorizontal: space.margin }]}>
                <View style={{ borderTopWidth: index === 0 ? 0 : hairline, borderTopColor: c.border, paddingVertical: space.item }}>
                  <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: "600", color: b.gold }}>{refLabel(item.hit!.surah, item.hit!.ayah)}</Text>
                  {item.hit!.arabic ? (
                    <Text numberOfLines={2} style={{ fontFamily: ARABIC_FONT, fontSize: 22, lineHeight: 50, color: c.foreground, textAlign: "right", writingDirection: "rtl" }}>
                      {item.hit!.text}
                    </Text>
                  ) : (
                    <Text numberOfLines={3} className="text-foreground" style={{ fontSize: 17, lineHeight: 24 }}>
                      {item.hit!.text}
                    </Text>
                  )}
                </View>
              </View>
            </Pressable>
          )
        }
      />
    </KeyboardAvoidingView>
  );
}
