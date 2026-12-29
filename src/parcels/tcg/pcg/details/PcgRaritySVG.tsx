import type { ComponentPropsWithoutRef, ComponentType } from 'react';
import { PcgRarityAceSpecRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityAceSpecRare';
import { PcgRarityAmazingRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityAmazingRare';
import { PcgRarityCommon } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityCommon';
import { PcgRarityDoubleRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityDoubleRare';
import { PcgRarityHyperRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityHyperRare';
import { PcgRarityIllustrationRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityIllustrationRare';
import { PcgRarityPromo } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityPromo';
import { PcgRarityRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityRare';
import { PcgRarityRareHolo } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityRareHolo';
import { PcgRarityRareSecret } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityRareSecret';
import { PcgRarityRareUltra } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityRareUltra';
import { PcgRarityShinyRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityShinyRare';
import { PcgRarityShinyUltraRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityShinyUltraRare';
import { PcgRaritySpecialIllustrationRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRaritySpecialIllustrationRare';
import { PcgRarityUltraRare } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityUltraRare';
import { PcgRarityUncommon } from '@/parcels/tcg/pcg/icons/rarity/PcgRarityUncommon';
import type { components as c } from '@/schema/api';

export type PcgRarity = c['schemas']['PcgRarity'];

const rarityIcons: Partial<Record<PcgRarity, ComponentType<ComponentPropsWithoutRef<'svg'>>>> = {
  ace_spec_rare: PcgRarityAceSpecRare,
  amazing_rare: PcgRarityAmazingRare,
  common: PcgRarityCommon,
  double_rare: PcgRarityDoubleRare,
  hyper_rare: PcgRarityHyperRare,
  illustration_rare: PcgRarityIllustrationRare,
  promo: PcgRarityPromo,
  rare: PcgRarityRare,
  rare_holo: PcgRarityRareHolo,
  rare_secret: PcgRarityRareSecret,
  rare_ultra: PcgRarityRareUltra,
  shiny_rare: PcgRarityShinyRare,
  shiny_ultra_rare: PcgRarityShinyUltraRare,
  special_illustration_rare: PcgRaritySpecialIllustrationRare,
  ultra_rare: PcgRarityUltraRare,
  uncommon: PcgRarityUncommon,
};

export function PcgRaritySVG({ rarity, className }: { rarity: PcgRarity; className?: string }) {
  const Icon = rarityIcons[rarity];

  if (!Icon) {
    return null;
  }

  return <Icon aria-hidden className={className} />;
}
