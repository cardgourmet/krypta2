import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { FeaturedIcon } from '@/parcels/generic/FeaturedIcon/FeaturedIcon';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import { TcgSetIcon } from '@/parcels/tcg/TcgSetIcon';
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
  const [locale] = useUserLanguage();
  const setCode = cardSet.code ?? '?';

  return (
    <Link
      className={clsx(styles.base, className)}
      params={{ tcg: tcg, setCode: setCode.toLowerCase() }}
      search={{ ...tcgSetParamsDefaults }}
      to="/$tcg/sets/$setCode"
      {...props}
    >
      <FeaturedIcon size="lg" style={{ flexShrink: 0, marginRight: '0.75rem' }} variant="secondary">
        <TcgSetIcon setCode={setCode} tcg={tcg} />
      </FeaturedIcon>

      <div>
        <div style={{ alignItems: 'center', display: 'flex' }}>
          <Typeset size="md" style={{ marginRight: '0.5rem' }} weight={600}>
            {cardSet.translations.en.name}
          </Typeset>

          <Badge shape="pill" size="sm">
            {setCode}
          </Badge>
        </div>

        <Typeset block size="sm" variant="secondary">
          {[
            ...maybe(releaseDate?.toLocaleDateString(locale, { dateStyle: 'long' }), !!releaseDate),
            `${cardSet.printsAvailable} Prints`,
          ].join(' · ')}
        </Typeset>
      </div>

      <div className={styles.linkText}>
        <span>View set</span>
        <IconArrowRight aria-hidden />
      </div>
    </Link>
  );
};
