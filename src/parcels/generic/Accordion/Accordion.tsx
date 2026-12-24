import { UnstyledButton } from '@mantine/core';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useId, useState } from 'react';
import { Expander } from '../Expander/Expander';
import { Typeset } from '../Typeset/Typeset';
import styles from './Accordion.module.css';
import type { AccordionProps } from './types';

export const Accordion = ({ children, className, defaultValue = false, id: _id, title, ...props }: AccordionProps) => {
  const randomId = useId();
  const [isExpanded, setExpanded] = useState(defaultValue);

  const id = _id ?? randomId;

  return (
    <div className={clsx(styles.base, className)} {...props}>
      <UnstyledButton
        aria-controls={id}
        aria-expanded={isExpanded}
        className={styles.trigger}
        onClick={() => setExpanded(!isExpanded)}
      >
        <Typeset size="lg" weight={500}>
          {title}
        </Typeset>

        {isExpanded ? (
          <IconChevronUp aria-hidden height={18} width={18} />
        ) : (
          <IconChevronDown aria-hidden height={18} width={18} />
        )}
      </UnstyledButton>

      <Expander expanded={isExpanded} id={id}>
        <div className={styles.content}>{children}</div>
      </Expander>
    </div>
  );
};
