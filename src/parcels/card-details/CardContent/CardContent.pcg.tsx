import {
  IconDiamond,
  IconGavel,
  IconHash,
  IconLanguage,
  IconPencil,
  IconShieldCheck,
  IconSparkles,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { Fragment, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import { usePrintDetailsContext } from '@/parcels/card-details/TcgPrintDetails/TcgPrintDetailsContext';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { Accordion } from '@/parcels/generic/Accordion/Accordion';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { Hyperlink } from '@/parcels/generic/Hyperlink/Hyperlink';
import { KeyValueList } from '@/parcels/generic/KeyValueList/KeyValueList';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { PcgDataCard, PcgDataSet } from '@/parcels/tcg/pcg/api';
import { PcgRaritySVG } from '@/parcels/tcg/pcg/details/PcgRaritySVG';
import { PcgSymbolSVG } from '@/parcels/tcg/pcg/details/PcgSymbolSVG';
import { renderRichPcgText } from '@/parcels/tcg/pcg/renderRichText';
import { pcgSubtypesMapping } from '@/parcels/tcg/pcg/translations/subtypes';
import { pcgSupertypesMapping } from '@/parcels/tcg/pcg/translations/supertypes';
import { tcgSearchParamsDefaults } from '@/parcels/tcg/types';
import type { components } from '@/schema/api';
import { transform } from '@/utils/transform';
import { ArtistLink } from '../ArtistLink/ArtistLink';
import { CardText } from '../CardText/CardText';
import { LanguageList } from '../LanguageList/LanguageList';
import { PriceStats } from '../PriceStats/PriceStats';
import { SetLink } from '../SetLink/SetLink';
import styles from './CardContent.module.css';

type PcgAbility = components['schemas']['PcgCardAbility'];
type PcgAttack = components['schemas']['PcgCardAttack'];
type PcgEnergy = PcgDataCard['types'][number];

const EnergySymbols = ({ size, symbols }: { size: number; symbols: PcgEnergy[] }) => (
  <span className={styles.energySymbols}>
    {symbols.map((symbol, i) => (
      <PcgSymbolSVG key={`${symbol}-${i}`} size={size} symbol={symbol} />
    ))}
  </span>
);

const Ability = ({ ability }: { ability: PcgAbility }) => {
  const { t } = useTranslation('pcg');

  return (
    <div className={styles.namedAbility}>
      <div className={styles.abilityHeader}>
        <Badge color="red">
          {t(`abilityTypes.${ability.type}`, { defaultValue: capitalizeFirstLetter(ability.type) })}
        </Badge>
        {ability.name && <span className={styles.abilityName}>{ability.name}</span>}
      </div>

      {ability.text && <Typeset block>{renderRichPcgText(ability.text, true)}</Typeset>}
    </div>
  );
};

const Attack = ({ attack }: { attack: PcgAttack }) => {
  const hasCost = attack.cost.length > 0 && attack.cost[0] !== 'free';

  return (
    <div className={styles.namedAbility}>
      <div className={styles.attackHeader}>
        {hasCost && <EnergySymbols size={18} symbols={attack.cost} />}
        <span className={styles.attackName}>{attack.name}</span>
        {attack.damage && <span className={styles.attackDamage}>{attack.damage.replace('x', '×')}</span>}
      </div>

      {attack.text && <Typeset block>{renderRichPcgText(attack.text, true)}</Typeset>}
    </div>
  );
};

export const PcgCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: PcgDataCard; cardSet: PcgDataSet }>) => {
  const { i18n, t } = useTranslation(['details', 'common', 'pcg']);
  const { lang } = usePrintDetailsContext();
  const [locale] = useUserLanguage();
  const translation =
    card.print.translations[lang ?? 'en']
    ?? card.print.translations.en
    ?? card.print.translations[Object.keys(card.print.translations)[0]];

  // the print itself has neither languages nor prices, its entry in all prints has both
  const printReference = card.allPrints.find((print) => print.id === card.print.id);
  const languagePrint = useMemo(
    () => ({
      collectorNumber: card.print.collectorNumber,
      id: card.print.id,
      setCode: card.print.setCode,
      supportedLanguages: printReference?.supportedLanguages ?? Object.keys(card.print.translations),
    }),
    [card.print, printReference],
  );

  // the api may return the same sub and rule types multiple times
  const subTypes = [...new Set(card.subTypes)];
  const ruleTypes = [...new Set(card.ruleTypes)];

  const typeline = [
    pcgSupertypesMapping[card.superType] ?? capitalizeFirstLetter(card.superType),
    ...subTypes.map((subType) => pcgSubtypesMapping[subType] ?? subType),
  ].join(' ');

  const mechanicTags = card.print.mechanicTags ?? [];
  const hasStats = card.weaknessTypes.length > 0 || card.resistanceTypes.length > 0 || (card.retreatCost ?? 0) > 0;

  return (
    <div {...props}>
      <div className={styles.faces}>
        <div className={clsx(styles.facesGrid, styles.isSingleFace)}>
          <CardText>
            <CardText.Name
              endSlot={
                (card.hp || card.types.length > 0) && (
                  <div className={styles.headlineSymbols}>
                    {card.hp && (
                      <span>
                        <span className={styles.hpLabel}>{t('pcg:stats.hp')}</span>
                        {card.hp}
                      </span>
                    )}
                    <EnergySymbols size={22} symbols={card.types} />
                  </div>
                )
              }
            >
              {renderRichPcgText(translation.name, true)}
            </CardText.Name>

            <CardText.Typeline>
              {typeline}
              {card.evolutionStage
                && ` – ${t(`pcg:stages.${card.evolutionStage}`, { defaultValue: capitalizeFirstLetter(card.evolutionStage) })}`}
              {card.evolvesFrom && (
                <>
                  {`, ${t('pcg:evolvesFrom')} `}
                  <Hyperlink asChild size="md">
                    <Link
                      params={{ tcg: 'pcg' }}
                      search={{ ...tcgSearchParamsDefaults, query: `name:"${card.evolvesFrom}"` }}
                      to="/$tcg/cards"
                    >
                      {card.evolvesFrom}
                    </Link>
                  </Hyperlink>
                </>
              )}
            </CardText.Typeline>

            {translation.abilities.map((ability, i) => (
              <Ability ability={ability} key={i} />
            ))}

            {translation.attacks.map((attack, i) => (
              <Attack attack={attack} key={i} />
            ))}

            {translation.texts.map((text, i) => (
              <Typeset block key={i}>
                {renderRichPcgText(text, true)}
              </Typeset>
            ))}

            {translation.flavorText && <CardText.FlavorText>{translation.flavorText}</CardText.FlavorText>}

            {hasStats && (
              <CardText.Stats>
                {card.weaknessTypes.length > 0 && (
                  <CardText.Stat
                    label={t('pcg:stats.weakness')}
                    value={
                      <span className={styles.statSymbols}>
                        <EnergySymbols size={24} symbols={card.weaknessTypes} />
                        {card.weaknessModifier?.replace('x', '×')}
                      </span>
                    }
                  />
                )}
                {card.resistanceTypes.length > 0 && (
                  <CardText.Stat
                    label={t('pcg:stats.resistance')}
                    value={
                      <span className={styles.statSymbols}>
                        <EnergySymbols size={24} symbols={card.resistanceTypes} />
                        {card.resistanceModifier}
                      </span>
                    }
                  />
                )}
                {(card.retreatCost ?? 0) > 0 && (
                  <CardText.Stat
                    label={t('pcg:stats.retreat')}
                    value={
                      <EnergySymbols size={24} symbols={Array<PcgEnergy>(card.retreatCost ?? 0).fill('colorless')} />
                    }
                  />
                )}
              </CardText.Stats>
            )}
          </CardText>
        </div>
      </div>

      <div className={styles.accordions}>
        <Accordion defaultValue title={t('sections.details')}>
          <SetLink
            cardSet={cardSet}
            releaseDate={
              transform(printReference?.releaseDate ?? cardSet.releaseStartDate, (it) => new Date(it)) ?? undefined
            }
            tcg="pcg"
          />

          <KeyValueList style={{ marginTop: '1rem' }}>
            <KeyValueList.Item
              iconSlot={<IconHash />}
              keySlot={t('common:properties.collectorNumber')}
              valueSlot={card.print.collectorNumber}
            />

            <KeyValueList.Item
              iconSlot={<IconDiamond />}
              keySlot={t('common:properties.rarity')}
              valueSlot={
                <span className={styles.rarity}>
                  <PcgRaritySVG className={styles.rarityIcon} rarity={card.print.rarity} />
                  {t(`pcg:rarities.${card.print.rarity}`, {
                    defaultValue: capitalizeFirstLetter(card.print.rarity),
                  })}
                </span>
              }
            />

            {card.print.tags.length > 0 && (
              <KeyValueList.Item
                iconSlot={<IconSparkles />}
                keySlot={t('common:properties.finishes')}
                valueSlot={card.print.tags.map((tag) => t(`pcg:printTags.${tag}`, { defaultValue: tag })).join(', ')}
              />
            )}

            {card.print.regulationMark && (
              <KeyValueList.Item
                iconSlot={<IconShieldCheck />}
                keySlot={t('pcg:properties.regulationMark')}
                valueSlot={card.print.regulationMark}
              />
            )}

            {card.print.illustrators.length > 0 && (
              <KeyValueList.Item
                iconSlot={<IconPencil />}
                keySlot={t('common:properties.illustrator', { count: card.print.illustrators.length })}
                valueSlot={card.print.illustrators.map((illustrator, i) => (
                  <Fragment key={illustrator}>
                    {i > 0 && ', '}
                    <ArtistLink artist={illustrator} tcg="pcg" />
                  </Fragment>
                ))}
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
                  print={languagePrint}
                  tcg="pcg"
                />
              }
            />

            {ruleTypes.length > 0 && (
              <KeyValueList.Item
                iconSlot={<IconGavel />}
                keySlot={t('pcg:properties.rules')}
                valueSlot={
                  <div className={styles.ruleList}>
                    {ruleTypes.map((ruleType) => (
                      <div key={ruleType}>
                        {/* plain text instead of a badge, so it isn't mistaken for the interactive language badges */}
                        <Typeset block weight={500}>
                          {t(`pcg:ruleTypes.${ruleType}`, { defaultValue: capitalizeFirstLetter(ruleType) })}
                        </Typeset>
                        {i18n.exists(`pcg:ruleTexts.${ruleType}`) && (
                          <Typeset block className={styles.ruleText} size="sm" variant="secondary">
                            {t(`pcg:ruleTexts.${ruleType}`)}
                          </Typeset>
                        )}
                      </div>
                    ))}
                  </div>
                }
              />
            )}
          </KeyValueList>

          <PriceStats className={styles.priceStats} locale={locale} prices={printReference?.prices ?? []} tcg="pcg" />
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
