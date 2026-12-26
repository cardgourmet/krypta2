import { getNameByTcg } from '@/parcels/tcg/getNameByTcg';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import type { BreadcrumbDefinition } from './types';

const tcgs: Tcg[] = ['mtg', 'pcg', 'dlc'];

/** Breadcrumb of the `$tcg` route, offers a TCG switcher on pages with `staticData.tcgSwitchable`. */
export const tcgBreadcrumb: BreadcrumbDefinition = {
  label: ({ match }) => getNameByTcg(match.params.tcg as Tcg),
  switcher: ({ match, leaf }) => {
    if (!leaf.staticData.tcgSwitchable) return undefined;

    return {
      value: match.params.tcg,
      options: tcgs.map((tcg) => ({ value: tcg, label: getNameByTcg(tcg) })),
      onSelect: (tcg, navigate) => {
        // noinspection JSIgnoredPromiseFromCall
        navigate({
          to: '.',
          params: (previous: Record<string, string>) => ({ ...previous, tcg }),
          search: (previous: Record<string, unknown>) => previous,
        } as Parameters<typeof navigate>[0]);
      },
    };
  },
};
