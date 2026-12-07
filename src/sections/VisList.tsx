import { VIS, type VisLink } from '../data/vaccineInfo';
import { formatDate, useI18n } from '../i18n';
import type { VaccineId } from '../types';

/** A link that opens in a new tab and says so to screen readers. */
export function NewTabLink({ href, lang, children }: { href: string; lang?: string; children: string }) {
  const { t } = useI18n();
  return (
    <a className="oc-link" href={href} target="_blank" rel="noreferrer" lang={lang}>
      {children}
      <span className="oc-sr"> {t('common.newTab')}</span>
    </a>
  );
}

/**
 * The Vaccine Information Statement of each vaccine: the CDC's English page, the Spanish and
 * Simplified Chinese translations where Immunize.org has them, and the edition date.
 */
export function VisList({ vaccines }: { vaccines: readonly VaccineId[] }) {
  const { t, language } = useI18n();
  const title = (link: VisLink, vaccine: VaccineId) =>
    link.title === 'pcv'
      ? t('sign.vis.pcv')
      : link.title === 'ppsv'
        ? t('sign.vis.ppsv')
        : t(`vaccine.${vaccine}.short`);
  return (
    <ul className="oc-list">
      {vaccines.flatMap((vaccine) =>
        VIS[vaccine].map((link) => (
          <li key={`${vaccine}-${link.title ?? ''}`}>
            <strong>{title(link, vaccine)}</strong>
            {t('common.separator')}
            <NewTabLink href={link.en} lang="en">
              {t('sign.vis.english')}
            </NewTabLink>
            {link.es ? (
              <>
                {t('common.separator')}
                <NewTabLink href={link.es} lang="es">
                  {t('language.es')}
                </NewTabLink>
              </>
            ) : null}
            {link.zh ? (
              <>
                {t('common.separator')}
                <NewTabLink href={link.zh} lang="zh-Hans">
                  {t('language.zh-Hans')}
                </NewTabLink>
              </>
            ) : null}
            {t('common.separator')}
            <span className="oc-hint">{t('sign.vis.edition', { date: formatDate(link.edition, language) })}</span>
          </li>
        )),
      )}
    </ul>
  );
}
