import clsx from 'clsx';
import styles from './ButtonGroup.module.css';
import type { ButtonGroupProps } from './types';

/**
 * Attaches its buttons to each other. The buttons have to be direct children
 * (e.g. `DropdownMenuTrigger asChild` works, an additional wrapper element doesn't).
 */
export const ButtonGroup = ({ className, ...props }: ButtonGroupProps) => {
  // biome-ignore lint/a11y/useSemanticElements: a fieldset is meant for form controls, not for action buttons
  return <div className={clsx(styles.base, className)} data-cgm-button-group role="group" {...props} />;
};
