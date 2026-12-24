import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { usePrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { slugify } from '@/parcels/slugify';
import type { MtgDataCard } from '@/parcels/tcg/mtg/api';
import { tcgSearchParamsDefaults } from '@/parcels/tcg/types';
import styles from './RelatedSection.module.css';
import type { RelatedSectionProps } from './types';

export const RelatedSection = ({ card, className, tcg, ...props }: RelatedSectionProps) => {
  const { lang } = usePrintDetailsContext();

  const relatedCards = tcg === 'mtg' ? (card as MtgDataCard).relatedCards : [];
  const relatedQueries = card.relatedQueries;

  if (relatedCards.length === 0 && relatedQueries.length === 0) return null;

  return (
    <section className={clsx(styles.base, className)} {...props}>
      <Typeset size="lg" weight={500}>
        Related
      </Typeset>

      {relatedCards.length > 0 && (
        <div className={styles.list}>
          {relatedCards.map((relatedCard) => {
            const translations = relatedCard.translations[lang ?? 'en'] ?? relatedCard.translations.en ?? [];
            const name = translations.map((translation) => translation.name).join(' // ');

            return (
              <Link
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
                <Typeset>
                  {name} ({relatedCard.setCode.toUpperCase()} #{relatedCard.collectorNumber})
                </Typeset>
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
