import type { ReactNode } from 'react';
import type { Composable, Extend } from '@/parcels/composition/extend';

export type MenuProps = Extend<'div', { fullTriggerWidth?: boolean }>;

export type MenuDropdownCheckboxItemProps = {
  checked: boolean;
  children?: ReactNode;
  /** Set to `false` to keep the menu open, e.g. to toggle multiple items in a row. */
  closeOnSelect?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export type MenuDropdownItemProps = Composable<
  'div',
  {
    icon?: ReactNode;
    disabled?: boolean;
    /** Removes the space reserved for an icon, for menus without any icons. */
    hideDecorator?: boolean;
  }
>;

export type MenuDropdownRadioItemProps = {
  children?: ReactNode;
  icon?: ReactNode;
  value: string;
};

export type MenuDropdownSeparator = {};

export type MenuDropdownSubProps = {
  children?: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
  label: ReactNode;
};
