import { useI18n } from '../i18n';
import { Button } from './Button';

interface SuggestionProps {
  /** The value suggested, for example "maria@gmail.com". */
  value: string;
  /** Uses the suggested value in place of what was typed. */
  onReplace: () => void;
}

/**
 * "Did you mean …?" under a field, with a tertiary Replace button beside it. What was typed
 * stays until the person chooses Replace.
 */
export function Suggestion({ value, onReplace }: SuggestionProps) {
  const { t } = useI18n();
  const [before = '', after = ''] = t('suggest.didYouMean', { value: '\u0000' }).split('\u0000');
  return (
    <p className="oc-suggestion">
      <span>
        {before}
        <strong>{value}</strong>
        {after}
      </span>
      <Button variant="tertiary" aria-label={t('suggest.replaceWith', { value })} onClick={onReplace}>
        {t('suggest.replace')}
      </Button>
    </p>
  );
}
