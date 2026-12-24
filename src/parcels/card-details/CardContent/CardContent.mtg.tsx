import { IconDiamond, IconHash, IconLanguage, IconPencil, IconSparkles } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { useMemo } from 'react';
import type { Extend, Structure } from '@/parcels/composition/extend';
import type { CardDetailsSearch } from '@/parcels/details/CardDetailsSearch';
import { usePrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext';
import { Accordion } from '@/parcels/generic/Accordion/Accordion';
import { Badge } from '@/parcels/generic/Badge/Badge';
import { KeyValueList } from '@/parcels/generic/KeyValueList/KeyValueList';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import { slugify } from '@/parcels/slugify';
import { useUserLanguage } from '@/parcels/state/useUserLanguage';
import type { MtgDataCard, MtgDataPrintFace } from '@/parcels/tcg/mtg/api';
import { MtgColorIndicator } from '@/parcels/tcg/mtg/details/MtgColorIndicator/MtgColorIndicator';
import { MtgSymbolSVG } from '@/parcels/tcg/mtg/details/MtgSymbolSVG/MtgSymbolSVG';
import { renderRichMtgText } from '@/parcels/tcg/mtg/renderRichMtgText';
import type { TcgDataSet } from '@/parcels/tcg/types';
import { transform } from '@/utils/transform';
import { CardText } from '../CardText/CardText';
import { sortLanguages } from '../helpers';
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
          {face.power?.display && <CardText.Stat label="Power" value={face.power.display.replace('*', '★')} />}
          {face.toughness?.display && (
            <CardText.Stat label="Toughness" value={face.toughness.display.replace('*', '★')} />
          )}
          {face.loyalty?.display && <CardText.Stat label="Loyalty" value={face.loyalty.display.replace('*', '★')} />}
          {face.defense?.display && <CardText.Stat label="Defense" value={face.defense.display.replace('*', '★')} />}
        </CardText.Stats>
      )}
    </CardText>
  );
};

const LanguageLink = ({
  cardName,
  language,
  print,
}: {
  cardName: string;
  language: string;
  print: Pick<MtgDataCard['allPrints'][number], 'collectorNumber' | 'setCode'>;
}) => (
  <Badge asChild interactive>
    <Link
      params={{
        any: slugify(cardName),
        collectorNumber: print.collectorNumber.toLowerCase(),
        setCode: print.setCode.toLowerCase(),
        tcg: 'mtg',
      }}
      search={(prev) => ({ ...prev, lang: language === 'en' ? undefined : language }) as CardDetailsSearch}
      to="/$tcg/sets/$setCode/$collectorNumber/{-$any}"
    >
      {language}
    </Link>
  </Badge>
);

export const MtgCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: MtgDataCard; cardSet: TcgDataSet }>) => {
  const { lang } = usePrintDetailsContext();
  const [locale] = useUserLanguage();

  const printLanguages = useMemo(() => sortLanguages(card.print.supportedLanguages), [card.print.supportedLanguages]);

  const reprintOnlyLanguages = useMemo(() => {
    const languages = new Map<string, MtgDataCard['allPrints'][number]>();

    for (const print of card.allPrints) {
      if (print.id === card.print.id) continue;

      for (const language of print.supportedLanguages) {
        if (!card.print.supportedLanguages.includes(language) && !languages.has(language)) {
          languages.set(language, print);
        }
      }
    }

    return sortLanguages([...languages.keys()]).map((language) => ({ language, print: languages.get(language)! }));
  }, [card.allPrints, card.print.id, card.print.supportedLanguages]);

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
        <Accordion defaultValue title="Printdetails">
          <SetLink cardSet={cardSet} releaseDate={transform(card.print.releaseDate, (it) => new Date(it))} tcg="mtg" />

          <KeyValueList style={{ marginTop: '1rem' }}>
            <KeyValueList.Item
              iconSlot={<IconHash />}
              keySlot="Collector Number"
              valueSlot={card.print.collectorNumber}
            />

            <KeyValueList.Item iconSlot={<IconDiamond />} keySlot="Rarity" valueSlot={card.print.rarity} />

            <KeyValueList.Item
              iconSlot={<IconSparkles />}
              keySlot="Finishes"
              valueSlot={card.print.finishes.join(', ')}
            />

            <KeyValueList.Item iconSlot={<IconPencil />} keySlot="Artist" valueSlot={card.print.artist} />

            <KeyValueList.Item
              iconSlot={<IconLanguage />}
              keySlot="Languages"
              valueSlot={
                <div>
                  <div>
                    {printLanguages.map((language) => (
                      <LanguageLink cardName={card.name} key={language} language={language} print={card.print} />
                    ))}
                  </div>

                  {reprintOnlyLanguages.length > 0 && (
                    <div>
                      <Typeset block size="sm" variant="secondary">
                        Only in reprints
                      </Typeset>

                      {reprintOnlyLanguages.map(({ language, print }) => (
                        <LanguageLink cardName={card.name} key={language} language={language} print={print} />
                      ))}
                    </div>
                  )}
                </div>
              }
            />
          </KeyValueList>
        </Accordion>

        <Accordion title="Legalities">
          {Object.entries(card.print.legalities).map(([format, status]) => (
            <Typeset key={format}>
              {format}: {status}
            </Typeset>
          ))}
        </Accordion>

        <Accordion title="Rulings">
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
