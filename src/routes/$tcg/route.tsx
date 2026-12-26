import { createFileRoute, notFound } from '@tanstack/react-router';
import { tcgBreadcrumb } from '@/parcels/layout/Breadcrumbs/tcgBreadcrumb';

const allowedTcgs = ['mtg', 'dlc', 'pcg'];

export const Route = createFileRoute('/$tcg')({
  beforeLoad: ({ params }) => {
    if (!allowedTcgs.includes(params.tcg)) throw notFound({ data: { tcg: params.tcg } });
  },
  staticData: {
    breadcrumb: tcgBreadcrumb,
  },
});
