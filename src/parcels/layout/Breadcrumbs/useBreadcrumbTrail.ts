import { type AnyRouteMatch, useMatches } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { BreadcrumbContext, BreadcrumbItem } from './types';

/**
 * Builds the breadcrumb trail from the `staticData.breadcrumb` definitions of all currently matched routes.
 * The last item is the current page.
 */
export function useBreadcrumbTrail() {
  const { t } = useTranslation();
  const matches = useMatches();

  return useMemo(() => {
    const leaf = matches[matches.length - 1];
    if (!leaf) return [];

    return matches.flatMap((match): BreadcrumbItem[] => {
      const definition = match.staticData.breadcrumb;
      if (!definition) return [];

      const ctx: BreadcrumbContext = { match, leaf, t };
      const label = typeof definition.label === 'function' ? definition.label(ctx) : t(definition.label);
      if (!label) return [];

      return [
        {
          id: match.id,
          label,
          icon: definition.icon,
          to: definition.noLink ? undefined : match.pathname,
          switcher: definition.switcher?.(ctx),
        },
      ];
    });
  }, [matches, t]);
}

/** Returns the breadcrumb of the current page. */
export function useCurrentBreadcrumb() {
  const trail = useBreadcrumbTrail();
  return trail.at(trail.length - 1);
}

/** Typed helper to derive a breadcrumb label from the loader data of the defining route. */
export function fromLoaderData<T>(resolve: (data: T, ctx: BreadcrumbContext) => string | undefined) {
  return (ctx: BreadcrumbContext) => {
    const data = (ctx.match as AnyRouteMatch).loaderData as T | undefined;
    return data === undefined ? undefined : resolve(data, ctx);
  };
}
