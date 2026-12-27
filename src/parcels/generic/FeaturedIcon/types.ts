import type { Extend, StructureWithChildren } from '@/parcels/composition/extend';
import type { Accent } from '@/styles/accents';

export type FeaturedIconProps = Extend<
  StructureWithChildren,
  {
    accent?: Accent;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    /** `tertiary` uses translucent colors and also works on colored surfaces. */
    variant?: 'primary' | 'secondary' | 'tertiary';
  }
>;
