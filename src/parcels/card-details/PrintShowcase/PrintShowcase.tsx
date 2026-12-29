import { IconRefresh, IconRotate2, IconRotateClockwise2 } from '@tabler/icons-react';
import { type CSSProperties, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlippableCard } from '@/parcels/card-details/FlippableCard/FlippableCard';
import { Button } from '@/parcels/generic/Button/Button';
import { backupImageUrl } from '@/parcels/overview/cards/CardGrid/CardGridEntry/createProps.ts';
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

  const { t } = useTranslation('details');

  const [, setFlipped] = useState(false);
  const [isRotated, setRotated] = useState(false);
  const [imageWidth, setImageWidth] = useState<number>();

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

  return (
    <figure
      className={styles.base}
      style={imageWidth ? ({ '--print-showcase-image-width': `${imageWidth}px` } as CSSProperties) : undefined}
    >
      <FlippableCard
        backUrl={backfaceUrl}
        backupUrl={backupImageUrl}
        cardRef={cardRef}
        flipRef={flipRef}
        frontUrl={frontfaceUrl}
        onFrontLoad={(event) => setImageWidth(event.currentTarget.naturalWidth || undefined)}
      />

      {(rotatable !== 0 || transformable) && (
        <div className={styles.actions}>
          {transformable && (
            <Button
              className={styles.fullWidth}
              leadingIcon={<IconRefresh />}
              onClick={() =>
                setFlipped((flipped) => {
                  flipRef.current?.setAttribute('flipped', String(!flipped));
                  return !flipped;
                })
              }
              size="sm"
              variant="secondary"
            >
              {t('transform')}
            </Button>
          )}

          {rotatable !== 0 && (
            <Button
              className={styles.fullWidth}
              leadingIcon={rotateIcon}
              onClick={() =>
                setRotated((rotated) => {
                  cardRef.current?.setAttribute('data-rotated', String(!rotated));
                  cardRef.current?.style.setProperty('--rotation-degrees', `${rotatable}deg`);

                  return !rotated;
                })
              }
              size="sm"
              variant="secondary"
            >
              {t('rotate')}
            </Button>
          )}
        </div>
      )}
    </figure>
  );
};
