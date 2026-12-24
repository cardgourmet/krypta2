import type { ReactNode } from 'react';
import type { BreadcrumbProps } from '@/parcels/homepage/Breadcrumbs/Breadcrumbs';

export type PageHeaderProps = {
  /** Additional breadcrumb entries after the TCG, the last entry is the current page. */
  breadcrumbs?: BreadcrumbProps['moreSubpages'];
  endSlot?: ReactNode;
  pageTitle: string;
};
