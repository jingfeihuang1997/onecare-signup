import { useId, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import type { HealthAnswer } from '../types';
import { FieldError } from './Field';
import { Segmented } from './Segmented';

export type Answer = HealthAnswer;

interface QuestionProps {
  number: number;
  text: string;
  /** Undefined until the person answers: every question starts blank. */
  value: Answer | undefined;
  onChange: (value: Answer) => void;
  /** Shown under the answers while an answer is missing after Save. */
  error?: string;
  /** Follow-up shown under the answers, for example a box after a "Yes". */
  children?: ReactNode;
}

/** One health question with Yes / No / Not sure (SPEC 5.6). */
export function Question({ number, text, value, onChange, error, children }: QuestionProps) {
  const { t } = useI18n();
  const textId = useId();
  return (
    <div className={error ? 'oc-q is-invalid' : 'oc-q'}>
      <p className="oc-q__text" id={textId}>
        {t('question.numbered', { number, text })}
      </p>
      <Segmented<Answer>
        label={t('question.answerLabel', { number })}
        labelledBy={textId}
        options={[
          { value: 'yes', label: t('answer.yes') },
          { value: 'no', label: t('answer.no') },
          { value: 'notSure', label: t('answer.notSure') },
        ]}
        value={value ?? null}
        onChange={onChange}
      />
      {error ? <FieldError id={`${textId}-error`}>{error}</FieldError> : null}
      {children}
    </div>
  );
}
