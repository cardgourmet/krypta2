import { Tooltip } from '@mantine/core';
import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext';
import { Button } from '@/parcels/generic/Button/Button';
import type { ListApiResource } from '@/parcels/lists/api';
import { useUserLists } from '@/parcels/lists/ListsContextProvider';
import { useGenerateExceededLimit } from '@/parcels/lists/useInList';
import { useToggleListResource } from '@/parcels/lists/useListResourceActions';

type FavoriteButtonProps = {
  resource: ListApiResource;
};

export const FavoriteButton = ({ resource }: FavoriteButtonProps) => {
  const { t } = useTranslation('lists', { keyPrefix: 'actionmenu' });
  const { user } = useAuth();
  const { lists } = useUserLists();
  const { getExceededLimit, isInList, isPending, toggle } = useToggleListResource(resource);
  const generateExceededTooltip = useGenerateExceededLimit();

  const favorites = lists.find(({ list }) => list.systemListType === 'favorites');
  const isFavorite = favorites ? isInList(favorites.list.id) : false;
  const exceededLimit = favorites ? getExceededLimit(favorites) : null;
  const isDisabled = user?.state !== 'verified' || !favorites || isPending(favorites.list.id) || !!exceededLimit;

  return (
    <Tooltip
      color="var(--gourmet-red-01)"
      disabled={!exceededLimit}
      label={generateExceededTooltip(exceededLimit ?? undefined)}
      withArrow
    >
      <Button
        aria-label={t(isFavorite ? 'favoriteRemove' : 'favorite')}
        disabled={isDisabled}
        leadingIcon={isFavorite ? <IconStarFilled /> : <IconStar />}
        onClick={() => favorites && toggle(favorites)}
        size="sm"
        variant="secondary"
      />
    </Tooltip>
  );
};
