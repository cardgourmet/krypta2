import clsx from 'clsx';
import { FeaturedIcon } from '@/parcels/generic/FeaturedIcon/FeaturedIcon';
import styles from './InlineBanner.module.css';
import type { InlineBannerProps } from './types';

export const InlineBanner = ({
  accent = 'brand',
  actionsSlot,
  children,
  className,
  icon,
  title,
  variant = 'neutral',
  iconStyle = variant === 'solid' ? 'primary' : 'secondary',
  ...props
}: InlineBannerProps) => {
  return (
    <div className={clsx(styles.base, className)} data-cgm-accent={accent} data-cgm-variant={variant} {...props}>
      {icon
        && (iconStyle === 'plain' ? (
          <span aria-hidden className={styles.plainIcon}>
            {icon}
          </span>
        ) : (
          <FeaturedIcon accent={accent} className={styles.featuredIcon} size="sm" variant={iconStyle}>
            {icon}
          </FeaturedIcon>
        ))}

      <p className={styles.content}>
        {title && <span className={styles.title}>{title}</span>}
        {children && <span className={styles.supportingText}>{children}</span>}
      </p>

      {actionsSlot && <div className={styles.actions}>{actionsSlot}</div>}
    </div>
  );
};
