import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

export type Bookmark = { surah: number; ayah: number; at: number; example?: boolean };
export type Place = { name: string; lat: number; lon: number; tz: string | null; method: string };

export type State = {
  lastRead: { surah: number; ayah: number; at: number } | null;
  bookmarks: Bookmark[];
  translation: string;
  showTranslation: boolean;
  reciter: string;
  arabicSize: number;
  /** null until the person picks one; the Prayer screen then starts from the phone's time zone. */
  place: Place | null;
  /** null follows the place's usual method. */
  method: string | null;
  hanafiAsr: boolean;
  reminders: boolean;
  dhikr: { preset: number; counts: number[]; day: string; today: number };
};

const KEY = "noor.state.v1";

const defaults: State = {
  lastRead: null,
  // Three well-loved verses to start with, marked as examples on the Saved screen.
  bookmarks: [
    { surah: 2, ayah: 255, at: 3, example: true },
    { surah: 94, ayah: 5, at: 2, example: true },
    { surah: 2, ayah: 286, at: 1, example: true },
  ],
  translation: "en.sahih",
  showTranslation: true,
  reciter: "ar.alafasy",
  arabicSize: 28,
  place: null,
  method: null,
  hanafiAsr: false,
  reminders: false,
  dhikr: { preset: 0, counts: [0, 0, 0, 0, 0], day: "", today: 0 },
};

let state: State = defaults;
const listeners = new Set<() => void>();
let saving: ReturnType<typeof setTimeout> | null = null;

let changedBeforeLoad: Partial<State> = {};
let loaded = false;

AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (!raw) return;
    state = { ...defaults, ...(JSON.parse(raw) as Partial<State>), ...changedBeforeLoad };
    listeners.forEach((l) => l());
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
  });

export function getState(): State {
  return state;
}

export function update(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const p = typeof patch === "function" ? patch(state) : patch;
  if (!loaded) changedBeforeLoad = { ...changedBeforeLoad, ...p };
  state = { ...state, ...p };
  listeners.forEach((l) => l());
  if (saving) clearTimeout(saving);
  saving = setTimeout(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, 300);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Select a field (or the whole state); the selector must return a value that is stable between changes. */
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(defaults),
  );
}

export function isBookmarked(list: Bookmark[], surah: number, ayah: number): boolean {
  return list.some((b) => b.surah === surah && b.ayah === ayah);
}

/** Adds the verse, or removes it when it is already saved. Returns whether it is saved afterwards. */
export function toggleBookmark(surah: number, ayah: number): boolean {
  const saved = isBookmarked(state.bookmarks, surah, ayah);
  update({
    bookmarks: saved
      ? state.bookmarks.filter((b) => !(b.surah === surah && b.ayah === ayah))
      : [{ surah, ayah, at: Date.now() }, ...state.bookmarks],
  });
  return !saved;
}

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
