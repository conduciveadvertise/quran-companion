import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Qibla } from "adhan";

import type { Place } from "./store";

export const methods = [
  { id: "MuslimWorldLeague", name: "Muslim World League" },
  { id: "Karachi", name: "University of Islamic Sciences, Karachi" },
  { id: "UmmAlQura", name: "Umm al-Qura, Makkah" },
  { id: "Egyptian", name: "Egyptian General Authority" },
  { id: "Dubai", name: "Dubai" },
  { id: "Qatar", name: "Qatar" },
  { id: "Kuwait", name: "Kuwait" },
  { id: "Turkey", name: "Diyanet, Türkiye" },
  { id: "Singapore", name: "Singapore, Malaysia, Indonesia" },
  { id: "NorthAmerica", name: "ISNA, North America" },
  { id: "MoonsightingCommittee", name: "Moonsighting Committee" },
] as const;

type MethodId = (typeof methods)[number]["id"];

export const places: Place[] = [
  { name: "Makkah", lat: 21.3891, lon: 39.8579, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "Madinah", lat: 24.4672, lon: 39.6112, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "Riyadh", lat: 24.7136, lon: 46.6753, tz: "Asia/Riyadh", method: "UmmAlQura" },
  { name: "Delhi", lat: 28.6139, lon: 77.209, tz: "Asia/Kolkata", method: "Karachi" },
  { name: "Mumbai", lat: 19.076, lon: 72.8777, tz: "Asia/Kolkata", method: "Karachi" },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867, tz: "Asia/Kolkata", method: "Karachi" },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata", method: "Karachi" },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639, tz: "Asia/Kolkata", method: "Karachi" },
  { name: "Karachi", lat: 24.8607, lon: 67.0011, tz: "Asia/Karachi", method: "Karachi" },
  { name: "Lahore", lat: 31.5204, lon: 74.3587, tz: "Asia/Karachi", method: "Karachi" },
  { name: "Dhaka", lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka", method: "Karachi" },
  { name: "Jakarta", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta", method: "Singapore" },
  { name: "Kuala Lumpur", lat: 3.139, lon: 101.6869, tz: "Asia/Kuala_Lumpur", method: "Singapore" },
  { name: "Dubai", lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai", method: "Dubai" },
  { name: "Doha", lat: 25.2854, lon: 51.531, tz: "Asia/Qatar", method: "Qatar" },
  { name: "Kuwait City", lat: 29.3759, lon: 47.9774, tz: "Asia/Kuwait", method: "Kuwait" },
  { name: "Istanbul", lat: 41.0082, lon: 28.9784, tz: "Europe/Istanbul", method: "Turkey" },
  { name: "Cairo", lat: 30.0444, lon: 31.2357, tz: "Africa/Cairo", method: "Egyptian" },
  { name: "Lagos", lat: 6.5244, lon: 3.3792, tz: "Africa/Lagos", method: "MuslimWorldLeague" },
  { name: "London", lat: 51.5074, lon: -0.1278, tz: "Europe/London", method: "MoonsightingCommittee" },
  { name: "Paris", lat: 48.8566, lon: 2.3522, tz: "Europe/Paris", method: "MuslimWorldLeague" },
  { name: "Berlin", lat: 52.52, lon: 13.405, tz: "Europe/Berlin", method: "MuslimWorldLeague" },
  { name: "New York", lat: 40.7128, lon: -74.006, tz: "America/New_York", method: "NorthAmerica" },
  { name: "Toronto", lat: 43.6532, lon: -79.3832, tz: "America/Toronto", method: "NorthAmerica" },
  { name: "Chicago", lat: 41.8781, lon: -87.6298, tz: "America/Chicago", method: "NorthAmerica" },
  { name: "Los Angeles", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles", method: "NorthAmerica" },
  { name: "Sydney", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney", method: "MuslimWorldLeague" },
];

const zoneAliases: Record<string, string> = { "Asia/Calcutta": "Asia/Kolkata", "Asia/Dacca": "Asia/Dhaka", "Asia/Istanbul": "Europe/Istanbul" };

/** A starting place from the phone's time zone, so the first open already shows times; Makkah when it is unknown. */
export function placeFromTimeZone(): Place {
  let tz = "";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    tz = "";
  }
  tz = zoneAliases[tz] ?? tz;
  return places.find((p) => p.tz === tz) ?? places[0];
}

export const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerName = (typeof PRAYERS)[number];
export type PrayerRow = { name: PrayerName; time: Date };

export function prayerTimes(place: Place, date: Date, method: string | null, hanafiAsr: boolean): PrayerRow[] {
  const id = (method ?? place.method) as MethodId;
  const params = (CalculationMethod[id] ?? CalculationMethod.MuslimWorldLeague)();
  params.madhab = hanafiAsr ? Madhab.Hanafi : Madhab.Shafi;
  const t = new PrayerTimes(new Coordinates(place.lat, place.lon), date, params);
  return [
    { name: "Fajr", time: t.fajr },
    { name: "Sunrise", time: t.sunrise },
    { name: "Dhuhr", time: t.dhuhr },
    { name: "Asr", time: t.asr },
    { name: "Maghrib", time: t.maghrib },
    { name: "Isha", time: t.isha },
  ];
}

/** The next prayer after `now` (sunrise is not a prayer), looking into tomorrow after Isha. */
export function nextPrayer(place: Place, now: Date, method: string | null, hanafiAsr: boolean): PrayerRow {
  const isPrayer = (r: PrayerRow) => r.name !== "Sunrise" && r.time.getTime() > now.getTime();
  const today = prayerTimes(place, now, method, hanafiAsr).find(isPrayer);
  if (today) return today;
  const tomorrow = new Date(now.getTime() + 86400000);
  return prayerTimes(place, tomorrow, method, hanafiAsr)[0];
}

/** Degrees clockwise from true north toward the Kaaba. */
export function qiblaBearing(place: Pick<Place, "lat" | "lon">): number {
  return Qibla(new Coordinates(place.lat, place.lon));
}

export function formatTime(date: Date, tz: string | null): string {
  try {
    return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", ...(tz ? { timeZone: tz } : null) });
  } catch {
    return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }
}

export function hijriDate(date: Date): string | null {
  try {
    const text = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(date);
    // A phone without the Islamic calendar answers with the ordinary date; show nothing then.
    return /14\d\d/.test(text) ? text.replace(/\s*AH$/, " AH") : null;
  } catch {
    return null;
  }
}
