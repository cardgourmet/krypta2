import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext';
import { isAppLocale } from '@/parcels/i18n/locales';

/**
 * Applies the account's global language to the UI whenever it changes on the server side
 * (login, user refresh, settings page). For verified users the account wins over the local choice.
 */
export function LocaleSync() {
  const { i18n } = useTranslation();
  const { user } = useAuth();

  const isVerified = user?.state === 'verified';
  const accountLocale = user?.settings?.preferredLanguages?.global;

  useEffect(() => {
    if (!isVerified || !isAppLocale(accountLocale)) return;
    if (i18n.resolvedLanguage === accountLocale) return;

    // noinspection JSIgnoredPromiseFromCall
    i18n.changeLanguage(accountLocale);
  }, [i18n, isVerified, accountLocale]);

  return null;
}
