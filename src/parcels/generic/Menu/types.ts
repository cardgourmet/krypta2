import type { ReactNode } from 'react';
import type { Composable, Extend } from '@/parcels/composition/extend';

export type MenuProps = Extend<'div', { fullTriggerWidth?: boolean }>;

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
