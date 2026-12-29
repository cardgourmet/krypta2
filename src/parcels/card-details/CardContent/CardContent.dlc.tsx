import { IconDiamond, IconHash, IconLanguage, IconPencil } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import { usePrintDetailsContext } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetailsContext';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { Accordion } from '@/parcels/generic/Accordion/Accordion';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { KeyValueList } from '@/parcels/generic/KeyValueList/KeyValueList';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { DlcDataCard, DlcDataPrint } from '@/parcels/tcg/dlc/api';
import { DlcInkSymbolSVG } from '@/parcels/tcg/dlc/details/DlcInkSymbolSVG';
import { DlcOtherSymbolSVG } from '@/parcels/tcg/dlc/details/DlcOtherSymbolSVG';
import { renderRichDlcText } from '@/parcels/tcg/dlc/renderRichText';
import type { TcgDataSet } from '@/parcels/tcg/types';
import { transform } from '@/utils/transform';
import { ArtistLink } from '../ArtistLink/ArtistLink';
import { CardText } from '../CardText/CardText';
import { LanguageList } from '../LanguageList/LanguageList';
import { PriceStats } from '../PriceStats/PriceStats';
import { SetLink } from '../SetLink/SetLink';
import styles from './CardContent.module.css';

type DlcAbility = DlcDataPrint['translations'][string]['abilities'][number];

const Ability = ({ ability }: { ability: DlcAbility }) => {
  const description = ability.descriptionWithReminders ?? '';

  // keyword abilities start with the keyword and its modifier, e.g. "Shift 5"
  if (ability.keyword) {
    const keyword = [ability.keyword, ability.keywordModifier].filter(Boolean).join(' ');

    return <Typeset block>{renderRichDlcText(`${keyword} ${description}`, ability.keyword)}</Typeset>;
  }

  return (
    <div className={styles.namedAbility}>
      {ability.name && <Badge>{ability.name}</Badge>}
      <Typeset block>{renderRichDlcText(description)}</Typeset>
    </div>
  );
};

export const DlcCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: DlcDataCard; cardSet: TcgDataSet }>) => {
  const { t } = useTranslation(['details', 'common', 'dlc']);
  const { lang } = usePrintDetailsContext();
  const [locale] = useUserLanguage();
  const translation =
    card.print.translations[lang ?? 'en']
    ?? card.print.translations.en
    ?? card.print.translations[Object.keys(card.print.translations)[0]];

  const classifications = card.classifications
    .filter((classifaction) => classifaction.toLowerCase() !== card.type.toLowerCase())
    .map(capitalizeFirstLetter);

  const mechanicTags = card.print.mechanicTags ?? [];

  return (
    <div {...props}>
      <div className={styles.faces}>
        <div className={clsx(styles.facesGrid, styles.isSingleFace)}>
          <CardText>
            <CardText.Name
              additionalName={translation.title}
              endSlot={
                <div className={styles.headlineSymbols}>
                  <span>{card.cost}</span>
                  {card.isInkwell ? (
                    <DlcOtherSymbolSVG color="#d5b885" size={26} symbol="ink" />
                  ) : (
                    <DlcOtherSymbolSVG size={20} symbol="cost" />
                  )}
                </div>
              }
            >
              {translation.name}
            </CardText.Name>

            <CardText.Typeline>
              {card.inkTypes.length > 0 && (
                <div
                  className={styles.headlineSymbols}
                  style={{ display: 'inline-flex', marginRight: '0.75ch', verticalAlign: 'center' }}
                >
                  {card.inkTypes.map((inkType) => (
                    <DlcInkSymbolSVG key={inkType} size={22} symbol={inkType} />
                  ))}
                </div>
              )}

              {capitalizeFirstLetter(card.type)}
              {classifications.length > 0 && ` – ${classifications.join(' • ')}`}
            </CardText.Typeline>

            {translation.abilities.map((ability, i) => (
              <Ability ability={ability} key={i} />
            ))}

            {translation.flavorText && <CardText.FlavorText>{translation.flavorText}</CardText.FlavorText>}

            <CardText.Stats>
              {card.movementCost !== undefined && (
                <CardText.Stat label={t('dlc:stats.movementCost')} value={card.movementCost} />
              )}
              {card.strength !== undefined && <CardText.Stat label={t('dlc:stats.strength')} value={card.strength} />}
              {card.willpower !== undefined && (
                <CardText.Stat label={t('dlc:stats.willpower')} value={card.willpower} />
              )}
              {(card.loreValue ?? 0) > 0 && (
                <CardText.Stat
                  label={t('dlc:stats.lore')}
                  value={Array(card.loreValue)
                    .fill(undefined)
                    .map((n) => <DlcOtherSymbolSVG key={n} size={26} symbol="lore" />)}
                />
              )}
            </CardText.Stats>
          </CardText>
        </div>
      </div>

      <div className={styles.accordions}>
        <Accordion defaultValue title={t('sections.details')}>
          <SetLink cardSet={cardSet} releaseDate={transform(card.print.releaseDate, (it) => new Date(it))} tcg="dlc" />

          <KeyValueList style={{ marginTop: '1rem' }}>
            <KeyValueList.Item
              iconSlot={<IconHash />}
              keySlot={t('common:properties.collectorNumber')}
              valueSlot={card.print.collectorNumber}
            />

            <KeyValueList.Item
              iconSlot={<IconDiamond />}
              keySlot={t('common:properties.rarity')}
              valueSlot={t(`dlc:rarities.${card.print.rarity}`, {
                defaultValue: capitalizeFirstLetter(card.print.rarity),
              })}
            />

            {card.print.artist && (
              <KeyValueList.Item
                iconSlot={<IconPencil />}
                keySlot={t('common:properties.artist')}
                valueSlot={<ArtistLink artist={card.print.artist} tcg="dlc" />}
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
                  tcg="dlc"
                />
              }
            />
          </KeyValueList>

          <PriceStats className={styles.priceStats} locale={locale} prices={card.print.prices} tcg="dlc" />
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
