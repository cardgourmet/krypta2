import type { Extend } from '@/parcels/composition/extend';

export type ButtonGroupProps = Extend<
  'div',
  {
    /** Describes the group for assistive technology, e.g. "Card actions". */
    'aria-label'?: string;
    className?: string;
  }
>;
