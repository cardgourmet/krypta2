import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { FeaturedIcon } from '@/parcels/generic/FeaturedIcon/FeaturedIcon';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import { hasTcgSetIcon, TcgSetIcon } from '@/parcels/tcg/TcgSetIcon';
import type { TcgDataSet } from '@/parcels/tcg/types';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import { tcgSetParamsDefaults } from '@/routes/$tcg/sets/$setCode';
import { maybe } from '@/utils/maybe';
import styles from './SetLink.module.css';

export const SetLink = ({
  cardSet,
  className,
  releaseDate,
  tcg,
  ...props
}: Extend<
  Structure,
  {
    cardSet: TcgDataSet;
    releaseDate?: Date;
    tcg: Tcg;
  }
>) => {
  const { t } = useTranslation('details', { keyPrefix: 'setLink' });
  const [locale] = useUserLanguage();
  const setCode = cardSet.code ?? '?';
  // lorcana has no set symbols, the set logo is shown instead
  const logo = tcg === 'dlc' ? cardSet.translations.en?.imageUrls?.logo : undefined;

  return (
    <Link
      className={clsx(styles.base, className)}
      params={{ tcg: tcg, setCode: setCode.toLowerCase() }}
      search={{ ...tcgSetParamsDefaults }}
      to="/$tcg/sets/$setCode"
      {...props}
    >
      <div className={styles.content}>
        {hasTcgSetIcon(tcg, setCode) && (
          <FeaturedIcon className={styles.featuredIcon} size="lg" variant="secondary">
            <TcgSetIcon setCode={setCode} tcg={tcg} />
          </FeaturedIcon>
        )}

        {logo && <img alt="" className={styles.logo} src={logo} />}

        <div className={styles.details}>
          <Typeset block className={styles.heading} size="md" weight={600}>
            <span className={styles.setName}>{cardSet.translations.en.name}</span>

            <Badge className={styles.setCode} shape="pill" size="sm">
              {setCode}
            </Badge>
          </Typeset>

          <Typeset block className={styles.meta} size="sm" variant="secondary">
            {[
              ...maybe(releaseDate?.toLocaleDateString(locale, { dateStyle: 'long' }), !!releaseDate),
              t('prints', { count: cardSet.printsAvailable }),
            ].join(' · ')}
          </Typeset>
        </div>

        <div className={styles.linkText}>
          <span>{t('viewSet')}</span>
          <IconArrowRight aria-hidden />
        </div>
      </div>
    </Link>
  );
};
