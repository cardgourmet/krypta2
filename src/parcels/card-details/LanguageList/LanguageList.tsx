import { IconCheck } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CardDetailsSearch } from '@/parcels/card-details/CardDetailsSearch';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { slugify } from '@/parcels/slugify';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import { sortLanguages } from '../helpers';
import styles from './LanguageList.module.css';
import type { LanguageListPrint, LanguageListProps } from './types';

const LanguageLink = ({
  cardName,
  isCurrent = false,
  language,
  print,
  tcg,
}: {
  cardName: string;
  isCurrent?: boolean;
  language: string;
  print: Pick<LanguageListPrint, 'collectorNumber' | 'setCode'>;
  tcg: Tcg;
}) => {
  const { t } = useTranslation(['common', 'details']);
  const name = t(`languages.${language}`, { defaultValue: language });
  const label = language.toUpperCase();

  // the current language is only highlighted and written out, linking to the page itself makes no sense
  if (isCurrent) {
    return (
      <Badge className={styles.current} leadingIcon={<IconCheck />}>
        {name}
      </Badge>
    );
  }

  return (
    <Badge asChild interactive>
      <Link
        aria-label={name}
        title={name}
        params={{
          any: slugify(cardName),
          collectorNumber: print.collectorNumber.toLowerCase(),
          setCode: print.setCode?.toLowerCase() ?? '???',
          tcg: tcg,
        }}
        search={(prev) => ({ ...prev, lang: language === 'en' ? undefined : language }) as CardDetailsSearch}
        to="/$tcg/sets/$setCode/$collectorNumber/{-$any}"
      >
        {label}
      </Link>
    </Badge>
  );
};

export const LanguageList = ({
  allPrints,
  cardName,
  className,
  currentLanguage,
  print,
  tcg,
  ...props
}: LanguageListProps) => {
  const { t } = useTranslation(['common', 'details']);
  const printLanguages = useMemo(() => sortLanguages(print.supportedLanguages), [print.supportedLanguages]);

  const reprintOnlyLanguages = useMemo(() => {
    const languages = new Map<string, LanguageListPrint>();

    for (const other of allPrints) {
      if (other.id === print.id) continue;

      for (const language of other.supportedLanguages) {
        if (!print.supportedLanguages.includes(language) && !languages.has(language)) {
          languages.set(language, other);
        }
      }
    }

    return sortLanguages([...languages.keys()]).map((language) => ({ language, print: languages.get(language)! }));
  }, [allPrints, print.id, print.supportedLanguages]);

  // nothing to switch to, so the language is shown like any other value
  if (printLanguages.length === 1 && reprintOnlyLanguages.length === 0) {
    return (
      <span className={className} {...props}>
        {t(`languages.${printLanguages[0]}`, { defaultValue: printLanguages[0] })}
      </span>
    );
  }

  return (
    <div className={clsx(styles.base, className)} {...props}>
      {printLanguages.map((language) => (
        <LanguageLink
          cardName={cardName}
          isCurrent={language === currentLanguage}
          key={language}
          language={language}
          print={print}
          tcg={tcg}
        />
      ))}

      {reprintOnlyLanguages.length > 0 && (
        <>
          <Typeset className={styles.separator} size="sm" variant="secondary" weight={500}>
            {t('details:languageList.reprintedIn')}
          </Typeset>

          {reprintOnlyLanguages.map(({ language, print: reprint }) => (
            <LanguageLink cardName={cardName} key={language} language={language} print={reprint} tcg={tcg} />
          ))}
        </>
      )}
    </div>
  );
};
