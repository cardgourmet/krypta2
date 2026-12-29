import { clsx } from 'clsx';
import styles from './CardText.module.css';
import type {
  CardTextFlavorTextProps,
  CardTextNameProps,
  CardTextProps,
  CardTextStatProps,
  CardTextStatsProps,
  CardTextTypelineProps,
} from './types';

const Root = ({ children, className, ...props }: CardTextProps) => {
  return (
    <div className={clsx(styles.base, className)} {...props}>
      {children}
    </div>
  );
};

const FlavorText = ({ children, className, ...props }: CardTextFlavorTextProps) => {
  return (
    <div className={clsx(styles.flavorText, className)} {...props}>
      {children}
    </div>
  );
};

FlavorText.displayName = 'CardText.FlavorText';

const Name = ({ additionalName, children, endSlot, ...props }: CardTextNameProps) => {
  return (
    <div {...props}>
      <div className={styles.headline}>
        <div className={styles.name}>{children}</div>
        {endSlot && <div className={styles.endSlotContainer}>{endSlot}</div>}
      </div>

      {additionalName && <div className={styles.additionalName}>{additionalName}</div>}
    </div>
  );
};

Name.displayName = 'CardText.Name';

const Stat = ({ className, label, value, ...props }: CardTextStatProps) => {
  return (
    <div className={className} {...props}>
      <div className={styles.statLabel}>{label}</div>
      <div className={styles.statValue}>{value}</div>
    </div>
  );
};

Stat.displayName = 'CardText.Stat';

const Stats = ({ children, className, ...props }: CardTextStatsProps) => {
  return (
    <div className={clsx(styles.stats, className)} {...props}>
      {children}
    </div>
  );
};

Stats.displayName = 'CardText.Stats';

const Typeline = ({ children, className, ...props }: CardTextTypelineProps) => {
  return (
    <div className={clsx(styles.typeline, className)} {...props}>
      {children}
    </div>
  );
};

Typeline.displayName = 'CardText.Typeline';

export const CardText = Object.assign(Root, {
  displayName: 'CardText',
  FlavorText,
  Name,
  Stat,
  Stats,
  Typeline,
});
