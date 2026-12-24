import { clsx } from 'clsx';
import { Typeset } from '../Typeset/Typeset';
import styles from './KeyValueList.module.css';
import type { KeyValueListItemProps, KeyValueListProps } from './types';

const Root = ({ children, className, ...props }: KeyValueListProps) => {
  return (
    <ul className={clsx(styles.base, className)} {...props}>
      {children}
    </ul>
  );
};

const Item = ({ className, iconSlot, keySlot, valueSlot, ...props }: KeyValueListItemProps) => {
  return (
    <li className={clsx(styles.item, className)} {...props}>
      <div aria-hidden className={styles.iconContainer}>
        {iconSlot}
      </div>

      <Typeset className={styles.key} variant="secondary" weight={500}>
        {keySlot}
      </Typeset>

      <span className={styles.value}>{valueSlot}</span>
    </li>
  );
};

Item.displayName = 'KeyValueList.Item';

export const KeyValueList = Object.assign(Root, {
  displayName: 'KeyValueList',
  Item,
});
