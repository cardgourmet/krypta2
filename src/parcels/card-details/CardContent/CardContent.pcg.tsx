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
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { usePrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext';
import { Accordion } from '@/parcels/generic/Accordion/Accordion';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { Hyperlink } from '@/parcels/generic/Hyperlink/Hyperlink';
import { KeyValueList } from '@/parcels/generic/KeyValueList/KeyValueList';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { PcgDataCard, PcgDataSet } from '@/parcels/tcg/pcg/api';
import { PcgSymbolSVG } from '@/parcels/tcg/pcg/details/PcgSymbolSVG';
import { renderRichPcgText } from '@/parcels/tcg/pcg/renderRichText';
import { pcgRulesMapping } from '@/parcels/tcg/pcg/translations/rules';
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

// TODO: move to translations
const abilityTypeLabels: Record<PcgAbility['type'], string> = {
  ability: 'Ability',
  poke_body: 'Poké-Body',
  poke_power: 'Poké-Power',
  pokemon_power: 'Pokémon Power',
};

// TODO: move to translations
const ruleTypeLabels: Record<PcgDataCard['ruleTypes'][number], string> = {
  break_evolution: 'BREAK Evolution',
  mega_evolution: 'Mega Evolution',
  pokemon_ex: 'Pokémon-ex',
  pokemon_ex_sv: 'Pokémon ex',
  pokemon_gx: 'Pokémon-GX',
  pokemon_v: 'Pokémon V',
  pokemon_vmax: 'Pokémon VMAX',
  pokemon_vstar: 'Pokémon VSTAR',
  pokemon_vunion: 'Pokémon V-UNION',
  primal_reversion: 'Primal Reversion',
  prism_star: 'Prism Star',
  radiant_pokemon: 'Radiant Pokémon',
  tag_team: 'TAG TEAM',
};

// TODO: move to translations
const printTagLabels: Record<PcgDataCard['print']['tags'][number], string> = {
  full_art_pokemon: 'Full Art',
  prime: 'Prime',
  rainbow: 'Rainbow',
  shiny: 'Shiny',
  team_plasma: 'Team Plasma',
};

const formatStage = (stage: string) => capitalizeFirstLetter(stage).replace(/(\D)(\d)/, '$1 $2');

const EnergySymbols = ({ size, symbols }: { size: number; symbols: PcgEnergy[] }) => (
  <span className={styles.energySymbols}>
    {symbols.map((symbol, i) => (
      <PcgSymbolSVG key={`${symbol}-${i}`} size={size} symbol={symbol} />
    ))}
  </span>
);

const Ability = ({ ability }: { ability: PcgAbility }) => (
  <div className={styles.namedAbility}>
    <div className={styles.abilityHeader}>
      <Badge color="red">{abilityTypeLabels[ability.type] ?? capitalizeFirstLetter(ability.type)}</Badge>
      {ability.name && <span className={styles.abilityName}>{ability.name}</span>}
    </div>

    {ability.text && <Typeset block>{renderRichPcgText(ability.text, true)}</Typeset>}
  </div>
);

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
                        <span className={styles.hpLabel}>HP</span>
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
              {card.evolutionStage && ` – ${formatStage(card.evolutionStage)}`}
              {card.evolvesFrom && (
                <>
                  {', evolves from '}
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
                    label="Weakness"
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
                    label="Resistance"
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
                    label="Retreat"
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
        <Accordion defaultValue title="Details">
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
              keySlot="Collector Number"
              valueSlot={card.print.collectorNumber}
            />

            <KeyValueList.Item
              iconSlot={<IconDiamond />}
              keySlot="Rarity"
              valueSlot={capitalizeFirstLetter(card.print.rarity)}
            />

            {card.print.tags.length > 0 && (
              <KeyValueList.Item
                iconSlot={<IconSparkles />}
                keySlot="Finishes"
                valueSlot={card.print.tags.map((tag) => printTagLabels[tag] ?? tag).join(', ')}
              />
            )}

            {card.print.regulationMark && (
              <KeyValueList.Item
                iconSlot={<IconShieldCheck />}
                keySlot="Regulation Mark"
                valueSlot={card.print.regulationMark}
              />
            )}

            {card.print.illustrators.length > 0 && (
              <KeyValueList.Item
                iconSlot={<IconPencil />}
                keySlot={card.print.illustrators.length > 1 ? 'Illustrators' : 'Illustrator'}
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
              keySlot="Languages"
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
                keySlot="Rules"
                valueSlot={
                  <div className={styles.ruleList}>
                    {ruleTypes.map((ruleType) => (
                      <div key={ruleType}>
                        {/* plain text instead of a badge, so it isn't mistaken for the interactive language badges */}
                        <Typeset block weight={500}>
                          {ruleTypeLabels[ruleType] ?? capitalizeFirstLetter(ruleType)}
                        </Typeset>
                        {ruleType in pcgRulesMapping && (
                          <Typeset block className={styles.ruleText} size="sm" variant="secondary">
                            {pcgRulesMapping[ruleType as keyof typeof pcgRulesMapping]}
                          </Typeset>
                        )}
                      </div>
                    ))}
                  </div>
                }
              />
            )}
          </KeyValueList>

          <PriceStats className={styles.priceStats} locale={locale} prices={printReference?.prices ?? []} />
        </Accordion>

        {mechanicTags.length > 0 && (
          <Accordion title="Mechanics">
            {mechanicTags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
};
