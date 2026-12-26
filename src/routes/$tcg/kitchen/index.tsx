import { createFileRoute } from '@tanstack/react-router';
import { SearchKitchenOverview } from '@/parcels/search/kitchen/overview/SearchKitchenOverview.tsx';

export const Route = createFileRoute('/$tcg/kitchen/')({
  component: RouteComponent,
  staticData: {
    breadcrumb: { label: 'nav:cuisine' },
    tcgSwitchable: true,
  },
});

function RouteComponent() {
  return <SearchKitchenOverview />;
}
