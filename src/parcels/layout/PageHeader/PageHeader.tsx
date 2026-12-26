import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { Breadcrumbs } from '@/parcels/layout/Breadcrumbs/Breadcrumbs';
import { useCurrentBreadcrumb } from '@/parcels/layout/Breadcrumbs/useBreadcrumbTrail';
import styles from './PageHeader.module.css';
import type { PageHeaderProps } from './types';

export const PageHeader = ({ endSlot, pageTitle }: PageHeaderProps) => {
  const currentBreadcrumb = useCurrentBreadcrumb();

  return (
    <header className={styles.base}>
      <div className={styles.maxWidthContainer}>
        <Breadcrumbs className={styles.breadcrumbs} />

        <div className={styles.titleContainer}>
          <Typeset asChild className={styles.title} variant="primary" weight={650}>
            <h1>{pageTitle ?? currentBreadcrumb?.label}</h1>
          </Typeset>

          {endSlot}
        </div>
      </div>
    </header>
  );
};
