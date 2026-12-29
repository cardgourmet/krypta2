import { Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { getRouteApi } from '@tanstack/react-router';
import { Suspense, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { CardActionsMenu } from '@/parcels/card-details/CardActionsMenu/CardActionsMenu';
import { DlcCardContent } from '@/parcels/card-details/CardContent/CardContent.dlc';
import { MtgCardContent } from '@/parcels/card-details/CardContent/CardContent.mtg';
import { PcgCardContent } from '@/parcels/card-details/CardContent/CardContent.pcg';
import type { CardDetailsSearch } from '@/parcels/card-details/CardDetailsSearch.ts';
import { DetailsAdminButton } from '@/parcels/card-details/DetailsAdminButton/DetailsAdminButton.tsx';
import { FavoriteButton } from '@/parcels/card-details/FavoriteButton/FavoriteButton';
import { ForwardedToDetailsBanner } from '@/parcels/card-details/ForwardedToDetailsBanner/ForwardedToDetailsBanner.tsx';
import { KnownIssuesBanner } from '@/parcels/card-details/KnownIssuesBanner/KnownIssuesBanner';
import { PrintShowcase } from '@/parcels/card-details/PrintShowcase/PrintShowcase';
import { RelatedSection } from '@/parcels/card-details/RelatedSection/RelatedSection';
import { ReprintGallery } from '@/parcels/card-details/ReprintGallery/ReprintGallery';
import { TcgPrintDetailsContext } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetailsContext.tsx';
import { ButtonGroup } from '@/parcels/generic/ButtonGroup/ButtonGroup';
import { WorkMenuButton } from '@/parcels/homepage/Sidebar/WorkMenu/WorkMenuButton.tsx';
import { PageContent } from '@/parcels/layout/PageContent/PageContent';
import { PageHeader } from '@/parcels/layout/PageHeader/PageHeader';
import { useActiveLists } from '@/parcels/lists/ActiveListsState.tsx';
import type { ListApiResource } from '@/parcels/lists/api.ts';
import { useOverviewWorkMenuStore, useOverviewWorkStore } from '@/parcels/selection/useOverviewWorkStore.ts';
import type { DlcDataCard } from '@/parcels/tcg/dlc/api.ts';
import { getNameByTcg } from '@/parcels/tcg/getNameByTcg.ts';
import { getTranslatedName, shouldBeRotated, shouldBeTransformed } from '@/parcels/tcg/helpers.ts';
import type { MtgDataCard } from '@/parcels/tcg/mtg/api.ts';
import type { PcgDataCard, PcgDataSet } from '@/parcels/tcg/pcg/api.ts';
import { type Tcg, useTcgByLocation } from '@/parcels/tcg/useTcgByLocation.ts';
import styles from './TcgPrintDetails.module.css';

export function TcgPrintDetails() {
  const { t } = useTranslation('details');
  const tcg = useTcgByLocation() as Tcg;
  const { user } = useAuth();

  const routeApi = getRouteApi(`/$tcg/sets/$setCode/$collectorNumber/{-$any}`);
  const { print: card, set, listResources, openReportCount } = routeApi.useLoaderData();
  const { lang: printLanguage } = routeApi.useSearch() as CardDetailsSearch;

  const setPrintDetailsId = useOverviewWorkMenuStore((state) => state.setPrintDetailsId);
  useEffect(() => {
    setPrintDetailsId(card.print.id);

    return () => {
      setPrintDetailsId(undefined);
    };
  }, [card.print.id, setPrintDetailsId]);

  useActiveLists(undefined, listResources ?? []);
  const listResource = useMemo<ListApiResource>(
    () => ({ game: tcg, id: card.print.id, isRaw: false, resolved: card, resourceType: 'card' }),
    [card, tcg],
  );

  const pageTitle = getTranslatedName(tcg, card, printLanguage);

  const mobileScreen = useMediaQuery('(max-width: 800px)');

  const workMeta = useOverviewWorkStore((state) => state.data?.meta);
  const isAdmin = user?.admin === true;

  return (
    <TcgPrintDetailsContext value={{ lang: printLanguage }}>
      <PageContent
        headerSlot={
          <PageHeader
            actionsSlot={
              // <div className={styles.headerActions}>
              //   <ShareMenu />
              //   {user?.state === 'verified' && <ReportMenu />}
              //   {user?.state === 'verified' && <ListButtons />}
              // </div>
              <ButtonGroup aria-label={t('actions.label')}>
                <FavoriteButton resource={listResource} />
                <CardActionsMenu card={card} listResource={listResource} openReportCount={openReportCount} tcg={tcg} />
              </ButtonGroup>
            }
            pageTitle={pageTitle}
          />
        }
      >
        <title>{`${card.name} (${set.translations?.en?.name} #${card.print.collectorNumber}) – ${getNameByTcg(tcg)} – Cardgourmet`}</title>

        {!mobileScreen && isAdmin && (
          <Stack
            style={{
              bottom: '1.5rem',
              right: '1.5rem',
              position: 'absolute',
              opacity: 0.55,
              zIndex: 'var(--modal-layer)',
            }}
          >
            <DetailsAdminButton tcg={tcg} printId={card.print.id} />
          </Stack>
        )}
        {(workMeta?.rawElements?.length ?? 0) > 0 && mobileScreen && (
          <Stack
            style={{
              bottom: '1.5rem',
              left: '1.5rem',
              position: 'fixed',
              opacity: 0.55,
              zIndex: 'var(--modal-layer)',
            }}
          >
            <WorkMenuButton />
          </Stack>
        )}

        <ForwardedToDetailsBanner className={styles.forwardedBanner} />

        <div className={styles.layout}>
          <div className={styles.showcase}>
            <PrintShowcase
              lang={printLanguage}
              print={card.print}
              rotatable={shouldBeRotated(tcg, card)}
              tcg={tcg}
              transformable={shouldBeTransformed(tcg, card)}
            />
          </div>

          <div className={styles.content}>
            <Suspense fallback={null}>
              <KnownIssuesBanner className={styles.knownIssues} openReportCount={openReportCount} />
            </Suspense>

            {tcg === 'dlc' && <DlcCardContent card={card as unknown as DlcDataCard} cardSet={set} />}
            {tcg === 'mtg' && <MtgCardContent card={card as MtgDataCard} cardSet={set} />}
            {tcg === 'pcg' && (
              <PcgCardContent card={card as unknown as PcgDataCard} cardSet={set as unknown as PcgDataSet} />
            )}
          </div>

          <ReprintGallery card={card} className={styles.reprints} tcg={tcg} />
        </div>

        <RelatedSection card={card} className={styles.related} tcg={tcg} />
      </PageContent>
    </TcgPrintDetailsContext>
  );
}
