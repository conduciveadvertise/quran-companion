import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Stepper, Toggle } from "@/components/native";
import { readable } from "@/lib/layout";
import { reciters } from "@/lib/player";
import { methods, placeFromTimeZone } from "@/lib/prayer";
import { BISMILLAH } from "@/lib/quran";
import { update, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { ARABIC_FONT, hairline, space, useThemeColors } from "@/lib/theme";
import { translations } from "@/lib/translations";

function Section({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <View style={{ paddingTop: space.group }}>
      <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, fontWeight: "600", marginBottom: space.stack, paddingHorizontal: space.inset }}>
        {title}
      </Text>
      <View className="rounded-card bg-card px-inset">{children}</View>
      {footer ? (
        <Text className="text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, marginTop: space.stack, paddingHorizontal: space.inset }}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

function Line({ first, children }: { first?: boolean; children: ReactNode }) {
  const c = useThemeColors();
  return <View style={{ minHeight: 52, justifyContent: "center", borderTopWidth: first ? 0 : hairline, borderTopColor: c.border, paddingVertical: space.stack }}>{children}</View>;
}

function Choice({ label, value, kind, first }: { label: string; value: string; kind: string; first?: boolean }) {
  const router = useRouter();
  const c = useThemeColors();
  return (
    <Line first={first}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={() => router.push({ pathname: "/pick/[kind]", params: { kind } })}
        className="min-h-[44px] flex-row items-center gap-stack active:opacity-60"
      >
        <Text className="text-foreground" style={{ fontSize: 17, lineHeight: 22 }}>
          {label}
        </Text>
        <Text className="flex-1 text-right text-muted-foreground" style={{ fontSize: 17, lineHeight: 22 }} numberOfLines={1}>
          {value}
        </Text>
        <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />
      </Pressable>
    </Line>
  );
}

export default function SettingsScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const s = useStore((x) => x);
  const place = s.place ?? placeFromTimeZone();
  const translation = translations.find((t) => t.id === s.translation) ?? translations[0];
  const methodId = s.method ?? place.method;

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}>
      <View style={[readable, { paddingHorizontal: space.inset }]}>
        <Section title="Reading">
          <Line first>
            <Text style={{ fontFamily: ARABIC_FONT, fontSize: s.arabicSize, lineHeight: Math.round(s.arabicSize * 2.25), color: c.foreground, textAlign: "center" }}>{BISMILLAH}</Text>
          </Line>
          <Line>
            <Stepper label="Arabic text size" value={s.arabicSize} min={20} max={44} step={2} onChange={(arabicSize) => update({ arabicSize })} format={(v) => `${v} pt`} />
          </Line>
          <Line>
            <Toggle label="Show translation" value={s.showTranslation} onChange={(showTranslation) => update({ showTranslation })} />
          </Line>
          <Choice label="Translation" value={`${translation.language} · ${translation.name}`} kind="translation" />
        </Section>

        <Section title="Recitation" footer="Recitations play over the internet, verse by verse.">
          <Choice first label="Reciter" value={reciters.find((r) => r.id === s.reciter)?.name ?? ""} kind="reciter" />
        </Section>

        <Section title="Prayer times" footer="Times are calculated on your phone. Your mosque's timetable may differ by a few minutes.">
          <Choice first label="Place" value={place.name} kind="place" />
          <Choice label="Calculation" value={methods.find((m) => m.id === methodId)?.name ?? ""} kind="method" />
          <Line>
            <Toggle label="Hanafi Asr" detail="A later Asr, as in the Hanafi school" value={s.hanafiAsr} onChange={(hanafiAsr) => update({ hanafiAsr })} />
          </Line>
        </Section>

        <Text className="text-center text-muted-foreground" style={{ fontSize: 13, lineHeight: 18, paddingTop: space.group, paddingHorizontal: space.inset }}>
          Arabic text: Uthmani script (Tanzil). English: Saheeh International. Other translations and recitations are provided by AlQuran Cloud and belong to
          their translators and reciters.
        </Text>
        <Text className="text-center text-foreground" style={{ fontSize: 15, lineHeight: 20, fontWeight: "700", letterSpacing: 0.4, paddingTop: space.inset }}>
          Noor Quran
        </Text>
      </View>
    </ScrollView>
  );
}
