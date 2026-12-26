import { IconCheck, IconMinus, IconSlash, IconX } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { type ReactNode, useMemo } from 'react';
import { capitalizeFirstLetter } from '@/parcels/capitalizeFirstLetter';
import { Badge } from '@/parcels/generic/Badge/Badge';
import type { BadgeProps } from '@/parcels/generic/Badge/types';
import { Typeset } from '@/parcels/generic/Typeset/Typeset';
import styles from './LegalityGrid.module.css';
import type { LegalityGridProps } from './types';

// always shown first and in this order, even if the api has no entry for them, so a specific format is easy to find
const primaryFormats = ['standard', 'pioneer', 'modern', 'legacy', 'vintage', 'pauper', 'commander', 'oathbreaker'];

// TODO: move to translations
const formatNames: Record<string, string> = {
  historicbrawl: 'Historic Brawl',
  oldschool: 'Old School',
  paupercommander: 'Pauper Commander',
  predh: 'PreDH',
  standardbrawl: 'Standard Brawl',
};

const statuses = {
  banned: { color: 'red', icon: <IconX />, label: 'Banned' },
  legal: { color: 'green', icon: <IconCheck />, label: 'Legal' },
  not_legal: { color: undefined, icon: <IconMinus />, label: 'Not legal' },
  restricted: { color: 'teal', icon: <IconSlash />, label: 'Restricted' },
} as const satisfies Record<string, { color: BadgeProps['color']; icon: ReactNode; label: string }>;

type Status = keyof typeof statuses;

const toStatus = (status: string | undefined): Status =>
  status !== undefined && status in statuses ? (status as Status) : 'not_legal';

const LegalityCell = ({ format, status }: { format: string; status: Status }) => (
  <div className={styles.cell}>
    <Typeset className={styles.format} size="md" variant={status === 'not_legal' ? 'tertiary' : 'primary'}>
      {formatNames[format] ?? capitalizeFirstLetter(format)}
    </Typeset>

    <Badge color={statuses[status].color} leadingIcon={statuses[status].icon} size="sm">
      {statuses[status].label}
    </Badge>
  </div>
);

export const LegalityGrid = ({ className, legalities, ...props }: LegalityGridProps) => {
  const formats = useMemo(
    () => [
      ...primaryFormats,
      ...Object.keys(legalities)
        .filter((format) => !primaryFormats.includes(format))
        .sort((a, b) => a.localeCompare(b)),
    ],
    [legalities],
  );

  return (
    <div className={clsx(styles.base, className)} {...props}>
      {formats.map((format) => (
        <LegalityCell format={format} key={format} status={toStatus(legalities[format])} />
      ))}
    </div>
  );
};
