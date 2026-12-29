import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/$tcg/sets')({
  staticData: {
    breadcrumb: { label: 'nav:sets' },
  },
});
