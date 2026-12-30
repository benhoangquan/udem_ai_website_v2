const DATE_LOCALES: Record<string, string> = { en: "en-GB", fr: "fr-CA" };

/** "2026-12-25" -> "25 December 2026" / "25 décembre 2026" */
export function formatDate(date: string, locale: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(DATE_LOCALES[locale] ?? locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

/** ["A", "B"] -> "A and B" / "A et B" */
export function formatNames(names: string[], locale: string): string {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
}

const NUMBER_WORDS: Record<string, string[]> = {
  en: "zero one two three four five six seven eight nine ten".split(" "),
  fr: "zéro un deux trois quatre cinq six sept huit neuf dix".split(" "),
};

/** 6 -> "six". Numbers above ten stay as digits. */
export function numberWord(n: number, locale: string): string {
  return NUMBER_WORDS[locale]?.[n] ?? String(n);
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
