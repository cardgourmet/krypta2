import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { cardDetailDefaults, cardDetailSearchSchema } from '@/parcels/card-details/CardDetailsSearch.ts';
import { loadTcgPrintAndSet } from '@/parcels/card-details/loadTcgPrintAndSet.ts';
import { TcgPrintDetails } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetails.tsx';
import { fromLoaderData } from '@/parcels/layout/Breadcrumbs/useBreadcrumbTrail';
import { getOpenReports } from '@/parcels/reports/api.ts';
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

    const data = await loadTcgPrintAndSet(params.tcg as Tcg, params, userId, parentSet);

    // not awaited, so the page doesn't wait for it (consumed with `use()`)
    const openReportCount = getOpenReports(params.tcg as Tcg, 'print', data.print.print.id).then(
      (response) => response.data?.items?.length ?? 0,
      () => 0,
    );

    return { ...data, openReportCount };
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
