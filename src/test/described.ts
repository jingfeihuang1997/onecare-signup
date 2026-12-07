const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * An accessible description, with or without the hidden "Error: " that error messages start
 * with for screen readers (Hailey review, Dec 2026). A hint read before the error, such as the
 * date of birth example, goes in `hint`.
 */
export function described(text: string, hint?: string): RegExp {
  const before = hint ? `${escape(hint)} ` : '';
  return new RegExp(`^${before}(Error: )?${escape(text)}$`);
}
