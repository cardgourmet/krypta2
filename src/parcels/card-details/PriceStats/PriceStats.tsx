import { VisuallyHidden } from '@mantine/core';
import { IconSparkles } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Tcg } from '@/parcels/tcg/useTcgByLocation';
import styles from './PriceStats.module.css';
import type { PriceStatsProps } from './types';

type Price = PriceStatsProps['prices'][number];

// the first available finish is shown as the main price of a currency, the others smaller below it
const finishOrder = ['nonfoil', 'foil', 'etched'];

const currencies = [
  { code: 'EUR', key: 'eur' },
  { code: 'USD', key: 'usd' },
  // TIX is no ISO currency, so it is formatted as a plain number
  { code: undefined, key: 'tix' },
] as const satisfies { code: string | undefined; key: keyof Price }[];

const sortByFinish = (a: Price, b: Price) => {
  const order = (finish: string) => (finishOrder.includes(finish) ? finishOrder.indexOf(finish) : finishOrder.length);
  return order(a.finish) - order(b.finish);
};

const FoilIcon = () => {
  const gradientId = useId();

  return (
    <IconSparkles aria-hidden className={styles.foilIcon} color={`url(#${gradientId})`}>
      {/* the icon renders its children inside the svg, so the stroke can reference the gradient */}
      <defs key="gradient">
        <linearGradient className={styles.foilGradient} id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" />
          <stop offset="0.35" />
          <stop offset="0.65" />
          <stop offset="1" />
        </linearGradient>
      </defs>
    </IconSparkles>
  );
};

const FinishedPrice = ({ finish, tcg, value }: { finish: string; tcg: Tcg; value: string }) => {
  const { t } = useTranslation(tcg);
  const isFoil = finish !== 'nonfoil';

  return (
    <span className={styles.price}>
      {isFoil && (
        <>
          <FoilIcon />
          <VisuallyHidden>{t(`finishes.${finish}`, { defaultValue: finish })}</VisuallyHidden>
        </>
      )}
      <span>{value}</span>
    </span>
  );
};

export const PriceStats = ({ className, locale, prices, tcg, ...props }: PriceStatsProps) => {
  const blocks = useMemo(() => {
    // only the most recent price per finish is relevant
    const latest = new Map<string, Price>();
    for (const price of prices) {
      const current = latest.get(price.finish);
      if (!current || current.date < price.date) {
        latest.set(price.finish, price);
      }
    }
    const sorted = [...latest.values()].sort(sortByFinish);

    return currencies
      .map(({ code, key }) => {
        const format = new Intl.NumberFormat(
          locale,
          code ? { currency: code, style: 'currency' } : { maximumFractionDigits: 2, minimumFractionDigits: 2 },
        );
        const values = sorted.flatMap((price) => {
          const value = price[key];
          return value == null ? [] : [{ finish: price.finish, value: format.format(value) }];
        });

        return { label: key.toUpperCase(), values };
      })
      .filter((block) => block.values.length > 0);
  }, [locale, prices]);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className={clsx(styles.base, className)} {...props}>
      {blocks.map(({ label, values: [main, ...others] }) => (
        <div key={label}>
          <div className={styles.label}>{label}</div>

          <div className={styles.main}>
            <FinishedPrice finish={main.finish} tcg={tcg} value={main.value} />
          </div>

          {others.map((other) => (
            <div className={styles.other} key={other.finish}>
              <FinishedPrice finish={other.finish} tcg={tcg} value={other.value} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
