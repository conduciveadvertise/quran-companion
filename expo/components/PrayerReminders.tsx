import { useMemo } from "react";

import { useNow } from "@/components/native";
import { useNotificationPermission } from "@/lib/os/notifications";
import { formatTime, placeFromTimeZone, prayerTimes } from "@/lib/prayer";
import { reminders } from "@/lib/reminders";
import { dayKey, useStore } from "@/lib/store";

/** Keeps the phone's pending reminders equal to the next three days of prayer times while reminders are on. */
export function PrayerReminders() {
  const on = useStore((s) => s.reminders);
  const saved = useStore((s) => s.place);
  const method = useStore((s) => s.method);
  const hanafi = useStore((s) => s.hanafiAsr);
  const { allowed } = useNotificationPermission();
  const today = dayKey(useNow("minute"));

  const list = useMemo(() => {
    if (!on || !allowed) return [];
    const place = saved ?? placeFromTimeZone();
    const now = Date.now();
    return [0, 1, 2].flatMap((d) => {
      const date = new Date(now + d * 86400000);
      return prayerTimes(place, date, method, hanafi)
        .filter((r) => r.name !== "Sunrise" && r.time.getTime() > now)
        .map((r) => ({
          id: `${dayKey(date)}-${r.name}`,
          kind: "prayer" as const,
          title: `${r.name} · ${formatTime(r.time, place.tz)}`,
          body: `It is time for ${r.name} in ${place.name}.`,
          at: r.time,
        }));
    });
    // `today` rolls the three-day window forward at midnight.
  }, [on, allowed, saved, method, hanafi, today]);

  reminders.useSchedule(list);
  return null;
}
