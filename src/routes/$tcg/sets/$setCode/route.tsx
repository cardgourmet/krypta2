import { createFileRoute } from '@tanstack/react-router';
import { fromLoaderData } from '@/parcels/layout/Breadcrumbs/useBreadcrumbTrail';
import { fetchSetByQuery } from '@/parcels/tcg/fetchSetByQuery.ts';
import type { TcgDataSet } from '@/parcels/tcg/types.ts';

export const Route = createFileRoute('/$tcg/sets/$setCode')({
  loader: async ({ params }) => {
    const { tcg, setCode } = params;

    const setRes = await fetchSetByQuery(tcg, `set="${setCode}"`);
    return setRes?.data?.set ?? null;
  },
  staticData: {
    breadcrumb: {
      label: fromLoaderData<TcgDataSet | null>(
        (set, { match }) => set?.translations.en.name ?? match.params.setCode.toUpperCase(),
      ),
    },
  },
});
