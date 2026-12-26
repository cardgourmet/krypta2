import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { cardDetailDefaults, cardDetailSearchSchema } from '@/parcels/details/CardDetailsSearch.ts';
import { loadTcgPrintAndSet } from '@/parcels/details/loadTcgPrintAndSet.ts';
import { TcgPrintDetails } from '@/parcels/details/TcgPrintDetails/TcgPrintDetails.tsx';
import { fromLoaderData } from '@/parcels/layout/Breadcrumbs/useBreadcrumbTrail';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation.ts';

export const Route = createFileRoute('/$tcg/sets/$setCode/$collectorNumber/{-$any}')({
  component: RouteComponent,
  validateSearch: cardDetailSearchSchema,
  search: {
    middlewares: [stripSearchParams(cardDetailDefaults)],
  },
  loader: async ({ params, context, parentMatchPromise }) => {
    const userId = context.auth.user?.state === 'verified' ? context.auth.user?.id : undefined;
    const parentSet = parentMatchPromise.then((match) => match.loaderData);

    return loadTcgPrintAndSet(params.tcg as Tcg, params, userId, parentSet);
  },
  staticData: {
    breadcrumb: {
      label: fromLoaderData<Awaited<ReturnType<typeof loadTcgPrintAndSet>>>(({ print }) => print.name),
    },
  },
});

function RouteComponent() {
  return <TcgPrintDetails />;
}
