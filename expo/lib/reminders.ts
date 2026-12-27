import { defineNotifications } from "./os/notifications";

/** The app's only notifications: the five daily prayers, each at its time. */
export const reminders = defineNotifications({
  prayer: { label: "Prayer times", interruption: "timeSensitive" },
});
