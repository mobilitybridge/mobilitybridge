import { useTranslation } from 'react-i18next';

// Placeholder route. Owner and scope: see the "Who does what" table in the team plan.
export default function AlumniFormPage() {
  const { t } = useTranslation();
  return (
    <section className="space-y-2 p-6">
      <h1 className="text-2xl font-semibold">{t('alumniForm.title')}</h1>
      <p className="text-muted">{t('common.comingSoon')}</p>
    </section>
  );
}
