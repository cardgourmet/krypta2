import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/@{$user}/lists')({
  staticData: {
    breadcrumb: { label: 'nav:user.lists' },
  },
});
