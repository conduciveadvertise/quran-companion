import type { AudioPlayer } from "expo-audio";
import { useSyncExternalStore } from "react";

import { Audio } from "./audio";
import { getSurah, globalAyah } from "./quran";
import { getState } from "./store";

export const reciters = [
  { id: "ar.alafasy", name: "Mishary Alafasy", bitrate: 128 },
  { id: "ar.abdulbasitmurattal", name: "Abdul Basit (Murattal)", bitrate: 192 },
  { id: "ar.husary", name: "Mahmoud Al-Husary", bitrate: 128 },
  { id: "ar.minshawi", name: "Mohamed Al-Minshawi", bitrate: 128 },
  { id: "ar.abdurrahmaansudais", name: "Abdurrahman As-Sudais", bitrate: 192 },
  { id: "ar.mahermuaiqly", name: "Maher Al-Muaiqly", bitrate: 128 },
] as const;

export type Playing = { surah: number; ayah: number; playing: boolean };

/** False where this copy of the app has no sound yet; the reader then says so instead of playing. */
export const recitationAvailable = Audio !== null;

let current: Playing | null = null;
let player: AudioPlayer | null = null;
const listeners = new Set<() => void>();

function set(next: Playing | null) {
  current = next;
  listeners.forEach((l) => l());
}

function source(surah: number, ayah: number) {
  const r = reciters.find((x) => x.id === getState().reciter) ?? reciters[0];
  return { uri: `https://cdn.islamic.network/quran/audio/${r.bitrate}/${r.id}/${globalAyah(surah, ayah)}.mp3` };
}

export function playAyah(surah: number, ayah: number) {
  if (!Audio) return;
  const src = source(surah, ayah);
  if (!player) {
    Audio.setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    player = Audio.createAudioPlayer(src);
    player.addListener("playbackStatusUpdate", (status) => {
      if (!status.didJustFinish || !current?.playing) return;
      const s = getSurah(current.surah);
      // The recitation carries on verse by verse and rests at the end of the surah.
      if (s && current.ayah < s.ayahs) playAyah(current.surah, current.ayah + 1);
      else set(current ? { ...current, playing: false } : null);
    });
  } else {
    player.replace(src);
  }
  player.play();
  set({ surah, ayah, playing: true });
}

export function togglePlayback() {
  if (!player || !current) return;
  if (current.playing) player.pause();
  else player.play();
  set({ ...current, playing: !current.playing });
}

export function skip(by: 1 | -1) {
  if (!current) return;
  const s = getSurah(current.surah);
  const ayah = current.ayah + by;
  if (s && ayah >= 1 && ayah <= s.ayahs) playAyah(current.surah, ayah);
}

export function stopPlayback() {
  player?.pause();
  set(null);
}

export function usePlaying(): Playing | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => current,
    () => null,
  );
}
