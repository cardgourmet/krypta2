import { Link } from '@tanstack/react-router';
import { Hyperlink } from '@/parcels/generic/Hyperlink/Hyperlink';
import { tcgSearchParamsDefaults } from '@/parcels/tcg/types';
import type { ArtistLinkProps } from './types';

/** Links to a card search for all cards by the artist. */
export const ArtistLink = ({ artist, tcg }: ArtistLinkProps) => {
  return (
    <Hyperlink asChild size="md">
      <Link params={{ tcg }} search={{ ...tcgSearchParamsDefaults, query: `artist="${artist}"` }} to="/$tcg/cards">
        {artist}
      </Link>
    </Hyperlink>
  );
};
