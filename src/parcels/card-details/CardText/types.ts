import type { ReactNode } from 'react';
import type { Extend, Structure, StructureWithChildren } from '@/parcels/composition/extend';

export type CardTextProps = Extend<StructureWithChildren>;

export type CardTextFlavorTextProps = Extend<StructureWithChildren>;

export type CardTextNameProps = Extend<
  StructureWithChildren,
  {
    additionalName?: ReactNode;
    endSlot?: ReactNode;
  }
>;

export type CardTextStatProps = Extend<Structure, { label: string; value: ReactNode }>;

export type CardTextStatsProps = Extend<StructureWithChildren>;

export type CardTextTypelineProps = Extend<StructureWithChildren>;
