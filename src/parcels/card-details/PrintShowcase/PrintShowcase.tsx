import { IconRefresh, IconRotate2, IconRotateClockwise2 } from '@tabler/icons-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlippableCard } from '@/parcels/details/FlippableCard/FlippableCard';
import { Button } from '@/parcels/generic/Button/Button';
import { backupImageUrl } from '@/parcels/overview/cards/CardGrid/CardGridEntry/createProps.ts';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { TcgDataPrint } from '@/parcels/tcg/types';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import { createTypesafePrintHelper } from '../helpers';
import styles from './PrintShowcase.module.css';

export const PrintShowcase = ({
  lang,
  print,
  rotatable,
  tcg,
  transformable,
}: {
  lang?: string;
  print: TcgDataPrint;
  rotatable: number;
  tcg: Tcg;
  transformable: boolean;
}) => {
  const usingTypesafePrint = createTypesafePrintHelper(print, tcg);

  const [locale] = useUserLanguage();
  const { t } = useTranslation('details');

  const [, setFlipped] = useState(false);
  const [isRotated, setRotated] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  const availableLanguages =
    usingTypesafePrint({
      dlc: (it) => Object.keys(it.translations),
      mtg: (it) => Object.keys(it.faces[0].translations),
      pcg: (it) => Object.keys(it.translations),
    }) ?? [];

  const printLanguage = availableLanguages.includes(lang ?? 'en')
    ? (lang ?? 'en')
    : availableLanguages.includes('en')
      ? 'en'
      : availableLanguages[0];

  const frontfaceUrl =
    usingTypesafePrint({
      dlc: (it) => it.translations[printLanguage].imageUrls?.full,
      mtg: (it) => it.faces[0].translations[printLanguage].imageUrls?.full,
      pcg: (it) => it.translations[printLanguage].imageUrls?.full,
    }) ?? '';
  const backfaceUrl =
    usingTypesafePrint({ mtg: (it) => transformable && it.faces[1].translations[printLanguage].imageUrls?.full })
    || undefined;

  const rotateIcon =
    (rotatable < 0 && !isRotated) || (rotatable >= 0 && isRotated) ? <IconRotate2 /> : <IconRotateClockwise2 />;

  const artists =
    usingTypesafePrint({
      dlc: (it) => [it.artist],
      mtg: (it) => [it.artist],
      pcg: (it) => it.illustrators,
    }) ?? [];

  return (
    <figure className={styles.base}>
      <FlippableCard
        backUrl={backfaceUrl}
        backupUrl={backupImageUrl}
        cardRef={cardRef}
        flipRef={flipRef}
        frontUrl={frontfaceUrl}
      />

      {artists.length > 0 && (
        <legend>
          {new Intl.ListFormat(locale, { type: 'conjunction' }).format(artists.filter(Boolean) as string[])}
        </legend>
      )}

      {(rotatable !== 0 || transformable) && (
        <div>
          {transformable && (
            <Button
              leadingIcon={<IconRefresh />}
              onClick={() =>
                setFlipped((flipped) => {
                  flipRef.current?.setAttribute('flipped', String(!flipped));
                  return !flipped;
                })
              }
            >
              {t('transform')}
            </Button>
          )}

          {rotatable !== 0 && (
            <Button
              leadingIcon={rotateIcon}
              onClick={() =>
                setRotated((rotated) => {
                  cardRef.current?.setAttribute('data-rotated', String(!rotated));
                  cardRef.current?.style.setProperty('--rotation-degrees', `${rotatable}deg`);

                  return !rotated;
                })
              }
            >
              {t('rotate')}
            </Button>
          )}
        </div>
      )}
    </figure>
  );
};
