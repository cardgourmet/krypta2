import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext';
import { updateUserSettings } from '@/parcels/auth/api';
import { type AppLocale, defaultLocale, isAppLocale } from '@/parcels/i18n/locales';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification';

/**
 * The UI locale. i18next is the single source of truth; persistence and `<html lang>`
 * are handled centrally in `i18n.ts`. Verified users also get the choice saved to their account.
 */
export function useLocale(): [AppLocale, (locale: AppLocale) => Promise<void>] {
  const { i18n } = useTranslation();
  const { user, updateUser } = useAuth();

  const locale = isAppLocale(i18n.resolvedLanguage) ? i18n.resolvedLanguage : defaultLocale;

  const setLocale = useCallback(
    async (next: AppLocale) => {
      await i18n.changeLanguage(next);

      if (user?.state !== 'verified') return;
      if (user.settings?.preferredLanguages?.global === next) return;

      const res = await updateUserSettings({
        ...user.settings,
        preferredLanguages: { ...user.settings?.preferredLanguages, global: next },
      });

      if (res.error) {
        sendErrorNotification(res.error);
      } else if (res.data) {
        updateUser(res.data);
      }
    },
    [i18n, user, updateUser],
  );

  return [locale, setLocale];
}
