import type { Extend, Structure } from '@/parcels/composition/extend';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import type { components } from '@/schema/api';

export type PriceStatsProps = Extend<
  Structure,
  {
    /** the user's locale, used to format the prices */
    locale: string;
    prices: components['schemas']['DataPrintPrice'][];
    /** namespace of the finish names */
    tcg: Tcg;
  }
>;
