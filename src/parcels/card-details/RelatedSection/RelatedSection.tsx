import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { usePrintDetailsContext } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetailsContext';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { backupImageUrl } from '@/parcels/overview/cards/CardGrid/CardGridEntry/createProps';
import { slugify } from '@/parcels/slugify';
import type { MtgDataCard } from '@/parcels/tcg/mtg/api';
import { tcgSearchParamsDefaults } from '@/parcels/tcg/types';
import styles from './RelatedSection.module.css';
import type { RelatedSectionProps } from './types';

export const RelatedSection = ({ card, className, tcg, ...props }: RelatedSectionProps) => {
  const { t } = useTranslation('details');
  const { lang } = usePrintDetailsContext();

  const relatedCards = tcg === 'mtg' ? (card as MtgDataCard).relatedCards : [];
  const relatedQueries = card.relatedQueries;

  if (relatedCards.length === 0 && relatedQueries.length === 0) return null;

  return (
    <section className={clsx(styles.base, className)} {...props}>
      <Typeset size="lg" weight={500}>
        {t('sections.related')}
      </Typeset>

      {relatedCards.length > 0 && (
        <div className={styles.grid}>
          {relatedCards.map((relatedCard) => {
            const translations = relatedCard.translations[lang ?? 'en'] ?? relatedCard.translations.en ?? [];
            const name = translations.map((translation) => translation.name).join(' // ');
            const imageUrls = translations[0]?.imageUrls;

            return (
              <Link
                className={styles.card}
                key={relatedCard.printId}
                params={{
                  any: slugify(name),
                  collectorNumber: relatedCard.collectorNumber.toLowerCase(),
                  setCode: relatedCard.setCode.toLowerCase(),
                  tcg: tcg,
                }}
                preload={false}
                to="/$tcg/sets/$setCode/$collectorNumber/{-$any}"
              >
                <img
                  alt=""
                  className={styles.image}
                  loading="lazy"
                  onError={(event) => {
                    if (event.currentTarget.src !== backupImageUrl) event.currentTarget.src = backupImageUrl;
                  }}
                  src={imageUrls?.thumbnail ?? imageUrls?.full ?? backupImageUrl}
                />

                <span className={styles.caption}>
                  <Typeset block size="sm" weight={500}>
                    {name}
                  </Typeset>
                  <Typeset block size="sm" variant="tertiary" weight={500}>
                    {`${relatedCard.setCode.toUpperCase()} #${relatedCard.collectorNumber}`}
                  </Typeset>
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {relatedQueries.length > 0 && (
        <div className={styles.list}>
          {relatedQueries.map((query) => (
            <Link
              key={query.id ?? query.query}
              params={{ tcg: tcg }}
              search={{ ...tcgSearchParamsDefaults, query: query.query }}
              to="/$tcg/cards"
            >
              <Typeset>
                {query.name}: <code>{query.query}</code>
              </Typeset>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
