import type { ReactNode } from 'react';
import type { Extend } from '@/parcels/composition/extend';

export type TextareaProps = Extend<
  'textarea',
  {
    containerClassName?: string;
    error?: string;
    hint?: ReactNode;
    label?: ReactNode;
  }
>;
