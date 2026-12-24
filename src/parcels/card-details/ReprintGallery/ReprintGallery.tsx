import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { backupImageUrl } from '@/parcels/overview/cards/CardGrid/CardGridEntry/createProps';
import { slugify } from '@/parcels/slugify';
import type { TcgDataPrintReference } from '@/parcels/tcg/types';
import styles from './ReprintGallery.module.css';
import type { ReprintGalleryProps } from './types';

export const ReprintGallery = ({ card, className, tcg, ...props }: ReprintGalleryProps) => {
  const reprints = useMemo(
    () =>
      (card.allPrints as TcgDataPrintReference[])
        .filter((print) => print.id !== card.print.id)
        .sort((a, b) => new Date(b.releaseDate ?? '').getTime() - new Date(a.releaseDate ?? '').getTime()),
    [card.allPrints, card.print.id],
  );

  if (reprints.length === 0) return null;

  return (
    <section className={clsx(styles.base, className)} {...props}>
      <Typeset size="lg" weight={500}>
        Reprints
      </Typeset>

      <div className={styles.grid}>
        {reprints.map((print) => (
          <Link
            key={print.id}
            params={{
              any: slugify(card.name),
              collectorNumber: print.collectorNumber.toLowerCase(),
              setCode: print.setCode?.toLowerCase() ?? '???',
              tcg: tcg,
            }}
            to="/$tcg/sets/$setCode/$collectorNumber/{-$any}"
          >
            <img
              alt={`${card.name} (${print.setCode?.toUpperCase() ?? '?'} #${print.collectorNumber})`}
              className={styles.image}
              loading="lazy"
              onError={(event) => {
                if (event.currentTarget.src !== backupImageUrl) event.currentTarget.src = backupImageUrl;
              }}
              src={print.imageUrls?.thumbnail ?? print.imageUrls?.full ?? backupImageUrl}
            />
          </Link>
        ))}
      </div>
    </section>
  );
};
