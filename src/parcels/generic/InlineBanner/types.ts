import type { ReactNode } from 'react';
import type { Extend } from '@/parcels/composition/extend';
import type { FeaturedIconProps } from '@/parcels/generic/FeaturedIcon/types';
import type { Accent } from '@/styles/accents';

export type InlineBannerProps = Extend<
  'div',
  {
    accent?: Accent;
    /** Rendered at the end of the banner, e.g. a button or link. */
    actionsSlot?: ReactNode;
    icon?: ReactNode;
    /**
     * `plain` renders the icon in the accent color without a featured icon container.
     * Defaults to `primary` for the `solid` variant and `secondary` otherwise.
     */
    iconStyle?: 'plain' | NonNullable<FeaturedIconProps['variant']>;
    /** Emphasized text in front of the supporting text (`children`). */
    title?: ReactNode;
    /** `solid` uses a darker shade of the accent color as background. */
    variant?: 'neutral' | 'solid';
  }
>;
