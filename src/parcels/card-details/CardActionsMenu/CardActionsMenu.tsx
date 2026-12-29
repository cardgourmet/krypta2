import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { IconCopy, IconDots, IconFlag, IconLink, IconList, IconShare } from '@tabler/icons-react';
import { Suspense, use, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext';
import { Button } from '@/parcels/generic/Button/Button';
import { Menu } from '@/parcels/generic/Menu/Menu';
import type { ListApiResource } from '@/parcels/lists/api';
import { useUserLists } from '@/parcels/lists/ListsContextProvider';
import { useToggleListResource } from '@/parcels/lists/useListResourceActions';
import { ModalContext } from '@/parcels/modals/Modal.context';
import { sendNotification } from '@/parcels/notification/sendNotification';
import { slugify } from '@/parcels/slugify';
import type { TcgDataCard } from '@/parcels/tcg/types';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import styles from './CardActionsMenu.module.css';

type CardActionsMenuProps = {
  card: TcgDataCard;
  listResource: ListApiResource;
  openReportCount: Promise<number>;
  tcg: Tcg;
};

const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

export const CardActionsMenu = ({ card, listResource, openReportCount, tcg }: CardActionsMenuProps) => {
  const { t } = useTranslation(['details', 'lists', 'nav']);
  const { user } = useAuth();
  const { lists } = useUserLists();
  const { getExceededLimit, isInList, isPending, toggle } = useToggleListResource(listResource);
  const { requestModal } = use(ModalContext);
  /*
   * The report modal is only requested once the menu is fully closed. Both Radix layers disable pointer
   * events on the body and restore the value they found, so opening the dialog while the menu is still
   * mounted makes it restore `none` and leaves the whole page unclickable after closing it.
   */
  const isReportRequested = useRef(false);

  const isVerified = user?.state === 'verified';
  const setCode = card.print.setCode?.toLowerCase() ?? '';
  const collectorNumber = card.print.collectorNumber.toLowerCase();
  const link = `${window.location.origin}/${tcg}/sets/${setCode}/${collectorNumber}/${slugify(card.name)}`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      sendNotification('success', <span>{t('share.success.copied')}</span>);
    } catch (error) {
      console.error(error);
    }
  };

  const share = async () => {
    try {
      await navigator.share({ title: card.name, url: link });
    } catch (error) {
      // the user closed the share sheet
      if (error instanceof DOMException && error.name === 'AbortError') return;
      sendNotification('error', <span>{t('share.failure.shareNotAvailable')}</span>);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-label={t('actions.more')} leadingIcon={<IconDots />} size="sm" variant="secondary" />
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent
          align="end"
          asChild
          onCloseAutoFocus={(event) => {
            if (!isReportRequested.current) return;
            isReportRequested.current = false;

            // keeps the focus in the report modal instead of moving it back to the trigger
            event.preventDefault();
            requestModal('reportPrint', { innerProps: { printId: card.print.id, tcg } });
          }}
          sideOffset={4}
        >
          <Menu>
            <Menu.DropdownSub disabled={!isVerified} icon={<IconList />} label={t('nav:user.lists')}>
              {lists.map((listWithResources) => {
                const { list } = listWithResources;

                return (
                  <Menu.DropdownCheckboxItem
                    checked={isInList(list.id)}
                    closeOnSelect={false}
                    disabled={isPending(list.id) || !!getExceededLimit(listWithResources)}
                    key={list.id}
                    onCheckedChange={() => toggle(listWithResources)}
                  >
                    {list.systemListType !== undefined ? t(`lists:overview.card.system.${list.name}`) : list.name}
                  </Menu.DropdownCheckboxItem>
                );
              })}
            </Menu.DropdownSub>

            <Menu.DropdownSeparator />

            <Menu.DropdownItem icon={<IconCopy />} onClick={() => copy(card.name)}>
              {t('share.options.copyName')}
            </Menu.DropdownItem>
            {tcg === 'mtg' && (
              <Menu.DropdownItem
                icon={<IconCopy />}
                onClick={() => copy(`1 ${card.name} (${setCode.toUpperCase()}) ${collectorNumber}`)}
              >
                {t('share.options.copyNameMTGA')}
              </Menu.DropdownItem>
            )}
            <Menu.DropdownItem icon={<IconLink />} onClick={() => copy(link)}>
              {t('share.options.copyLink')}
            </Menu.DropdownItem>
            {canShare && (
              <Menu.DropdownItem icon={<IconShare />} onClick={share}>
                {t('share.options.shareWith')}
              </Menu.DropdownItem>
            )}

            <Menu.DropdownSeparator />

            <Menu.DropdownItem
              disabled={!isVerified}
              icon={
                <Suspense fallback={<IconFlag />}>
                  <ReportIcon openReportCount={openReportCount} />
                </Suspense>
              }
              onClick={() => {
                isReportRequested.current = true;
              }}
            >
              {t('report.options.createReport')}
            </Menu.DropdownItem>
          </Menu>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
};

/** Flag icon with an indicator when there are already open reports for the print. */
const ReportIcon = ({ openReportCount }: { openReportCount: Promise<number> }) => {
  const count = use(openReportCount);

  return (
    <span className={styles.reportIcon}>
      <IconFlag />
      {count > 0 && <span className={styles.reportIndicator} />}
    </span>
  );
};
