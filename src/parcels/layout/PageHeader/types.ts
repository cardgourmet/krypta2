import type { ReactNode } from 'react';

export type PageHeaderProps = {
  endSlot?: ReactNode;
  /** Defaults to the breadcrumb label of the current page. */
  pageTitle?: string;
};
