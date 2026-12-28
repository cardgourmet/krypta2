import type { Extend, Structure } from '@/parcels/composition/extend';
import type { components } from '@/schema/api';

export type PriceStatsProps = Extend<
  Structure,
  {
    /** the user's locale, used to format the prices */
    locale: string;
    prices: components['schemas']['DataPrintPrice'][];
  }
>;
