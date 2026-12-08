import { en } from "./en";

export type Locale = "en" | "ur" | "ps";

const dictionaries = {
  en,
  // Phase 2 future expansion: Urdu & Pashto dictionaries plug in here
  ur: en,
  ps: en,
} as const;

export function getDictionary(locale: Locale = "en") {
  return dictionaries[locale] ?? dictionaries.en;
}

export function getDirection(locale: Locale = "en"): "ltr" | "rtl" {
  return locale === "ur" || locale === "ps" ? "rtl" : "ltr";
}
