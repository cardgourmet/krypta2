import { createFileRoute } from '@tanstack/react-router';
import type { AuthData } from '@/parcels/auth/AuthContext.ts';

export const Route = createFileRoute('/me')({
  staticData: {
    breadcrumb: {
      label: ({ match, t }) => {
        const { user } = match.context.auth as AuthData;
        return user ? `@${user.username}` : t('nav:user.guest');
      },
      noLink: true,
    },
  },
});
