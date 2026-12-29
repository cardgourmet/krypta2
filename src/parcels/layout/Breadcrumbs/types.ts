import type { AnyRouteMatch, useNavigate } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';

export type BreadcrumbContext = {
  /** The match of the route that defines the breadcrumb. */
  match: AnyRouteMatch;
  /** The deepest match, i.e. the page that is currently rendered. */
  leaf: AnyRouteMatch;
  t: TFunction;
};

export type BreadcrumbSwitcherOption = {
  value: string;
  label: string;
};

export type BreadcrumbSwitcher = {
  value: string;
  options: BreadcrumbSwitcherOption[];
  onSelect: (value: string, navigate: ReturnType<typeof useNavigate>) => void;
};

export type BreadcrumbDefinition = {
  /** An i18n key (including namespace, e.g. `nav:sets`) or a function resolving the label. */
  label: string | ((ctx: BreadcrumbContext) => string | undefined);
  /** Renders the crumb as icon only, the label is used as accessible name. */
  icon?: ReactNode;
  /** Renders the crumb as plain text, e.g. for path segments without a page of their own. */
  noLink?: boolean;
  /** Renders the crumb as dropdown to switch between sibling pages. */
  switcher?: (ctx: BreadcrumbContext) => BreadcrumbSwitcher | undefined;
};

export type BreadcrumbItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Undefined if the crumb should not be linked. */
  to?: string;
  switcher?: BreadcrumbSwitcher;
};

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    breadcrumb?: BreadcrumbDefinition;
    /** Whether the page exists for every TCG, enables the TCG switcher in the breadcrumbs. */
    tcgSwitchable?: boolean;
  }
}
