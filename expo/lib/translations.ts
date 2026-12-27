import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import { englishLines } from "./quran";

export const translations = [
  { id: "en.sahih", name: "Saheeh International", language: "English" },
  { id: "en.pickthall", name: "Pickthall", language: "English" },
  { id: "en.yusufali", name: "Yusuf Ali", language: "English" },
  { id: "ur.jalandhry", name: "Fateh Muhammad Jalandhry", language: "Urdu" },
  { id: "hi.hindi", name: "Farooq Khan & Nadwi", language: "Hindi" },
  { id: "bn.bengali", name: "Muhiuddin Khan", language: "Bengali" },
  { id: "ml.abdulhameed", name: "Abdul Hameed & Parappoor", language: "Malayalam" },
  { id: "ta.tamil", name: "Jan Trust Foundation", language: "Tamil" },
  { id: "id.indonesian", name: "Bahasa Indonesia", language: "Indonesian" },
  { id: "tr.diyanet", name: "Diyanet İşleri", language: "Turkish" },
  { id: "fr.hamidullah", name: "Muhammad Hamidullah", language: "French" },
] as const;

export const RTL_TRANSLATIONS = new Set(["ur.jalandhry"]);

const memory = new Map<string, string[]>();

async function load(edition: string, surah: number): Promise<string[]> {
  const key = `noor.tr.${edition}.${surah}`;
  const cached = memory.get(key);
  if (cached) return cached;
  const stored = await AsyncStorage.getItem(key).catch(() => null);
  if (stored) {
    const lines = JSON.parse(stored) as string[];
    memory.set(key, lines);
    return lines;
  }
  const res = await fetch(`https://api.alquran.cloud/v1/surah/${surah}/${edition}`);
  if (!res.ok) throw new Error("translation");
  const json = (await res.json()) as { data: { ayahs: { text: string }[] } };
  const lines = json.data.ayahs.map((a) => a.text);
  memory.set(key, lines);
  AsyncStorage.setItem(key, JSON.stringify(lines)).catch(() => {});
  return lines;
}

/** The surah in the chosen translation. English (Saheeh) is on the phone; the others are fetched once and kept. */
export function useTranslation(surah: number, edition: string) {
  const bundled = edition === "en.sahih";
  const [lines, setLines] = useState<string[] | null>(() => (bundled ? englishLines(surah) : (memory.get(`noor.tr.${edition}.${surah}`) ?? null)));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (bundled) {
      setLines(englishLines(surah));
      setFailed(false);
      return;
    }
    let live = true;
    setFailed(false);
    setLines(memory.get(`noor.tr.${edition}.${surah}`) ?? null);
    load(edition, surah)
      .then((l) => live && setLines(l))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [surah, edition, bundled, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { lines, failed, retry };
}
