import meta from "./data/meta.json";
import arabic from "./data/quran-ar.json";
import english from "./data/quran-en.json";

export type Surah = { number: number; arabic: string; name: string; meaning: string; ayahs: number; meccan: boolean };

type Meta = { surahs: [string, string, string, number, number][]; juz: [number, number][]; sajda: [number, number][] };
const m = meta as unknown as Meta;
const ar = arabic as unknown as string[][];
const en = english as unknown as string[][];

export const surahs: Surah[] = m.surahs.map(([a, name, meaning, ayahs, meccan], i) => ({
  number: i + 1,
  arabic: a,
  name,
  meaning,
  ayahs,
  meccan: meccan === 1,
}));

export const TOTAL_AYAHS = 6236;
export const BISMILLAH = ar[0][0];

/** Where each of the 30 juz begins. */
export const juzStarts = m.juz.map(([surah, ayah], i) => ({ juz: i + 1, surah, ayah }));

const offsets: number[] = [];
surahs.reduce((sum, s) => {
  offsets.push(sum);
  return sum + s.ayahs;
}, 0);

export function getSurah(number: number): Surah | undefined {
  return surahs[number - 1];
}

/** The verse's place in the whole Quran, 1 to 6236; recitation files are numbered this way. */
export function globalAyah(surah: number, ayah: number): number {
  return offsets[surah - 1] + ayah;
}

export function arabicLines(surah: number): string[] {
  return ar[surah - 1] ?? [];
}

export function englishLines(surah: number): string[] {
  return en[surah - 1] ?? [];
}

/** Every surah opens with the basmala except At-Tawba; in Al-Faatiha it is the first verse itself. */
export function opensWithBismillah(surah: number): boolean {
  return surah !== 1 && surah !== 9;
}

const sajdaKeys = new Set(m.sajda.map(([s, a]) => `${s}:${a}`));
export function isSajda(surah: number, ayah: number): boolean {
  return sajdaKeys.has(`${surah}:${ayah}`);
}

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function arabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

export function refLabel(surah: number, ayah: number): string {
  return `${surahs[surah - 1]?.name ?? ""} ${surah}:${ayah}`;
}

/** Share of the Quran that lies before and including this verse, 0 to 1. */
export function progressThrough(surah: number, ayah: number): number {
  return globalAyah(surah, ayah) / TOTAL_AYAHS;
}

/** One verse for each day, the same for everyone on that date. */
const DAILY = (
  [
    [94, 5], [2, 152], [13, 28], [3, 139], [93, 5], [29, 69], [2, 153], [55, 13], [14, 7], [40, 60], [8, 46], [20, 25], [20, 46], [50, 16],
    [2, 45], [51, 56], [87, 14], [87, 17], [91, 9], [15, 99], [16, 128], [18, 10], [23, 1], [23, 118], [26, 80], [33, 3], [35, 15], [36, 58],
    [42, 19], [47, 7], [53, 39], [61, 13], [67, 1], [73, 8], [76, 9], [89, 27], [99, 7], [94, 6], [93, 4], [2, 286], [65, 3], [39, 53],
  ] as [number, number][]
).filter(([s, a]) => ar[s - 1][a - 1].length <= 110);
export function verseOfDay(date: Date): { surah: number; ayah: number } {
  const day = Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  const [surah, ayah] = DAILY[((day % DAILY.length) + DAILY.length) % DAILY.length];
  return { surah, ayah };
}

export type SearchHit = { surah: number; ayah: number; text: string; arabic: boolean };

// Typed Arabic rarely matches the Uthmani spelling letter for letter (dagger alif, wasla), so both sides drop
// their marks and every alif before they are compared.
const stripMarks = (s: string) =>
  s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[ٱأإآا]/g, "")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
let plainArabic: string[][] | null = null;

/** Finds verses by a word in the translation, or by Arabic written with or without its marks. */
export function searchVerses(query: string, limit = 60): SearchHit[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const hits: SearchHit[] = [];
  const isArabic = /[\u0600-\u06FF]/.test(q);
  if (isArabic) {
    plainArabic ??= ar.map((rows) => rows.map(stripMarks));
    const needle = stripMarks(q);
    for (let s = 0; s < plainArabic.length && hits.length < limit; s++) {
      for (let a = 0; a < plainArabic[s].length && hits.length < limit; a++) {
        if (plainArabic[s][a].includes(needle)) hits.push({ surah: s + 1, ayah: a + 1, text: ar[s][a], arabic: true });
      }
    }
    return hits;
  }
  const ref = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/.exec(q);
  if (ref) {
    const s = Number(ref[1]);
    const a = Number(ref[2]);
    if (surahs[s - 1] && a >= 1 && a <= surahs[s - 1].ayahs) return [{ surah: s, ayah: a, text: en[s - 1][a - 1], arabic: false }];
  }
  const needle = q.toLowerCase();
  for (let s = 0; s < en.length && hits.length < limit; s++) {
    for (let a = 0; a < en[s].length && hits.length < limit; a++) {
      if (en[s][a].toLowerCase().includes(needle)) hits.push({ surah: s + 1, ayah: a + 1, text: en[s][a], arabic: false });
    }
  }
  return hits;
}

const plainName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function searchSurahs(query: string): Surah[] {
  const q = plainName(query);
  const n = Number(query.trim());
  if (!q) return [];
  return surahs.filter((s) => s.number === n || plainName(s.name).includes(q) || plainName(s.meaning).includes(q)).slice(0, 8);
}
