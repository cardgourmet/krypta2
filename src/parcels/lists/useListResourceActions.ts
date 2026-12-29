import { useCallback, useState } from 'react';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { CONTEXT_LIST_MAIN, useActiveLists, useActiveListsResource } from '@/parcels/lists/ActiveListsState.tsx';
import { addResourcesToList, type ListApiResource, removeResourcesFromList } from '@/parcels/lists/api.ts';
import type { UserList, UserListResource, UserListWithResources } from '@/parcels/lists/types.ts';
import { useCheckUserLimits } from '@/parcels/lists/useInList.tsx';
import { sendListActionNotification } from '@/parcels/notification/list/sendListActionNotification.tsx';
import { sendErrorNotification } from '@/parcels/notification/sendErrorNotification.tsx';

type ListResourceActionsOptions = {
  /** Active lists context that is updated after a successful action. */
  context?: string;
  /** Whether the change should be synced to all other active lists contexts. */
  sync?: boolean;
};

const getResolvedById = (resources: ListApiResource[]) =>
  Object.fromEntries(resources.map((resource) => [resource.id, resource.resolved]));

/**
 * Adds/removes resources to/from a list, updates the active lists state and notifies the user.
 * Resolves with the affected list resources, or `undefined` if the action failed.
 */
export function useListResourceActions({ context = CONTEXT_LIST_MAIN, sync }: ListResourceActionsOptions = {}) {
  const { user } = useAuth();
  const { addResources, removeResources } = useActiveLists(context);

  const add = useCallback(
    async (list: UserList, resources: ListApiResource[]) => {
      if (!user?.id) return;

      const response = await addResourcesToList(user.id, list.id, resources);
      if (response.error) {
        sendErrorNotification(response.error);
        return;
      }

      const added = response.data ?? [];
      if (added.length > 0) {
        addResources(added, sync);
        sendListActionNotification(list, 'add', { resources: added, resolved: getResolvedById(resources) });
      }

      return added;
    },
    [addResources, sync, user?.id],
  );

  const remove = useCallback(
    async (list: UserList, resources: ListApiResource[]) => {
      if (!user?.id) return;

      const resourceIds = resources.map((resource) => resource.id);
      const response = await removeResourcesFromList(user.id, list.id, resourceIds);
      if (response.error) {
        sendErrorNotification(response.error);
        return;
      }

      removeResources(resourceIds, [list.id]);

      const removed = resources.map(
        (resource) =>
          ({
            game: resource.game,
            listId: list.id,
            resourceId: resource.id,
            resourceType: resource.resourceType,
          }) as UserListResource,
      );
      sendListActionNotification(list, 'remove', { resources: removed, resolved: getResolvedById(resources) });

      return removed;
    },
    [removeResources, user?.id],
  );

  return { add, remove };
}

/**
 * Toggles a single resource in lists of the main active lists context, with an optimistic state
 * while the request is pending.
 */
export function useToggleListResource(resource: ListApiResource) {
  const { add, remove } = useListResourceActions();
  const { existsInLists } = useActiveListsResource(CONTEXT_LIST_MAIN, resource.id);
  const { checkListAddExceeded } = useCheckUserLimits();

  /** Target state by list id for requests that are still pending. */
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const isInList = useCallback(
    (listId: string) => pending[listId] ?? existsInLists.some(({ list }) => list.id === listId),
    [existsInLists, pending],
  );

  const isPending = useCallback((listId: string) => listId in pending, [pending]);

  /** The exceeded limit if the resource can't be added to the list, `null` otherwise. */
  const getExceededLimit = useCallback(
    (list: UserListWithResources) => (isInList(list.list.id) ? null : checkListAddExceeded(list, 1)),
    [checkListAddExceeded, isInList],
  );

  const toggle = useCallback(
    async (list: UserListWithResources) => {
      const listId = list.list.id;
      if (isPending(listId) || getExceededLimit(list)) return;

      const shouldAdd = !isInList(listId);
      setPending((current) => ({ ...current, [listId]: shouldAdd }));

      try {
        await (shouldAdd ? add(list.list, [resource]) : remove(list.list, [resource]));
      } finally {
        setPending(({ [listId]: _, ...rest }) => rest);
      }
    },
    [add, getExceededLimit, isInList, isPending, remove, resource],
  );

  return { getExceededLimit, isInList, isPending, toggle };
}
