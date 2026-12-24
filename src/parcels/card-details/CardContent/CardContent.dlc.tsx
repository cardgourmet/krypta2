import { clsx } from 'clsx';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import type { Extend, Structure } from '@/parcels/composition/extend';
import { usePrintDetailsContext } from '@/parcels/details/TcgPrintDetails/TcgPrintDetailsContext';
import type { DlcDataCard } from '@/parcels/tcg/dlc/api';
import { DlcInkSymbolSVG } from '@/parcels/tcg/dlc/details/DlcInkSymbolSVG';
import { DlcOtherSymbolSVG } from '@/parcels/tcg/dlc/details/DlcOtherSymbolSVG';
import type { TcgDataSet } from '@/parcels/tcg/types';
import { CardText } from '../CardText/CardText';
import styles from './CardContent.module.css';

export const DlcCardContent = ({
  card,
  cardSet,
  ...props
}: Extend<Structure, { card: DlcDataCard; cardSet: TcgDataSet }>) => {
  const { lang } = usePrintDetailsContext();
  const translation =
    card.print.translations[lang ?? 'en']
    ?? card.print.translations.en
    ?? card.print.translations[Object.keys(card.print.translations)[0]];

  const classifications = card.classifications
    .filter((classifaction) => classifaction.toLowerCase() !== card.type.toLowerCase())
    .map(capitalizeFirstLetter);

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

            {translation.flavorText && <CardText.FlavorText>{translation.flavorText}</CardText.FlavorText>}

            <CardText.Stats>
              {card.movementCost !== undefined && <CardText.Stat label="Movement Cost" value={card.movementCost} />}
              {card.strength !== undefined && <CardText.Stat label="Strength" value={card.strength} />}
              {card.willpower !== undefined && <CardText.Stat label="Willpower" value={card.willpower} />}
              {(card.loreValue ?? 0) > 0 && (
                <CardText.Stat
                  label="Lore"
                  value={Array(card.loreValue)
                    .fill(undefined)
                    .map((n) => <DlcOtherSymbolSVG key={n} size={26} symbol="lore" />)}
                />
              )}
            </CardText.Stats>
          </CardText>
        </div>
      </div>
    </div>
  );
};
