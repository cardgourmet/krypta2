import { IconAlertTriangle } from '@tabler/icons-react';
import { use } from 'react';
import { useTranslation } from 'react-i18next';
import { InlineBanner } from '@/parcels/generic/InlineBanner/InlineBanner';

type KnownIssuesBannerProps = {
  className?: string;
  openReportCount: Promise<number>;
};

/** Needs a `Suspense` boundary while the open reports are loading. */
export const KnownIssuesBanner = ({ className, openReportCount }: KnownIssuesBannerProps) => {
  const { t } = useTranslation('details', { keyPrefix: 'report' });
  const count = use(openReportCount);

  if (count === 0) return null;

  return (
    <InlineBanner
      accent="complementary"
      className={className}
      icon={<IconAlertTriangle />}
      iconStyle="plain"
      title={t('knownIssuesBanner.title', { count })}
      variant="neutral"
    >
      {t('knownIssuesBanner.description')}
    </InlineBanner>
  );
};
