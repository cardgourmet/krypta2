import type { Extend, Structure } from '@/parcels/composition/extend';

export type LegalityGridProps = Extend<Structure, { legalities: Record<string, string> }>;
