import type { ReactNode } from 'react';
import type { Extend, StructureWithChildren } from '@/parcels/composition/extend';

export type AccordionProps = Extend<StructureWithChildren, { defaultValue?: boolean; title: ReactNode }>;
