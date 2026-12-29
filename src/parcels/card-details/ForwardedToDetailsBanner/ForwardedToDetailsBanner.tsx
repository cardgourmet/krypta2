import { IconArrowForwardUp } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { updateUserSettings } from '@/parcels/auth/api.ts';
import { Button } from '@/parcels/generic/Button/Button';
import { InlineBanner } from '@/parcels/generic/InlineBanner/InlineBanner';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification.tsx';
import { useLocalUserStateStore } from '@/parcels/state/LocalUserStateStore.tsx';

export function ForwardedToDetailsBanner({ className }: { className?: string }) {
  const { t } = useTranslation('details', { keyPrefix: 'forwarded' });

  const showBanner = useLocalUserStateStore((state) => state.showForwardBanner);
  const setShowBanner = useLocalUserStateStore((state) => state.setShowForwardBanner);
  const wasForwarded = useLocalUserStateStore((state) => state.wasDetailsForwarded);
  const { user, updateUser } = useAuth();

  // forwarding is enabled unless the user explicitly disabled it, see useCardOverviewData
  const forwardingEnabled = user?.settings?.search?.forwardToDetailPage ?? true;
  if (!showBanner || !wasForwarded || user?.state !== 'verified' || !forwardingEnabled) return null;

  const disableForwarding = () => {
    setShowBanner(false);

    requestAnimationFrame(async () => {
      const res = await updateUserSettings({
        ...user.settings,
        search: {
          ...user.settings?.search,
          forwardToDetailPage: false,
        },
      });

      if (res.error) {
        sendErrorNotification(res.error);
        return;
      }

      if (res.data) updateUser(res.data);
    });
  };

  return (
    <InlineBanner
      actionsSlot={
        <>
          <Button onClick={disableForwarding} size="sm" variant="tertiary">
            {t('disable')}
          </Button>
          <Button onClick={() => setShowBanner(false)} size="sm" variant="primary">
            {t('keep')}
          </Button>
        </>
      }
      className={className}
      icon={<IconArrowForwardUp />}
      iconStyle="plain"
      title={t('title')}
    >
      {t('description')}
    </InlineBanner>
  );
}
