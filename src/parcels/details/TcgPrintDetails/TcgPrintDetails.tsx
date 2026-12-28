import { Flex, Group, Space, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { Suspense, useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { CardActionsMenu } from '@/parcels/card-details/CardActionsMenu/CardActionsMenu';
import { DlcCardContent } from '@/parcels/card-details/CardContent/CardContent.dlc';
import { MtgCardContent } from '@/parcels/card-details/CardContent/CardContent.mtg';
import { PcgCardContent } from '@/parcels/card-details/CardContent/CardContent.pcg';
import { FavoriteButton } from '@/parcels/card-details/FavoriteButton/FavoriteButton';
import { KnownIssuesBanner } from '@/parcels/card-details/KnownIssuesBanner/KnownIssuesBanner';
import { PrintShowcase } from '@/parcels/card-details/PrintShowcase/PrintShowcase';
import { RelatedSection } from '@/parcels/card-details/RelatedSection/RelatedSection';
import { ReprintGallery } from '@/parcels/card-details/ReprintGallery/ReprintGallery';
import type { CardDetailsSearch } from '@/parcels/details/CardDetailsSearch.ts';
import { DetailsAdminButton } from '@/parcels/details/DetailsAdminButton/DetailsAdminButton.tsx';
import { ForwardedToDetailsBanner } from '@/parcels/details/TcgPrintDetails/ForwardedToDetailsBanner/ForwardedToDetailsBanner.tsx';
import { TcgPrintContent } from '@/parcels/details/TcgPrintDetails/TcgPrintContent/TcgPrintContent.tsx';
import { TcgPrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext.tsx';
import { TcgPrintMeta } from '@/parcels/details/TcgPrintDetails/TcgPrintMeta/TcgPrintMeta.tsx';
import { TcgPrintImageRenderer } from '@/parcels/details/TcgPrintImageRenderer.tsx';
import { ButtonGroup } from '@/parcels/generic/ButtonGroup/ButtonGroup';
import { WorkMenuButton } from '@/parcels/homepage/Sidebar/WorkMenu/WorkMenuButton.tsx';
import { PageContent } from '@/parcels/layout/PageContent/PageContent';
import { PageHeader } from '@/parcels/layout/PageHeader/PageHeader';
import { useActiveLists } from '@/parcels/lists/ActiveListsState.tsx';
import type { ListApiResource } from '@/parcels/lists/api.ts';
import { useOverviewWorkMenuStore, useOverviewWorkStore } from '@/parcels/selection/useOverviewWorkStore.ts';
import { slugify } from '@/parcels/slugify.ts';
import type { DlcDataCard, DlcDataPrint } from '@/parcels/tcg/dlc/api.ts';
import { getNameByTcg } from '@/parcels/tcg/getNameByTcg.ts';
import { getTranslatedName, shouldBeRotated, shouldBeTransformed } from '@/parcels/tcg/helpers.ts';
import type { MtgDataCard, MtgDataPrint } from '@/parcels/tcg/mtg/api.ts';
import type { PcgDataCard, PcgDataPrint, PcgDataSet } from '@/parcels/tcg/pcg/api.ts';
import type { TcgDataPrint } from '@/parcels/tcg/types.ts';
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

  const navigate = useNavigate();
  const setLanguage = useCallback(
    (lang: string, _: string) => {
      const thisPrint = card.print as TcgDataPrint;
      let specificPrint = thisPrint as TcgDataPrint;

      if (tcg === 'mtg') {
        const p = thisPrint as MtgDataPrint;

        if (!p.supportedLanguages.includes(lang)) {
          specificPrint = (card.allPrints.find((print) => print.supportedLanguages.includes(lang))
            ?? thisPrint) as TcgDataPrint;
        }
      } else if (tcg === 'pcg') {
        const p = thisPrint as PcgDataPrint;

        if (Object.keys(p.translations).includes(lang)) {
          specificPrint = (card.allPrints.find((print) => print.supportedLanguages.includes(lang))
            ?? thisPrint) as TcgDataPrint;
        }
      } else if (tcg === 'dlc') {
        const p = thisPrint as DlcDataPrint;

        if (Object.keys(p.translations).includes(lang)) {
          specificPrint = (card.allPrints.find((print) => print.supportedLanguages.includes(lang))
            ?? thisPrint) as TcgDataPrint;
        }
      }

      const specificParams = {
        setCode: specificPrint.setCode?.toLowerCase(),
        collectorNumber: specificPrint.collectorNumber.toLowerCase(),
        any: slugify(card.name),
      };

      let newLanguage: string | undefined = lang;
      if (lang === 'en') newLanguage = undefined;

      // noinspection JSIgnoredPromiseFromCall
      navigate({
        to: `/${tcg}/sets/$setCode/$collectorNumber/{-$any}`,
        params: specificParams,
        search: (prev) => {
          return { ...prev, lang: newLanguage } as CardDetailsSearch;
        },
      });
    },
    [navigate, card, tcg],
  );

  const pageTitle = getTranslatedName(tcg, card, printLanguage);

  // TODO: remove once all TCGs are migrated to the new card content
  const usesLegacyLayout = tcg === 'pcg';

  const smallScreen = useMediaQuery('(max-width: 950px)');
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

        <ForwardedToDetailsBanner />

        {usesLegacyLayout && (
          <>
            <Group justify={smallScreen ? 'center' : 'start'}>
              <Flex
                align={'start'}
                wrap={'nowrap'}
                direction={smallScreen ? 'column' : 'row'}
                gap={smallScreen ? '1rem' : '0.1rem'}
                w={'100%'}
                maw={smallScreen ? '26rem' : ''}
              >
                <TcgPrintImageRenderer
                  tcg={tcg}
                  card={card}
                  w={smallScreen ? '100%' : ''}
                  align={smallScreen ? 'center' : 'start'}
                  lang={printLanguage}
                />

                <TcgPrintContent tcg={tcg} card={card} />

                <TcgPrintMeta tcg={tcg} card={card} set={set} lang={printLanguage} setLang={setLanguage} />
              </Flex>
            </Group>

            <Space h={'1.5rem'} />
          </>
        )}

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

        <RelatedSection card={card} tcg={tcg} />
      </PageContent>
    </TcgPrintDetailsContext>
  );
}
