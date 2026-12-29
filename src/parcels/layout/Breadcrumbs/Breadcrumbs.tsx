import { VisuallyHidden } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuTrigger,
} from '@radix-ui/react-dropdown-menu';
import { IconCaretDownFilled, IconChevronRight, IconDots } from '@tabler/icons-react';
import { Link, useNavigate } from '@tanstack/react-router';
import { clsx } from 'clsx';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu } from '@/parcels/generic/Menu/Menu';
import styles from './Breadcrumbs.module.css';
import type { BreadcrumbItem } from './types';
import { useBreadcrumbTrail } from './useBreadcrumbTrail';

type Entry = { type: 'item'; item: BreadcrumbItem } | { type: 'collapsed'; items: BreadcrumbItem[] };

/** Maximum number of visible crumbs on small screens before the middle ones get collapsed. */
const MAX_VISIBLE_COLLAPSED = 3;

export type BreadcrumbsProps = {
  className?: string;
};

/**
 * Renders the breadcrumb trail of all ancestors of the current page, derived from the route definitions.
 * The current page itself is not shown, as it is expected to be rendered as page title.
 */
export const Breadcrumbs = ({ className }: BreadcrumbsProps) => {
  const { t } = useTranslation('nav', { keyPrefix: 'breadcrumbs' });
  const ancestors = useBreadcrumbTrail().slice(0, -1);
  const isSmallScreen = useMediaQuery('(width < 48em)');

  if (ancestors.length === 0) return null;

  const entries: Entry[] =
    isSmallScreen && ancestors.length > MAX_VISIBLE_COLLAPSED
      ? [
          { type: 'item', item: ancestors[0] },
          { type: 'collapsed', items: ancestors.slice(1, -1) },
          { type: 'item', item: ancestors[ancestors.length - 1] },
        ]
      : ancestors.map((item) => ({ type: 'item', item }));

  return (
    <nav aria-label={t('label')} className={clsx(styles.base, className)}>
      <ol className={styles.list}>
        {entries.map((entry, index) => (
          <Fragment key={entry.type === 'item' ? entry.item.id : 'collapsed'}>
            {index > 0 && (
              <li aria-hidden className={styles.separator}>
                <IconChevronRight />
              </li>
            )}
            <li className={styles.item}>
              {entry.type === 'item' ? <Crumb item={entry.item} /> : <CollapsedCrumbs items={entry.items} />}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
};

const CrumbContent = ({ item }: { item: BreadcrumbItem }) => {
  if (item.icon) {
    return (
      <>
        <span aria-hidden className={styles.icon}>
          {item.icon}
        </span>
        <VisuallyHidden>{item.label}</VisuallyHidden>
      </>
    );
  }

  return <span className={styles.label}>{item.label}</span>;
};

const Crumb = ({ item }: { item: BreadcrumbItem }) => {
  if (item.switcher) return <SwitcherCrumb item={item} />;

  if (item.to === undefined) {
    return (
      <span className={styles.crumb} title={item.label}>
        <CrumbContent item={item} />
      </span>
    );
  }

  return (
    <Link className={clsx(styles.crumb, styles.isInteractive)} title={item.label} to={item.to}>
      <CrumbContent item={item} />
    </Link>
  );
};

const SwitcherCrumb = ({ item }: { item: BreadcrumbItem }) => {
  const navigate = useNavigate();
  const switcher = item.switcher;
  if (!switcher) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className={clsx(styles.crumb, styles.isInteractive)} title={item.label} type="button">
          <CrumbContent item={item} />
          <IconCaretDownFilled className={styles.caret} />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent asChild align="start" sideOffset={4}>
          <Menu>
            <DropdownMenuRadioGroup
              onValueChange={(value) => switcher.onSelect(value, navigate)}
              value={switcher.value}
            >
              {switcher.options.map((option) => (
                <Menu.DropdownRadioItem key={option.value} value={option.value}>
                  {option.label}
                </Menu.DropdownRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </Menu>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
};

const CollapsedCrumbs = ({ items }: { items: BreadcrumbItem[] }) => {
  const { t } = useTranslation('nav', { keyPrefix: 'breadcrumbs' });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className={clsx(styles.crumb, styles.isInteractive)} title={t('showCollapsed')} type="button">
          <span aria-hidden className={styles.icon}>
            <IconDots />
          </span>
          <VisuallyHidden>{t('showCollapsed')}</VisuallyHidden>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuPortal>
        <DropdownMenuContent asChild align="start" sideOffset={4}>
          <Menu>
            {items.map((item) =>
              item.to === undefined ? (
                <Menu.DropdownItem disabled hideDecorator key={item.id}>
                  {item.label}
                </Menu.DropdownItem>
              ) : (
                <Menu.DropdownItem asChild hideDecorator key={item.id}>
                  <Link to={item.to}>{item.label}</Link>
                </Menu.DropdownItem>
              ),
            )}
          </Menu>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
};
