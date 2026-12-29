import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CursorImageHover } from '@/parcels/generic/CursorImageHover/CursorImageHover';
import { getImagesByTcgPrintRef } from '@/parcels/generic/CursorImageHover/getImagesByTcgCard';
import { Hyperlink } from '@/parcels/generic/Hyperlink/Hyperlink';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { backupImageUrl } from '@/parcels/overview/cards/CardGrid/CardGridEntry/createProps';
import { slugify } from '@/parcels/slugify';
import { dlcSearchParamsDefaults } from '@/parcels/tcg/dlc/types';
import { mtgSearchParamsDefaults } from '@/parcels/tcg/mtg/types';
import { pcgSearchParamsDefaults } from '@/parcels/tcg/pcg/types';
import type { TcgDataPrintReference } from '@/parcels/tcg/types';
import styles from './ReprintGallery.module.css';
import type { ReprintGalleryProps } from './types';

const maxVisibleReprints = 8;

const searchParamsDefaults = {
  dlc: dlcSearchParamsDefaults,
  mtg: mtgSearchParamsDefaults,
  pcg: pcgSearchParamsDefaults,
};

export const ReprintGallery = ({ card, className, tcg, ...props }: ReprintGalleryProps) => {
  const { t } = useTranslation('details');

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
      <div className={styles.header}>
        <Typeset className={styles.title} size="md" weight={500}>
          {t('sections.reprints')}
        </Typeset>

        <Hyperlink asChild size="sm" trailingIcon={<IconArrowRight />}>
          <Link
            params={{ tcg: tcg }}
            search={{
              ...searchParamsDefaults[tcg],
              query: `cardid:"${card.id}" include:extras`,
              uniqueBy: 'prints',
            }}
            to="/$tcg/cards"
          >
            {t('image.showAll', { count: card.allPrints.length })}
          </Link>
        </Hyperlink>
      </div>

      <div className={styles.grid}>
        {reprints.slice(0, maxVisibleReprints).map((print) => (
          <CursorImageHover images={getImagesByTcgPrintRef(print, card.name)} key={print.id}>
            <Link
              className={styles.item}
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

              <span aria-hidden className={styles.label}>
                {`${print.setCode?.toUpperCase() ?? '?'}#${print.collectorNumber}`}
              </span>
            </Link>
          </CursorImageHover>
        ))}
      </div>
    </section>
  );
};
