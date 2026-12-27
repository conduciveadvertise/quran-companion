import type { AndroidSymbol, SFSymbol } from "expo-symbols";

type Tab = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol };

/** The app's places, most used first. Both tab layouts map over this list. */
export const tabs: Tab[] = [
  { name: "index", title: "Quran", sf: { default: "book", selected: "book.fill" }, md: "menu_book", web: "menu_book" },
  { name: "prayer", title: "Prayer", sf: { default: "clock", selected: "clock.fill" }, md: "schedule", web: "schedule" },
  { name: "dhikr", title: "Dhikr", sf: { default: "hand.tap", selected: "hand.tap.fill" }, md: "touch_app", web: "touch_app" },
  { name: "saved", title: "Saved", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
];
