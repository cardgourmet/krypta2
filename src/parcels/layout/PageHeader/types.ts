import type { ReactNode } from 'react';

export type PageHeaderProps = {
  actionsSlot?: ReactNode;
  /** Defaults to the breadcrumb label of the current page. */
  pageTitle?: string;
};
