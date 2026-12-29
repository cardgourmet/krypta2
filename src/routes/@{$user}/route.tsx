import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/@{$user}')({
  staticData: {
    breadcrumb: { label: ({ match }) => `@${match.params.user}`, noLink: true },
  },
});
