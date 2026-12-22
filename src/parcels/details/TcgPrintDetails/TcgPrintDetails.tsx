import { Divider, Flex, Group, Space, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '@/parcels/auth/AuthContext.ts';
import { DlcCardContent } from '@/parcels/card-details/CardContent/CardContent.dlc';
import { MtgCardContent } from '@/parcels/card-details/CardContent/CardContent.mtg';
import { PrintShowcase } from '@/parcels/card-details/PrintShowcase/PrintShowcase';
import type { CardDetailsSearch } from '@/parcels/details/CardDetailsSearch.ts';
import { DetailsAdminButton } from '@/parcels/details/DetailsAdminButton/DetailsAdminButton.tsx';
import { ForwardedToDetailsBanner } from '@/parcels/details/TcgPrintDetails/ForwardedToDetailsBanner/ForwardedToDetailsBanner.tsx';
import { type Legality, LegalityDisplay } from '@/parcels/details/TcgPrintDetails/LegalityDisplay/LegalityDisplay.tsx';
import { ListButtons } from '@/parcels/details/TcgPrintDetails/ListButtons.tsx';
import { ReportMenu } from '@/parcels/details/TcgPrintDetails/ReportMenu/ReportMenu.tsx';
import { RulingsDisplay } from '@/parcels/details/TcgPrintDetails/RulingsDisplay/RulingsDisplay.tsx';
import { ShareMenu } from '@/parcels/details/TcgPrintDetails/ShareMenu/ShareMenu.tsx';
import { TcgPrintContent } from '@/parcels/details/TcgPrintDetails/TcgPrintContent/TcgPrintContent.tsx';
import { TcgPrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext.tsx';
import { TcgPrintMeta } from '@/parcels/details/TcgPrintDetails/TcgPrintMeta/TcgPrintMeta.tsx';
import { TcgPrintImageRenderer } from '@/parcels/details/TcgPrintImageRenderer.tsx';
import { GourmetText } from '@/parcels/generic/mantine/GourmetText.tsx';
import { useBreadcrumbs } from '@/parcels/homepage/Breadcrumbs/useBreadcrumbs.tsx';
import { WorkMenuButton } from '@/parcels/homepage/Sidebar/WorkMenu/WorkMenuButton.tsx';
import { useActiveLists } from '@/parcels/lists/ActiveListsState.tsx';
import { useOverviewWorkMenuStore, useOverviewWorkStore } from '@/parcels/selection/useOverviewWorkStore.ts';
import { slugify } from '@/parcels/slugify.ts';
import type { DlcDataCard, DlcDataPrint } from '@/parcels/tcg/dlc/api.ts';
import { getNameByTcg } from '@/parcels/tcg/getNameByTcg.ts';
import { getTranslatedName, shouldBeRotated, shouldBeTransformed } from '@/parcels/tcg/helpers.ts';
import type { MtgDataCard, MtgDataPrint } from '@/parcels/tcg/mtg/api.ts';
import type { PcgDataPrint } from '@/parcels/tcg/pcg/api.ts';
import type { TcgDataPrint } from '@/parcels/tcg/types.ts';
import { type Tcg, useTcgByLocation } from '@/parcels/tcg/useTcgByLocation.ts';

export function TcgPrintDetails() {
  const tcg = useTcgByLocation() as Tcg;
  const { user } = useAuth();

  const routeApi = getRouteApi(`/$tcg/sets/$setCode/$collectorNumber/{-$any}`);
  const { print: card, set, listResources } = routeApi.useLoaderData();
  const { lang: printLanguage } = routeApi.useSearch() as CardDetailsSearch;

  const setPrintDetailsId = useOverviewWorkMenuStore((state) => state.setPrintDetailsId);
  useEffect(() => {
    setPrintDetailsId(card.print.id);

    return () => {
      setPrintDetailsId(undefined);
    };
  }, [card.print.id, setPrintDetailsId]);

  useActiveLists(undefined, listResources ?? []);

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

  const { component, title } = useBreadcrumbs({
    subpage: '',
    moreSubpages: [
      {
        label: 'Sets',
        href: `/${tcg}/sets`,
      },
      {
        label: set.translations.en.name,
        href: `/${tcg}/sets/${set.code.toLowerCase()}`,
      },
      {
        label: getTranslatedName(tcg, card, printLanguage),
      },
    ],
  });

  const legalities: Legality[] = useMemo(() => {
    if (tcg === 'mtg') {
      const c = card as MtgDataCard;

      return Object.entries(c.print.legalities).map(([format, status]) => {
        return { format: format, status: status } as Legality;
      });
    }
    return [];
  }, [card, tcg]);
  const rulings: { date: string; text: string }[] = useMemo(() => {
    if (tcg === 'mtg') {
      const c = card as MtgDataCard;

      return c.rulings;
    }
    return [];
  }, [card, tcg]);

  const smallScreen = useMediaQuery('(max-width: 950px)');
  const mobileScreen = useMediaQuery('(max-width: 800px)');

  const workMeta = useOverviewWorkStore((state) => state.data?.meta);
  const isAdmin = user?.admin === true;

  return (
    <TcgPrintDetailsContext value={{ lang: printLanguage }}>
      <div style={{ minHeight: '120vh' }}>
        <title>{`${card.name} (${set.translations?.en?.name} #${card.print.collectorNumber}) – ${getNameByTcg(tcg)} – Cardgourmet`}</title>
        {component}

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

        <Stack
          gap={'0'}
          style={{
            position: 'sticky',
            top: 'var(--navbar-height)',
            zIndex: 'var(--sticky-layer)',
            backgroundColor: 'var(--gourmet-neutral-0)',
          }}
          mb={'1rem'}
        >
          <Group justify={'space-between'} align={'end'} p={'0.5rem 0'} mih={'3.5rem'}>
            <GourmetText
              cgmc={'neutral-9'}
              cgmff={'title'}
              fz={'1.75rem'}
              fw={'500'}
              lh={'1.25'}
              style={{
                overflow: 'hidden',
                textOverflow: 'clip',
                textWrap: 'wrap',
                whiteSpace: 'normal',
                overflowWrap: 'anywhere',
                wordBreak: 'normal',
              }}
            >
              {title?.label}
            </GourmetText>

            <Group p={'0 1rem'} gap={'0.5rem'} wrap={'nowrap'}>
              <Group gap={'0.15rem'} wrap={'nowrap'}>
                <ShareMenu />
                {user?.state === 'verified' && <ReportMenu />}
              </Group>
              {user?.state === 'verified' && <ListButtons />}
            </Group>
          </Group>
          <Divider w={'100%'} color={'var(--gourmet-neutral-3)'} />
        </Stack>

        <ForwardedToDetailsBanner />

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

        <Flex
          wrap={'nowrap'}
          align={smallScreen ? 'center' : 'start'}
          direction={smallScreen ? 'column' : 'row'}
          gap={smallScreen ? '2rem' : '1rem'}
        >
          {legalities.length > 0 && <LegalityDisplay legalities={legalities} />}

          {rulings.length > 0 && <RulingsDisplay rulings={rulings} />}
        </Flex>

        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr' }}>
          <PrintShowcase
            lang={printLanguage}
            print={card.print}
            rotatable={shouldBeRotated(tcg, card)}
            tcg={tcg}
            transformable={shouldBeTransformed(tcg, card)}
          />

          <div>
            {tcg === 'dlc' && <DlcCardContent card={card as unknown as DlcDataCard} cardSet={set} />}
            {tcg === 'mtg' && <MtgCardContent card={card as MtgDataCard} cardSet={set} />}
          </div>
        </div>
      </div>
    </TcgPrintDetailsContext>
  );
}
