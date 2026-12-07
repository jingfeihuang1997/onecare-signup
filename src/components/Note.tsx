import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import { cx } from './cx';
import { Icon } from './Icon';

interface NoteProps {
  /** Amber notice with a border, for something to double-check. It never blocks. */
  warn?: boolean;
  /**
   * Something that stops the person until it is fixed: red, with an icon and a hidden
   * "Error:" for screen readers (Hailey review, Dec 2026: errors look different from notes).
   */
  error?: boolean;
  id?: string;
  children: ReactNode;
}

export function Note({ warn = false, error = false, id, children }: NoteProps) {
  const { t } = useI18n();
  if (error) {
    return (
      <div className="oc-note oc-note--error" id={id}>
        <Icon name="alert" size={18} />
        <div>
          <span className="oc-sr">{t('error.prefix')} </span>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cx('oc-note', warn && 'oc-note--warn')} id={id}>
      {children}
    </div>
  );
}
