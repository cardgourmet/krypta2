import { clsx } from 'clsx';
import { useMemo } from 'react';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { usePrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import type { MtgDataCard, MtgDataPrintFace } from '@/parcels/tcg/mtg/api';
import { MtgColorIndicator } from '@/parcels/tcg/mtg/details/MtgColorIndicator/MtgColorIndicator';
import { MtgSymbolSVG } from '@/parcels/tcg/mtg/details/MtgSymbolSVG/MtgSymbolSVG';
import { renderRichMtgText } from '@/parcels/tcg/mtg/renderRichMtgText';
import type { TcgDataSet } from '@/parcels/tcg/types';
import { transform } from '@/utils/transform';
import { CardText } from '../CardText/CardText';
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

      <CardText.Stats>
        {face.power?.display && <CardText.Stat label="Power" value={face.power.display.replace('*', '★')} />}
        {face.toughness?.display && (
          <CardText.Stat label="Toughness" value={face.toughness.display.replace('*', '★')} />
        )}
        {face.loyalty?.display && <CardText.Stat label="Loyalty" value={face.loyalty.display.replace('*', '★')} />}
        {face.defense?.display && <CardText.Stat label="Defense" value={face.defense.display.replace('*', '★')} />}
      </CardText.Stats>
    </CardText>
  );
};

export const MtgCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: MtgDataCard; cardSet: TcgDataSet }>) => {
  const { lang } = usePrintDetailsContext();

  return (
    <div {...props}>
      <div className={clsx(styles.faces, card.print.faces.length === 1 && styles.isSingleFace)}>
        {card.print.faces.map((face) => (
          <FaceContent face={face} key={face.id} />
        ))}
      </div>

      <SetLink cardSet={cardSet} releaseDate={transform(card.print.releaseDate, (it) => new Date(it))} tcg="mtg" />
    </div>
  );
};
