import { Loader } from '@mantine/core';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { IconCheck, IconLanguage } from '@tabler/icons-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext';
import { updateUserSettings } from '@/parcels/auth/api';
import { ActionButton } from '@/parcels/generic/ActionButton/ActionButton';
import { Menu } from '@/parcels/generic/Menu/Menu';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { isAppLocale } from '@/parcels/i18n/locales';
import { useLocale } from '@/parcels/i18n/useLocale';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification';

export const LanguageSelectorDropdown = () => {
  const { t } = useTranslation('nav', { keyPrefix: 'language' });
  const { user, updateUser } = useAuth();
  const [locale, setLocale] = useLocale();

  const [isLoading, setLoading] = useState(false);

  const handleSyncChanged = async (syncEnabled: boolean) => {
    setLoading(true);

    if (user?.state !== 'verified') return;

    const res = await updateUserSettings({
      ...user?.settings,
      preferredLanguages: { ...user?.settings.preferredLanguages, syncLanguages: syncEnabled },
    });

    if (res.error) {
      sendErrorNotification(res.error);
    } else if (res.data) {
      updateUser(res.data);
    }

    setLoading(false);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ActionButton>
          <IconLanguage />
        </ActionButton>
      </DropdownMenuTrigger>

      <DropdownMenuContent asChild align="end" sideOffset={-4}>
        <Menu>
          <DropdownMenuRadioGroup
            onValueChange={async (value) => {
              if (isAppLocale(value)) await setLocale(value);
            }}
            value={locale}
          >
            <Menu.DropdownRadioItem value="en">{t('en')}</Menu.DropdownRadioItem>
            <Menu.DropdownRadioItem value="de">{t('de')}</Menu.DropdownRadioItem>
          </DropdownMenuRadioGroup>

          {user && (
            <>
              <Menu.DropdownSeparator />

              <Menu.DropdownItem
                icon={
                  isLoading ? (
                    <Loader size={16} />
                  ) : (
                    user.settings.preferredLanguages?.syncLanguages && <IconCheck color="var(--cgm-color-brand)" />
                  )
                }
                onClick={async (event) => {
                  event.preventDefault();
                  await handleSyncChanged(!user.settings.preferredLanguages?.syncLanguages);
                }}
              >
                {t('syncWithTcgs')}
              </Menu.DropdownItem>
              <Typeset
                block
                size="sm"
                style={{ hyphens: 'auto', maxWidth: '30ch', padding: '0 0.5rem' }}
                variant="secondary"
              >
                {t('syncExplanation')}
              </Typeset>
            </>
          )}
        </Menu>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
