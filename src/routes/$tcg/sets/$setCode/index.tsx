import { createFileRoute, getRouteApi, notFound, stripSearchParams } from '@tanstack/react-router';
import z from 'zod';
import { CardOverview } from '@/parcels/overview/cards/CardOverview/CardOverview.tsx';
import {
  type DisplayMode,
  displayModes,
  type SortDirection,
  sortDirections,
  type TcgSortBy,
  type TcgUniqueBy,
  tcgSortBys,
  tcgUniqueBys,
} from '@/parcels/tcg/types.ts';

export const tcgSetParamsDefaults = {
  query: '',
  page: 1,
  sortDirection: 'auto' as SortDirection,
  display: 'grid' as DisplayMode,
  uniqueBy: 'prints' as TcgUniqueBy,
  sortBy: 'set' as TcgSortBy,
};
export const tcgSetParamsSchema = z.object({
  query: z.string().catch(tcgSetParamsDefaults.query),
  page: z.number().catch(tcgSetParamsDefaults.page),
  sortDirection: z.enum(sortDirections).catch(tcgSetParamsDefaults.sortDirection),
  display: z.enum(displayModes).catch(tcgSetParamsDefaults.display),
  uniqueBy: z.enum(tcgUniqueBys).catch(tcgSetParamsDefaults.uniqueBy),
  sortBy: z.enum(tcgSortBys).catch(tcgSetParamsDefaults.sortBy),
});

export const Route = createFileRoute('/$tcg/sets/$setCode/')({
  component: RouteComponent,
  loader: async ({ parentMatchPromise }) => {
    const { loaderData: set } = await parentMatchPromise;
    if (!set) throw notFound();
  },
  validateSearch: tcgSetParamsSchema,
  search: {
    middlewares: [stripSearchParams(tcgSetParamsDefaults)],
  },
});

const setRouteApi = getRouteApi('/$tcg/sets/$setCode');

function RouteComponent() {
  const set = setRouteApi.useLoaderData();
  const routeSearch = Route.useSearch();
  if (!set) return null;

  return <CardOverview set={set} routeSearch={routeSearch} />;
}
