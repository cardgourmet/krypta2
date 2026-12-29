import type { DlcDataPrint } from '../tcg/dlc/api';
import type { MtgDataPrint } from '../tcg/mtg/api';
import type { PcgDataPrint } from '../tcg/pcg/api';
import type { TcgDataPrint } from '../tcg/types';
import type { Tcg } from '../tcg/useTcgByLocation';

const printTypeMapping = {
  dlc: undefined! as DlcDataPrint,
  mtg: undefined! as MtgDataPrint,
  pcg: undefined! as PcgDataPrint,
} as const satisfies Record<Tcg, TcgDataPrint>;

export function createTypesafePrintHelper(print: TcgDataPrint, tcg: Tcg) {
  return function usingTypesafePrint<R>(
    handlers: { [K in Tcg]?: (it: (typeof printTypeMapping)[K]) => R },
  ): R | undefined {
    switch (tcg) {
      case 'dlc':
        return handlers.dlc?.(print as DlcDataPrint);
      case 'mtg':
        return handlers.mtg?.(print as MtgDataPrint);
      case 'pcg':
        return handlers.pcg?.(print as PcgDataPrint);
      default: {
        const exhaustive: never = tcg;
        return exhaustive;
      }
    }
  };
}

export const languageSorting = [
  'en',
  'de',
  'fr',
  'it',
  'es',
  'pt',
  'nl',
  'pl',
  'el',
  'ar',
  'zhs',
  'zht',
  'he',
  'jp',
  'ja',
  'ko',
  'la',
  'ph',
  'ru',
  'sa',
  'qy',
  'cmn',
  'yue',
  'th',
  'id',
];

/** Sorts language codes by `languageSorting`, unknown languages are appended in their original order. */
export function sortLanguages(languages: string[]): string[] {
  const rank = (language: string) => {
    const index = languageSorting.indexOf(language);
    return index < 0 ? languageSorting.length : index;
  };

  return [...languages].sort((a, b) => rank(a) - rank(b));
}
