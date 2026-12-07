import type { ReactNode } from 'react';
import { useI18n } from '../i18n';
import { Logo } from './Logo';

interface FooterProps {
  /** Where "Powered by The One Care" links: The One Care's Trust Center, in a new tab. */
  trustCenter: string;
  /** Left side: for example "Forget what is saved on this device" and the language help line. */
  children?: ReactNode;
}

/** The page footer (Hailey review, Dec 2026). The One Care's credit sits at the bottom right. */
export function Footer({ trustCenter, children }: FooterProps) {
  const { t } = useI18n();
  return (
    <footer className="oc-footer" aria-label={t('footer.label')}>
      <div className="oc-footer__side">{children}</div>
      <a className="oc-footer__credit" href={trustCenter} target="_blank" rel="noreferrer">
        {t('header.poweredBy')}
        <Logo />
        <strong>{t('brand.name')}</strong>
        <span className="oc-sr"> {t('common.newTab')}</span>
      </a>
    </footer>
  );
}
