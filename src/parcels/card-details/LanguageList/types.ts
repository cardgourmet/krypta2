import type { Extend, Structure } from '@/parcels/composition/extend';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';

export type LanguageListPrint = {
  collectorNumber: string;
  id: string;
  /** pokémon prints may have no set code */
  setCode?: string | null;
  supportedLanguages: string[];
};

export type LanguageListProps = Extend<
  Structure,
  {
    /** all prints of the card, used to link languages the current print isn't available in */
    allPrints: LanguageListPrint[];
    cardName: string;
    /** the language currently shown, highlighted instead of linked */
    currentLanguage: string;
    print: LanguageListPrint;
    tcg: Tcg;
  }
>;
