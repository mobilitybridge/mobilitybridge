import { useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { buildTemplate } from './template';

export default function PickStep({ onFile, busy }: { onFile: (file: File) => void; busy: boolean }) {
  const { t, i18n } = useTranslation();
  const [dragging, setDragging] = useState(false);

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFile(file);
  }

  async function downloadTemplate() {
    const language = i18n.language === 'ar' ? 'ar' : 'en';
    const blob = await buildTemplate(language, t('import.pick.readMe'));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = t('import.pick.templateFile');
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="space-y-4">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          dragging ? 'border-olive bg-olive-tint' : 'bg-white hover:border-olive'
        }`}
      >
        <svg aria-hidden="true" viewBox="0 0 48 48" className="size-12 text-olive" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 6h14l10 10v26H14z" strokeLinejoin="round" />
          <path d="M28 6v10h10" strokeLinejoin="round" />
          <path d="M19 26h14M19 32h14M19 38h8" strokeLinecap="round" />
        </svg>
        <span className="text-base font-semibold">{busy ? t('import.pick.reading') : t('import.pick.label')}</span>
        <span className="text-sm text-muted">{t('import.pick.hint')}</span>
        <span className="btn-primary mt-2">{t('import.pick.choose')}</span>
        <input
          type="file"
          accept=".xlsx,.csv"
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = '';
          }}
        />
      </label>
      <p className="text-sm text-muted">
        <button type="button" className="font-medium text-olive underline underline-offset-4" onClick={() => void downloadTemplate()}>
          {t('import.pick.template')}
        </button>{' '}
        {t('import.pick.templateHint')}
      </p>
    </div>
  );
}
