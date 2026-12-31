export const defaultLocale: AppLocale = 'en';
export const supportedLocales = ['en', 'de'] as const;

export type AppLocale = (typeof supportedLocales)[number];

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (supportedLocales as readonly string[]).includes(value);
}

const localeStorageKey = 'cgm-language';

export function readStoredLocale(): AppLocale | undefined {
  try {
    const raw = localStorage.getItem(localeStorageKey);
    if (raw === null) return undefined;

    // Mantine's useLocalStorage stored the value JSON-encoded (`"de"`); accept plain values too.
    let value: unknown = raw;
    try {
      value = JSON.parse(raw);
    } catch {
      // plain string
    }

    return isAppLocale(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

export function storeLocale(locale: AppLocale) {
  try {
    localStorage.setItem(localeStorageKey, JSON.stringify(locale));
  } catch {
    // storage unavailable (private mode, blocked site data) – locale just won't persist
  }
}
