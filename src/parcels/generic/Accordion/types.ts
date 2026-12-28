import type { ReactNode } from 'react';
import type { Extend, StructureWithChildren } from '@/parcels/composition/extend';

export type AccordionProps = Extend<
  StructureWithChildren,
  {
    /** Shown after the title in a muted color, e.g. the number of entries inside. */
    count?: number;
    defaultValue?: boolean;
    /** Keeps the accordion collapsed and prevents opening it, e.g. when there is no content. */
    disabled?: boolean;
    title: ReactNode;
  }
>;
