import { notFound, redirect } from '@tanstack/react-router';
import { slugify } from '@/parcels/slugify.ts';
import { fetchTcgPrint } from '@/parcels/tcg/fetchTcgPrint.tsx';
import { fetchTcgSet } from '@/parcels/tcg/fetchTcgSet.tsx';
import type { MtgDataCard, MtgDataSet } from '@/parcels/tcg/mtg/api.ts';
import type { TcgDataSet } from '@/parcels/tcg/types.ts';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation.ts';

export type TcgDetailParams = {
  setCode: string;
  collectorNumber: string;
  any?: string | undefined;
};

/**
 * @param knownSet - The set from the parent route (resolved by the set code in the URL), avoids fetching it again.
 */
export const loadTcgPrintAndSet = async (
  tcg: Tcg,
  params: TcgDetailParams,
  userId?: string,
  knownSet?: Promise<TcgDataSet | null | undefined>,
) => {
  const res = await fetchTcgPrint(tcg, params.setCode, params.collectorNumber, userId);
  if (!res?.data) {
    throw notFound();
  }
  const { card: cardWithPrints, listResources } = res.data;
  if (!cardWithPrints) {
    throw notFound();
  }
  const slug = slugify(cardWithPrints.name);
  if (params.any !== slug) {
    throw redirect({
      to: `/$tcg/sets/$setCode/$collectorNumber/{-$any}`,
      params: {
        tcg: tcg,
        setCode: params.setCode.toLowerCase(),
        collectorNumber: params.collectorNumber.toLowerCase(),
        any: slug,
      },
      replace: true,
    });
  }

  const setId = cardWithPrints.print.setId;
  const parentSet = await knownSet;
  const printSet = parentSet?.id === setId ? parentSet : (await fetchTcgSet(tcg, setId)).data;
  if (!printSet) {
    throw notFound();
  }

  return {
    print: cardWithPrints as MtgDataCard,
    set: printSet as MtgDataSet,
    listResources,
  };
};
