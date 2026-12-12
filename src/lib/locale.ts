export const LOCALES = ["pt", "fa", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return LOCALES.includes(value as Locale);
}

export function htmlLang(locale: Locale) {
  if (locale === "pt") return "pt-BR";
  return locale;
}
