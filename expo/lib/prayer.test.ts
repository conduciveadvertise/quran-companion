import { expect, test } from "bun:test";

import { nextPrayer, places, prayerTimes, qiblaBearing } from "./prayer";

const delhi = places.find((p) => p.name === "Delhi")!;

test("the Qibla from Delhi is a little south of west, from New York north-east", () => {
  expect(Math.round(qiblaBearing(delhi))).toBeGreaterThan(260);
  expect(Math.round(qiblaBearing(delhi))).toBeLessThan(272);
  const ny = places.find((p) => p.name === "New York")!;
  expect(Math.round(qiblaBearing(ny))).toBe(58);
});

test("the six times of a day come in order", () => {
  const rows = prayerTimes(delhi, new Date(2026, 11, 27, 12), null, false);
  expect(rows.map((r) => r.name)).toEqual(["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]);
  for (let i = 1; i < rows.length; i++) expect(rows[i].time.getTime()).toBeGreaterThan(rows[i - 1].time.getTime());
});

test("Hanafi Asr is later than the standard Asr", () => {
  const day = new Date(2026, 11, 27, 12);
  expect(prayerTimes(delhi, day, null, true)[3].time.getTime()).toBeGreaterThan(prayerTimes(delhi, day, null, false)[3].time.getTime());
});

test("after Isha the next prayer is tomorrow's Fajr, never sunrise", () => {
  const isha = prayerTimes(delhi, new Date(2026, 11, 27, 12), null, false)[5].time;
  const next = nextPrayer(delhi, new Date(isha.getTime() + 60000), null, false);
  expect(next.name).toBe("Fajr");
  expect(next.time.getTime()).toBeGreaterThan(isha.getTime());
  const fajr = prayerTimes(delhi, new Date(2026, 11, 27, 12), null, false)[0].time;
  expect(nextPrayer(delhi, new Date(fajr.getTime() + 60000), null, false).name).toBe("Dhuhr");
});
