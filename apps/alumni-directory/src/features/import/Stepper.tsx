import { useTranslation } from 'react-i18next';

export const STEPS = ['upload', 'map', 'review', 'done'] as const;
export type Step = (typeof STEPS)[number];

/** The import really is a sequence, so its steps are numbered. */
export default function Stepper({ current }: { current: Step }) {
  const { t } = useTranslation();
  const currentIndex = STEPS.indexOf(current);
  return (
    <ol className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm" aria-label={t('import.steps.label')}>
      {STEPS.map((step, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'todo';
        return (
          <li key={step} className="flex items-center gap-2" aria-current={state === 'current' ? 'step' : undefined}>
            <span
              className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
                state === 'current'
                  ? 'bg-olive text-white'
                  : state === 'done'
                    ? 'bg-olive-tint text-olive'
                    : 'border bg-white text-muted'
              }`}
            >
              {state === 'done' ? '✓' : index + 1}
            </span>
            <span className={state === 'current' ? 'font-semibold' : 'text-muted'}>{t(`import.steps.${step}`)}</span>
          </li>
        );
      })}
    </ol>
  );
}
