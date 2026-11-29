import { useTranslation } from 'react-i18next';

const steps = [
  {
    target: 'integrations',
    title: 'quickStart.integrations.title',
    description: 'quickStart.integrations.description',
  },
  {
    target: 'sources',
    title: 'quickStart.sources.title',
    description: 'quickStart.sources.description',
  },
  {
    target: 'test',
    title: 'quickStart.test.title',
    description: 'quickStart.test.description',
  },
] as const;

const focusStyle = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

interface QuickStartCardProps {
  firstRun: boolean;
  onNavigate: (target: typeof steps[number]['target']) => void;
  onDismiss: () => void;
}

export default function QuickStartCard({ firstRun, onNavigate, onDismiss }: QuickStartCardProps) {
  const { t } = useTranslation();

  return (
    <section id="quick-start" aria-labelledby="quick-start-title" className="panel-shell quick-start-panel">
      <div className="panel-head">
        <div className="min-w-0">
          <h2 id="quick-start-title" tabIndex={-1} className="panel-title quick-start-title">{t('quickStart.title')}</h2>
          <p className="panel-subtitle">{t('quickStart.description')}</p>
        </div>
      </div>

      <ol className="grid gap-2.5">
        {steps.map((step) => (
          <li key={step.target}>
            <button
              type="button"
              onClick={() => onNavigate(step.target)}
              aria-labelledby={`quick-start-${step.target}-title`}
              aria-describedby={`quick-start-${step.target}-description`}
              className={`surface-card-soft flex min-h-[72px] w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:border-[var(--accent)] ${focusStyle}`}
            >
              <span className="min-w-0">
                <span id={`quick-start-${step.target}-title`} className="block text-sm font-semibold">{t(step.title)}</span>
                <span id={`quick-start-${step.target}-description`} className="mt-1 block text-[13px] leading-relaxed text-muted">
                  {t(step.description)}
                </span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-muted">→</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onDismiss}
          className={`rounded-lg border border-[var(--border-strong)] px-4 py-2.5 text-sm text-[var(--text)] transition-colors hover:bg-[var(--accent-soft)] ${focusStyle}`}
        >
          {t(firstRun ? 'quickStart.skip' : 'quickStart.back')}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('integrations')}
          className={`rounded-lg bg-gradient-to-br from-accent to-accent2 px-5 py-2.5 text-sm font-semibold text-white ${focusStyle}`}
        >
          {t('quickStart.start')}
        </button>
      </div>
    </section>
  );
}
