import type { ReactNode } from 'react';
import type { Extend, Structure, StructureWithChildren } from '@/parcels/composition/extend';

export type KeyValueListProps = Extend<StructureWithChildren>;

export type KeyValueListItemProps = Extend<
  Structure,
  {
    iconSlot?: ReactNode;
    keySlot: ReactNode;
    valueSlot: ReactNode;
  }
>;
