import type { Extend, Structure } from '@/parcels/composition/extend';
import type { TcgDataCard } from '@/parcels/tcg/types';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';

export type ReprintGalleryProps = Extend<Structure, { card: TcgDataCard; tcg: Tcg }>;
