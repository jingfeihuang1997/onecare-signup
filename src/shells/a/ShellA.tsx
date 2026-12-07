import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BottomSheet,
  Button,
  Card,
  Footer,
  Header,
  Icon,
  Note,
  Panel,
  ProgressBar,
  SectionNav,
  type SectionNavItem,
} from '../../components';
import { ONE_CARE } from '../../data/vaccineInfo';
import { useI18n } from '../../i18n';
import {
  DoneSection,
  LanguagePicker,
  SectionView,
  ShellActionsContext,
  StartSection,
  VaccinesRequested,
  sectionDone,
  sectionWhy,
  useClinicText,
  type ShellActions,
} from '../../sections';
import {
  clinicClosed,
  hasHelper,
  missingSections,
  nextSection,
  patientCallName,
  patientFullName,
  sectionList,
  sectionSummary,
  useSignup,
} from '../../state';
import type { SectionId } from '../../types';
import { Started } from '../Started';
import { TopBar } from '../TopBar';
import { useDocumentTitle } from '../useDocumentTitle';
import { useFocusOnChange } from '../useFocusOnChange';

// Option A, "Calm and clear": one page, a panel per section, a finished panel folds into
// its summary. The open panel is in the URL, so Back, refresh and deep links work.

const START = '/a';
const SIGNUP = '/a/signup';
const DONE = '/a/done';

function sectionPath(section: SectionId): string {
  return `${SIGNUP}/${section}`;
}

function ClinicCard({ showPatient = false }: { showPatient?: boolean }) {
  const { t } = useI18n();
  const { state } = useSignup();
  const clinic = useClinicText();
  const name = patientFullName(state.draft);
  if (!clinic) return null;
  return (
    <Card kicker={t('clinic.kicker')} title={clinic.when}>
      <span>{clinic.where}</span>
      {showPatient && name ? <span>{t('aside.signingUp', { name })}</span> : null}
    </Card>
  );
}

/**
 * The page footer of option A (Hailey review, Dec 2026): "Forget what is saved on this
 * device" on every page, help in another language, and "Powered by The One Care" at the
 * bottom right, linking to the Trust Center.
 */
function FooterA() {
  const { t } = useI18n();
  const { state, memory } = useSignup();
  const [forgotten, setForgotten] = useState(false);
  const pharmacy = state.clinic?.pharmacy;
  return (
    <Footer trustCenter={ONE_CARE.trustCenter}>
      {pharmacy ? <p className="oc-small">{t('language.help', { pharmacy: pharmacy.name, phone: pharmacy.phone })}</p> : null}
      {memory.enabled ? (
        forgotten ? (
          <p className="oc-small" id="footer-forgotten" tabIndex={-1}>
            {t('done.forgotten')}
          </p>
        ) : (
          <Button
            variant="tertiary"
            onClick={() => {
              memory.forget();
              setForgotten(true);
              setTimeout(() => document.getElementById('footer-forgotten')?.focus(), 0);
            }}
          >
            {t('welcome.forget')}
          </Button>
        )
      ) : null}
    </Footer>
  );
}

/** The header of option A: no credit (it is in the footer), and language names as words. */
function HeaderA({ showLanguage = true }: { showLanguage?: boolean }) {
  const clinic = useClinicText();
  return <Header pharmacyName={clinic?.pharmacy ?? ''} showLanguage={showLanguage} showCredit={false} languageName />;
}

function StartA() {
  const { t } = useI18n();
  const { state, config } = useSignup();
  const navigate = useNavigate();
  const clinic = useClinicText();
  const closed = clinicClosed(state.clinic, config.now());
  useDocumentTitle(clinic ? t('page.title', { page: t('page.start'), pharmacy: clinic.pharmacy }) : '');
  return (
    <>
      <TopBar>
        <HeaderA showLanguage={false} />
      </TopBar>
      <main className="oc-main">
        <h1 className="oc-sr">{t('page.signup')}</h1>
        <LanguagePicker />
        <ClinicCard />
        {closed && state.clinic ? (
          <Note>{t('clinic.closed', { pharmacy: state.clinic.pharmacy.name, phone: state.clinic.pharmacy.phone })}</Note>
        ) : (
          <StartSection titleSize="large" onOpen={(section) => navigate(sectionPath(section))} />
        )}
        {clinic ? <p className="oc-small">{clinic.help}</p> : null}
      </main>
      <FooterA />
    </>
  );
}

function PanelsA() {
  const { t, language } = useI18n();
  const { state, dispatch, config } = useSignup();
  const navigate = useNavigate();
  const params = useParams();
  const [search] = useSearchParams();
  const returnTo = search.get('return');
  const clinic = useClinicText();
  const [sheetOpen, setSheetOpen] = useState(false);
  const heads = useRef(new Map<SectionId, HTMLButtonElement>());

  const sections = sectionList(state);
  const open = sections.find((section) => section === params.section) ?? null;
  const { currentSection } = state.draft;

  // The URL decides which panel is open; the draft remembers it as "where you stopped".
  useEffect(() => {
    if (open && currentSection !== open) dispatch({ type: 'section/open', section: open });
  }, [open, currentSection, dispatch]);

  useFocusOnChange(open, () => (open ? heads.current.get(open) : null));

  const actions = useMemo<ShellActions | null>(() => {
    if (!open) return null;
    const next = nextSection(state, open);
    const name = patientCallName(state.draft);
    const submitLabel = hasHelper(state) && name ? t('sign.submitNamed', { name }) : t('sign.submit');
    return {
      continueLabel: open === 'sign' ? submitLabel : t('common.continue'),
      onContinue: () => {
        dispatch({ type: 'section/continue', section: open });
        // A "Still open" row on Done leads here and back again.
        if (returnTo === 'done' && open !== 'sign') navigate(DONE);
        else navigate(next ? sectionPath(next) : DONE);
      },
      openSection: (section) => navigate(sectionPath(section)),
    };
  }, [open, state, t, dispatch, navigate, returnTo]);

  const shown = open ?? sections.find((section) => section === currentSection) ?? sections[0];
  useDocumentTitle(
    clinic && shown ? t('page.title', { page: t(`section.${shown}`), pharmacy: clinic.pharmacy }) : '',
  );

  // A section that does not exist on this path, for example "Your details" for "Myself".
  if (params.section && !open) return <Navigate to={SIGNUP} replace />;
  // Sign-up closes the day after the clinic: back to Start, which says so.
  if (clinicClosed(state.clinic, config.now()) && !state.draft.confirmationId) return <Navigate to={START} replace />;
  // After a reload some answers are not kept: say so until the marked sections are done.
  const restoredGaps = state.draft.restored && missingSections(state, config).length > 0;

  const shownIndex = shown ? sections.indexOf(shown) : 0;

  const navItems = (withState: boolean): SectionNavItem[] =>
    sections.map((section, index) => {
      const done = sectionDone(state, section, config);
      const current = section === shown;
      // Finished before a reload, but some answers were not kept (SPEC 6).
      const again = !done && state.draft.restored && state.draft.confirmed.includes(section);
      const label = current
        ? t('nav.state.current')
        : done
          ? t('nav.state.done')
          : again
            ? t('nav.state.again')
            : section === 'extras'
            ? t('nav.state.optional')
            : t('nav.state.todo');
      return {
        id: section,
        number: index + 1,
        label: t(`section.${section}`),
        state: current ? 'current' : done ? 'done' : 'todo',
        stateLabel: withState ? label : undefined,
      };
    });

  const goTo = (id: string) => {
    const section = sections.find((item) => item === id);
    setSheetOpen(false);
    if (section) navigate(sectionPath(section));
  };

  return (
    <>
      <TopBar>
      <HeaderA />
      <ProgressBar
        narrowOnly
        current={shownIndex + 1}
        total={sections.length}
        name={shown ? t(`section.${shown}`) : ''}
        onOpenSections={() => setSheetOpen(true)}
      />
      </TopBar>
      <div className="oc-layout">
        <aside className="oc-aside">
          <ClinicCard showPatient />
          <Card>
            <SectionNav items={navItems(false)} onSelect={goTo} />
          </Card>
          {clinic ? <p className="oc-small">{clinic.help}</p> : null}
        </aside>
        <main className="oc-content">
          <h1 className="oc-sr">{t('page.signup')}</h1>
          {/* With a section open the notice sits at its top, which the page scrolls to. */}
          {restoredGaps && !open ? <Note>{t('restored.notice')}</Note> : null}
          {sections.map((section, index) => (
            <Panel
              key={section}
              id={`section-${section}`}
              number={index + 1}
              title={t(`section.${section}`)}
              tag={section === 'extras' ? t('common.optional') : undefined}
              summary={sectionSummary(state, section, t, language)}
              done={sectionDone(state, section, config)}
              open={section === open}
              onToggle={() => navigate(section === open ? SIGNUP : sectionPath(section))}
              why={sectionWhy(section)}
              headRef={(element) => {
                if (element) heads.current.set(section, element);
                else heads.current.delete(section);
              }}
            >
              {restoredGaps && section === open ? <Note warn>{t('restored.notice')}</Note> : null}
              <ShellActionsContext.Provider value={actions}>
                <SectionView section={section} />
              </ShellActionsContext.Provider>
            </Panel>
          ))}
        </main>
      </div>
      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={t('sheet.jumpTitle')}>
        <SectionNav items={navItems(true)} onSelect={goTo} />
      </BottomSheet>
      <FooterA />
    </>
  );
}

function DoneA() {
  const { t } = useI18n();
  const { state } = useSignup();
  const navigate = useNavigate();
  const clinic = useClinicText();
  const heading = useRef<HTMLHeadingElement>(null);
  useFocusOnChange('done', () => heading.current);
  useDocumentTitle(clinic ? t('page.title', { page: t('page.done'), pharmacy: clinic.pharmacy }) : '');

  // Done is only for a sign-up that was sent.
  if (!state.draft.confirmationId) return <Navigate to={sectionPath('sign')} replace />;
  const name = patientCallName(state.draft);
  return (
    <>
      <TopBar>
        <HeaderA />
      </TopBar>
      <main className="oc-main">
        <div className="oc-done">
          <span className="oc-done__mark" aria-hidden="true">
            <Icon name="check" size={28} strokeWidth={3} />
          </span>
          <h1 className="oc-h1" tabIndex={-1} ref={heading}>
            {hasHelper(state) ? t('done.title', { name }) : t('done.title.self')}
          </h1>
        </div>
        {clinic ? (
          <Card kicker={t('clinic.kicker')} title={clinic.when}>
            <span>{clinic.where}</span>
            <span className="oc-card__kicker">{t('done.vaccinesRequested')}</span>
            <VaccinesRequested draft={state.draft} />
          </Card>
        ) : null}
        <DoneSection
          onAnother={() => navigate(START)}
          onOpenExtras={() => navigate(`${sectionPath('extras')}?return=done`)}
        />
      </main>
      <FooterA />
    </>
  );
}

export function ShellA() {
  return (
    <div className="oc oc--a oc--page">
      <Routes>
        <Route index element={<StartA />} />
        <Route
          path="signup/:section?"
          element={
            <Started start={START}>
              <PanelsA />
            </Started>
          }
        />
        <Route
          path="done"
          element={
            <Started start={START}>
              <DoneA />
            </Started>
          }
        />
        <Route path="*" element={<Navigate to={START} replace />} />
      </Routes>
    </div>
  );
}
