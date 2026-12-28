import clsx from 'clsx';
import { type CSSProperties, useId } from 'react';
import { Typeset } from '../Typeset/Typeset';
import styles from './Textarea.module.css';
import type { TextareaProps } from './types';

/** Multiline counterpart of `Input`, starts with the height of `rows` and grows with its content up to ten lines. */
export const Textarea = ({
  'aria-describedby': ariaDescribedBy,
  className,
  containerClassName,
  error,
  hint,
  id: _id,
  label,
  rows = 4,
  style,
  ...props
}: TextareaProps) => {
  const errorId = useId();
  const hintId = useId();
  const randomId = useId();
  const id = _id ?? randomId;

  return (
    <div className={clsx(styles.base, containerClassName)}>
      {label && (
        <Typeset asChild size="sm" weight={500}>
          <label htmlFor={id}>
            {label}
            {props.required && (
              <span aria-hidden style={{ color: 'var(--cgm-color-complementary)', marginLeft: '0.125rem' }}>
                *
              </span>
            )}
          </label>
        </Typeset>
      )}

      <div className={clsx(styles.box, className)} style={style}>
        <textarea
          aria-describedby={[!!error && errorId, !!hint && hintId, ariaDescribedBy].filter(Boolean).join(' ')}
          aria-invalid={!!error}
          className={styles.textarea}
          id={id}
          rows={rows}
          // `field-sizing: content` ignores `rows`, so the minimum height is derived from it in CSS
          style={{ '--textarea-rows': rows } as CSSProperties}
          {...props}
        />
      </div>

      {error && (
        <Typeset className={styles.errorMessage} id={errorId} size="sm">
          {error}
        </Typeset>
      )}

      {hint && (
        <Typeset id={hintId} size="sm" variant="tertiary">
          {hint}
        </Typeset>
      )}
    </div>
  );
};

Textarea.displayName = 'Textarea';
