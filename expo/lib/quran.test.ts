import { expect, test } from "bun:test";

import { arabicLines, BISMILLAH, globalAyah, juzStarts, opensWithBismillah, searchVerses, surahs, TOTAL_AYAHS } from "./quran";

test("the Quran has 114 surahs and 6236 verses, each with Arabic text", () => {
  expect(surahs.length).toBe(114);
  expect(surahs.reduce((n, s) => n + s.ayahs, 0)).toBe(TOTAL_AYAHS);
  for (const s of surahs) expect(arabicLines(s.number).length).toBe(s.ayahs);
});

test("verses are numbered through the whole Quran", () => {
  expect(globalAyah(1, 1)).toBe(1);
  expect(globalAyah(2, 255)).toBe(262);
  expect(globalAyah(114, 6)).toBe(6236);
});

test("the basmala is a heading, not part of the first verse, outside Al-Faatiha", () => {
  expect(arabicLines(2)[0]).toBe("الٓمٓ");
  expect(arabicLines(1)[0]).toBe(BISMILLAH);
  expect(opensWithBismillah(9)).toBe(false);
  for (const s of surahs) if (opensWithBismillah(s.number)) expect(arabicLines(s.number)[0].startsWith(BISMILLAH)).toBe(false);
});

test("there are 30 juz and the second begins at 2:142", () => {
  expect(juzStarts.length).toBe(30);
  expect(juzStarts[1]).toEqual({ juz: 2, surah: 2, ayah: 142 });
});

test("search finds a verse by reference, translation and unmarked Arabic", () => {
  expect(searchVerses("2:255")[0]).toMatchObject({ surah: 2, ayah: 255 });
  expect(searchVerses("with hardship [will be] ease").some((h) => h.surah === 94)).toBe(true);
  expect(searchVerses("الحمد لله رب العالمين")[0]).toMatchObject({ surah: 1, ayah: 2 });
});
