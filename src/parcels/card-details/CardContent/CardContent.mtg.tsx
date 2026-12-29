import { IconDiamond, IconHash, IconLanguage, IconPencil, IconSparkles } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import { usePrintDetailsContext } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetailsContext';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { Accordion } from '@/parcels/generic/Accordion/Accordion';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { KeyValueList } from '@/parcels/generic/KeyValueList/KeyValueList';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { MtgDataCard, MtgDataPrintFace } from '@/parcels/tcg/mtg/api';
import { MtgColorIndicator } from '@/parcels/tcg/mtg/details/MtgColorIndicator/MtgColorIndicator';
import { MtgSymbolSVG } from '@/parcels/tcg/mtg/details/MtgSymbolSVG/MtgSymbolSVG';
import { renderRichMtgText } from '@/parcels/tcg/mtg/renderRichMtgText';
import type { TcgDataSet } from '@/parcels/tcg/types';
import { transform } from '@/utils/transform';
import { ArtistLink } from '../ArtistLink/ArtistLink';
import { CardText } from '../CardText/CardText';
import { LanguageList } from '../LanguageList/LanguageList';
import { LegalityGrid } from '../LegalityGrid/LegalityGrid';
import { PriceStats } from '../PriceStats/PriceStats';
import { SetLink } from '../SetLink/SetLink';
import styles from './CardContent.module.css';

const manaDisplayRegex = /\{[^{}]}/g;

const FaceContent = ({
  face,
}: Extend<
  Structure,
  {
    face: MtgDataPrintFace;
  }
>) => {
  const { t } = useTranslation('mtg');
  const { lang } = usePrintDetailsContext();
  const translation =
    face.translations[lang ?? 'en'] ?? face.translations.en ?? face.translations[Object.keys(face.translations)[0]];

  const hasColorIndicator = face.colorIndicator.length > 0;
  const manaDisplayParts = useMemo(() => face.manaDisplay?.match(manaDisplayRegex) ?? [], [face.manaDisplay]);

  return (
    <CardText>
      <CardText.Name
        additionalName={translation.flavorName ? translation.name : undefined}
        endSlot={
          <div className={styles.headlineSymbols}>
            {manaDisplayParts.map((part, i) => (
              <MtgSymbolSVG key={i} size={18} symbol={part as `{$string}`} />
            ))}
          </div>
        }
      >
        {translation.flavorName ?? translation.name}
      </CardText.Name>

      <CardText.Typeline>
        {hasColorIndicator && <MtgColorIndicator colors={face.colorIndicator} />}
        {translation.typeLine}
      </CardText.Typeline>

      {translation.oracleText?.split('\n').map((line, i) => (
        <Typeset key={i}>{renderRichMtgText(line)}</Typeset>
      ))}

      {translation.flavorText && <CardText.FlavorText>{translation.flavorText}</CardText.FlavorText>}

      {(face.defense || face.loyalty || face.power || face.toughness) && (
        <CardText.Stats>
          {face.power?.display && (
            <CardText.Stat label={t('stats.power')} value={face.power.display.replace('*', '★')} />
          )}
          {face.toughness?.display && (
            <CardText.Stat label={t('stats.toughness')} value={face.toughness.display.replace('*', '★')} />
          )}
          {face.loyalty?.display && (
            <CardText.Stat label={t('stats.loyalty')} value={face.loyalty.display.replace('*', '★')} />
          )}
          {face.defense?.display && (
            <CardText.Stat label={t('stats.defense')} value={face.defense.display.replace('*', '★')} />
          )}
        </CardText.Stats>
      )}
    </CardText>
  );
};

export const MtgCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: MtgDataCard; cardSet: TcgDataSet }>) => {
  const { t } = useTranslation(['details', 'common', 'mtg']);
  const { lang } = usePrintDetailsContext();
  const [locale] = useUserLanguage();

  const mechanicTags = card.print.faces[0]?.mechanicTags ?? [];

  return (
    <div {...props}>
      <div className={styles.faces}>
        <div className={clsx(styles.facesGrid, card.print.faces.length === 1 && styles.isSingleFace)}>
          {card.print.faces.map((face) => (
            <FaceContent face={face} key={face.id} />
          ))}
        </div>
      </div>

      <div className={styles.accordions}>
        <Accordion defaultValue title={t('sections.details')}>
          <SetLink cardSet={cardSet} releaseDate={transform(card.print.releaseDate, (it) => new Date(it))} tcg="mtg" />

          <KeyValueList style={{ marginTop: '1rem' }}>
            <KeyValueList.Item
              iconSlot={<IconHash />}
              keySlot={t('common:properties.collectorNumber')}
              valueSlot={card.print.collectorNumber}
            />

            <KeyValueList.Item
              iconSlot={<IconDiamond />}
              keySlot={t('common:properties.rarity')}
              valueSlot={t(`mtg:rarities.${card.print.rarity}`, {
                defaultValue: capitalizeFirstLetter(card.print.rarity),
              })}
            />

            <KeyValueList.Item
              iconSlot={<IconSparkles />}
              keySlot={t('common:properties.finishes')}
              valueSlot={card.print.finishes
                .map((finish) => t(`mtg:finishes.${finish}`, { defaultValue: finish }))
                .join(', ')}
            />

            {card.print.artist && (
              <KeyValueList.Item
                iconSlot={<IconPencil />}
                keySlot={t('common:properties.artist')}
                valueSlot={<ArtistLink artist={card.print.artist} tcg="mtg" />}
              />
            )}

            <KeyValueList.Item
              iconSlot={<IconLanguage />}
              keySlot={t('common:properties.languages')}
              valueSlot={
                <LanguageList
                  allPrints={card.allPrints}
                  cardName={card.name}
                  currentLanguage={lang || 'en'}
                  print={card.print}
                  tcg="mtg"
                />
              }
            />
          </KeyValueList>

          <PriceStats className={styles.priceStats} locale={locale} prices={card.print.prices} tcg="mtg" />
        </Accordion>

        <Accordion title={t('sections.legalities')}>
          <LegalityGrid legalities={card.print.legalities} />
        </Accordion>

        <Accordion count={card.rulings.length} disabled={card.rulings.length === 0} title={t('sections.rulings')}>
          <div
            style={{
              display: 'grid',
              fontFamily: 'Allo',
              fontOpticalSizing: 'auto',
              gap: '1rem',
              gridTemplateColumns: 'repeat(auto-fill, minmax(max(30%, 12rem), 1fr))',
            }}
          >
            {card.rulings.map((ruling, i) => (
              <article key={i}>
                <Typeset block size="sm" weight={500} variant="secondary">
                  {new Date(ruling.date).toLocaleDateString(locale, { dateStyle: 'short' })}
                </Typeset>

                <Typeset block style={{ marginTop: '0.125rem' }}>
                  {ruling.text}
                </Typeset>
              </article>
            ))}
          </div>
        </Accordion>

        {mechanicTags.length > 0 && (
          <Accordion title={t('sections.mechanics')}>
            {mechanicTags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
};
