import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { Location } from "@/lib/location";
import { reciters, stopPlayback } from "@/lib/player";
import { methods, placeFromTimeZone, places } from "@/lib/prayer";
import { update, useStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";
import { translations } from "@/lib/translations";

type Option = { id: string; title: string; detail?: string };

export default function PickScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const router = useRouter();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const s = useStore((x) => x);
  const [locating, setLocating] = useState(false);
  const place = s.place ?? placeFromTimeZone();

  let title = "Translation";
  let options: Option[] = translations.map((t) => ({ id: t.id, title: t.language, detail: t.name }));
  let selected: string = s.translation;
  let choose = (id: string) => update({ translation: id, showTranslation: true });

  if (kind === "reciter") {
    title = "Reciter";
    options = reciters.map((r) => ({ id: r.id, title: r.name }));
    selected = s.reciter;
    choose = (id) => {
      stopPlayback();
      update({ reciter: id });
    };
  } else if (kind === "method") {
    title = "Calculation";
    options = methods.map((m) => ({ id: m.id, title: m.name, detail: m.id === place.method ? `Usual for ${place.name}` : undefined }));
    selected = s.method ?? place.method;
    choose = (id) => update({ method: id === place.method ? null : id });
  } else if (kind === "place") {
    title = "Place";
    options = places.map((p) => ({ id: p.name, title: p.name }));
    selected = place.tz === null ? "" : place.name;
    choose = (id) => update({ place: places.find((p) => p.name === id) ?? null, method: null });
  }

  const useMyLocation = async () => {
    if (!Location) {
      toast.show({ message: "Location isn't available on this phone yet. Choose a city below." });
      return;
    }
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        toast.show({ message: "Location is off for Noor Quran. Choose a city below, or allow it in your phone's settings." });
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lon } = position.coords;
      const found = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon }).catch(() => []);
      const name = found[0]?.city ?? found[0]?.subregion ?? found[0]?.region ?? "My location";
      update({ place: { name, lat, lon, tz: null, method: placeFromTimeZone().method }, method: null });
      router.back();
    } catch {
      toast.show({ message: "Your location couldn't be found. Choose a city below." });
    } finally {
      setLocating(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title }} />
      <FlatList
        data={options}
        keyExtractor={(o) => o.id}
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + space.group }}
        ListHeaderComponent={
          kind === "place" ? (
            <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: space.inset }]}>
              <Pressable
                accessibilityRole="button"
                onPress={useMyLocation}
                disabled={locating}
                className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-control bg-primary px-inset active:opacity-90"
              >
                {locating ? <ActivityIndicator color={c.primaryForeground} /> : <SymbolView {...symbolProps("location.fill")} size={18} tintColor={c.primaryForeground} />}
                <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: "600", color: c.primaryForeground }}>{place.tz === null ? `Using your location · ${place.name}` : "Use my location"}</Text>
              </Pressable>
              <Text className="pt-stack text-muted-foreground" style={{ fontSize: 13, lineHeight: 18 }}>
                Your location gives exact prayer times and a Qibla compass that turns with your phone. It stays on this phone.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const on = item.id === selected;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tick();
                choose(item.id);
                router.back();
              }}
              className="active:bg-secondary"
            >
              <View style={[readable, { paddingHorizontal: space.margin }]}>
                <View className="flex-row items-center gap-item" style={{ minHeight: 56, borderTopWidth: index === 0 ? 0 : hairline, borderTopColor: c.border }}>
                  <View className="flex-1">
                    <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: on ? "600" : "400", color: on ? c.primary : c.foreground }}>{item.title}</Text>
                    {item.detail ? (
                      <Text className="text-muted-foreground" style={{ fontSize: 15, lineHeight: 20 }}>
                        {item.detail}
                      </Text>
                    ) : null}
                  </View>
                  {on ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </>
  );
}
