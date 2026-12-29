import { UnstyledButton } from '@mantine/core';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useId, useState } from 'react';
import { Expander } from '../Expander/Expander';
import { Typeset } from '../Typeset/Typeset';
import styles from './Accordion.module.css';
import type { AccordionProps } from './types';

export const Accordion = ({
  children,
  className,
  count,
  defaultValue = false,
  disabled = false,
  id: _id,
  title,
  ...props
}: AccordionProps) => {
  const randomId = useId();
  const [isExpanded, setExpanded] = useState(defaultValue);

  const id = _id ?? randomId;
  const isOpen = isExpanded && !disabled;

  return (
    <div className={clsx(styles.base, className)} {...props}>
      <UnstyledButton
        aria-controls={id}
        aria-expanded={isOpen}
        className={styles.trigger}
        disabled={disabled}
        onClick={() => setExpanded(!isExpanded)}
      >
        <Typeset size="lg" variant={disabled ? 'tertiary' : 'primary'} weight={500}>
          {title}
          {count !== undefined && <span className={styles.count}>{` · ${count}`}</span>}
        </Typeset>

        {isOpen ? (
          <IconChevronUp aria-hidden height={18} width={18} />
        ) : (
          <IconChevronDown aria-hidden height={18} width={18} />
        )}
      </UnstyledButton>

      <Expander expanded={isOpen} id={id}>
        <div className={styles.content}>{children}</div>
      </Expander>
    </div>
  );
};
