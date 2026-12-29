import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { Breadcrumbs } from '@/parcels/layout/Breadcrumbs/Breadcrumbs';
import { useCurrentBreadcrumb } from '@/parcels/layout/Breadcrumbs/useBreadcrumbTrail';
import styles from './PageHeader.module.css';
import type { PageHeaderProps } from './types';
import { useCompactPageHeader } from './useCompactPageHeader';

export const PageHeader = ({ actionsSlot, pageTitle }: PageHeaderProps) => {
  const currentBreadcrumb = useCurrentBreadcrumb();
  const { headerRef, isCompact, sentinelRef } = useCompactPageHeader();

  const title = pageTitle ?? currentBreadcrumb?.label;

  return (
    <>
      <header className={styles.base} data-cgm-compact={isCompact || undefined} data-cgm-page-header ref={headerRef}>
        <div className={styles.maxWidthContainer}>
          <Breadcrumbs className={styles.breadcrumbs} />

          <div className={styles.titleBar}>
            <div className={styles.titleStack}>
              <Typeset asChild className={styles.title} variant="primary" weight={650}>
                <h1>{title}</h1>
              </Typeset>

              <Typeset aria-hidden block className={styles.compactTitle} variant="primary" weight={550}>
                {title}
              </Typeset>
            </div>

            {actionsSlot && <div className={styles.actions}>{actionsSlot}</div>}
          </div>
        </div>
      </header>

      <div className={styles.compactSentinel} ref={sentinelRef} />
    </>
  );
};
