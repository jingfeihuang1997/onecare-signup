import { cx } from './cx';
import { Icon } from './Icon';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Language of the label when it differs from the page, for example "Español". */
  lang?: string;
}

interface SegmentedProps<T extends string> {
  /** Accessible name of the group. */
  label: string;
  /** Id of visible text that names the group instead, such as a health question. */
  labelledBy?: string;
  options: readonly SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

/** Two or three choices side by side: language, Yes / No / Not sure, Type / Draw. */
export function Segmented<T extends string>({ label, labelledBy, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div className="oc-seg" role="group" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cx('oc-seg__opt', option.value === value && 'is-on')}
          aria-pressed={option.value === value}
          lang={option.lang}
          onClick={() => onChange(option.value)}
        >
          {/* The chosen answer is unmistakable: filled, with a check mark (Hailey review). */}
          {option.value === value ? <Icon name="check" size={18} strokeWidth={3} /> : null}
          {option.label}
        </button>
      ))}
    </div>
  );
}
