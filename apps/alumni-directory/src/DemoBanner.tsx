import { useTranslation } from 'react-i18next';
import { isDemo } from './backend';

/** Says plainly that nothing here is real or saved, so no one mistakes the demo for live data. */
export default function DemoBanner() {
  const { t } = useTranslation();
  if (!isDemo) return null;
  return (
    <p role="note" className="bg-decide-tint px-6 py-2 text-center text-sm text-ink">
      {t('demo.banner')}
    </p>
  );
}
