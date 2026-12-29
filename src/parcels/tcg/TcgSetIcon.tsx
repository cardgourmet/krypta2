import { MtgSetIcon } from '@/parcels/tcg/mtg/details/MtgSetIcon.tsx';
import { findPcgSetIcon, PcgSetIcon } from '@/parcels/tcg/pcg/details/PcgSetIcon.tsx';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation.ts';

/** Whether `TcgSetIcon` renders an icon for the set, e.g. lorcana has no set symbols and not every pokémon set has one. */
export function hasTcgSetIcon(tcg: Tcg, setCode: string) {
  switch (tcg) {
    case 'dlc':
      return false;
    case 'mtg':
      return true;
    case 'pcg':
      return !!findPcgSetIcon(setCode);
  }
}

export function TcgSetIcon({ tcg, setCode }: { tcg: Tcg; setCode: string }) {
  return (
    <>
      {tcg === 'mtg' && <MtgSetIcon setCode={setCode} />}
      {tcg === 'pcg' && <PcgSetIcon setCode={setCode} />}
    </>
  );
}
