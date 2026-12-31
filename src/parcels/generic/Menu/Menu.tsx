import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@radix-ui/react-dropdown-menu';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import { clsx } from 'clsx';
import styles from './Menu.module.css';
import type {
  MenuDropdownCheckboxItemProps,
  MenuDropdownItemProps,
  MenuDropdownRadioItemProps,
  MenuDropdownSubProps,
  MenuProps,
} from './types';

const Root = ({ children, className, fullTriggerWidth = false, ...props }: MenuProps) => {
  return (
    <div className={clsx(styles.base, className, fullTriggerWidth && styles.isFullTriggerWidth)} {...props}>
      {children}
    </div>
  );
};

export const MenuDropdownCheckboxItem = ({
  checked,
  children,
  closeOnSelect = true,
  disabled,
  onCheckedChange,
}: MenuDropdownCheckboxItemProps) => {
  return (
    <DropdownMenuCheckboxItem
      checked={checked}
      className={styles.item}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      onSelect={closeOnSelect ? undefined : (event) => event.preventDefault()}
    >
      <div className={styles.decorator}>
        <DropdownMenuItemIndicator className={styles.iconContainer}>
          <IconCheck style={{ color: 'var(--cgm-color-brand)' }} />
        </DropdownMenuItemIndicator>
      </div>

      <span>{children}</span>
    </DropdownMenuCheckboxItem>
  );
};

MenuDropdownCheckboxItem.displayName = 'Menu.DropdownCheckboxItem';

export const MenuDropdownItem = ({
  asChild,
  children,
  icon,
  disabled,
  hideDecorator = false,
  ...props
}: MenuDropdownItemProps) => {
  const Component = asChild ? Slot : 'div';

  return (
    <DropdownMenuItem asChild className={styles.item} disabled={disabled}>
      {/* Radix only suppresses `onSelect` for disabled items, the DOM click still fires. */}
      <Component {...props} {...(disabled && { onClick: undefined })}>
        {!hideDecorator && (
          <div className={styles.decorator}>{icon && <div className={styles.iconContainer}>{icon}</div>}</div>
        )}

        <Slottable>{children}</Slottable>
      </Component>
    </DropdownMenuItem>
  );
};

MenuDropdownItem.displayName = 'Menu.DropdownItem';

export const MenuDropdownRadioItem = ({ children, value }: MenuDropdownRadioItemProps) => {
  return (
    <DropdownMenuRadioItem className={styles.item} value={value}>
      <div className={styles.decorator}>
        <DropdownMenuItemIndicator className={styles.iconContainer}>
          <IconCheck style={{ color: 'var(--cgm-color-brand)' }} />
        </DropdownMenuItemIndicator>
      </div>

      <span>{children}</span>
    </DropdownMenuRadioItem>
  );
};

MenuDropdownRadioItem.displayName = 'Menu.DropdownRadioItem';

export const MenuDropdownSeparator = () => {
  return <DropdownMenuSeparator className={styles.separator} />;
};

MenuDropdownSeparator.displayName = 'Menu.DropdownSeparator';

export const MenuDropdownSub = ({ children, disabled, icon, label }: MenuDropdownSubProps) => {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className={styles.item} disabled={disabled}>
        <div className={styles.decorator}>{icon && <div className={styles.iconContainer}>{icon}</div>}</div>

        <span>{label}</span>

        <div aria-hidden className={clsx(styles.iconContainer, styles.subIndicator)}>
          <IconChevronRight />
        </div>
      </DropdownMenuSubTrigger>

      <DropdownMenuPortal>
        {/* alignOffset lines up the first sub item with the trigger (menu border + padding) */}
        <DropdownMenuSubContent alignOffset={-7} asChild sideOffset={4}>
          <Root className={styles.subContent}>{children}</Root>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  );
};

MenuDropdownSub.displayName = 'Menu.DropdownSub';

export const Menu = Object.assign(Root, {
  displayName: 'Menu',
  DropdownCheckboxItem: MenuDropdownCheckboxItem,
  DropdownItem: MenuDropdownItem,
  DropdownRadioItem: MenuDropdownRadioItem,
  DropdownSeparator: MenuDropdownSeparator,
  DropdownSub: MenuDropdownSub,
});
