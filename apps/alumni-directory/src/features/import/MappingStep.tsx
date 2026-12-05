import { useTranslation } from 'react-i18next';
import { missingRequired, REQUIRED_FIELDS, TARGET_FIELDS, type ColumnMapping } from './columns';
import type { Sheet } from './readSheet';

export default function MappingStep(props: {
  sheet: Sheet;
  fileName: string;
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
  onBack: () => void;
  onNext: () => void;
  busy: boolean;
}) {
  const { t } = useTranslation();
  const missing = missingRequired(props.mapping);
  const found = TARGET_FIELDS.filter((f) => props.mapping[f] !== null).length;
  const sample = (index: number | null) =>
    index === null ? '' : props.sheet.rows.map((row) => row[index]).find((value) => value) ?? '';

  return (
    <div className="space-y-5">
      <div>
        <p className="font-medium" dir="auto">
          {t('import.map.intro', { file: props.fileName, rows: props.sheet.rows.length })}
        </p>
        <p className="text-sm text-muted">{t('import.map.found', { count: found, total: TARGET_FIELDS.length })}</p>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-paper text-muted">
            <tr>
              <th className="px-4 py-2.5 text-start font-medium">{t('import.map.ourField')}</th>
              <th className="px-4 py-2.5 text-start font-medium">{t('import.map.theirColumn')}</th>
              <th className="px-4 py-2.5 text-start font-medium">{t('import.map.example')}</th>
            </tr>
          </thead>
          <tbody>
            {TARGET_FIELDS.map((field) => {
              const mapped = props.mapping[field] !== null;
              return (
                <tr key={field} className="border-t">
                  <td className="px-4 py-2 font-medium">
                    {t(`fields.${field}`)}
                    {REQUIRED_FIELDS.includes(field) && (
                      <span className="ms-2 rounded bg-olive-tint px-1.5 py-0.5 text-xs font-medium text-olive">
                        {t('import.map.required')}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <select
                      aria-label={t(`fields.${field}`)}
                      className={`field py-1.5 ${mapped ? '' : 'text-muted'}`}
                      value={props.mapping[field] ?? ''}
                      onChange={(e) =>
                        props.onChange({ ...props.mapping, [field]: e.target.value === '' ? null : Number(e.target.value) })
                      }
                    >
                      <option value="">{t('import.map.notInSheet')}</option>
                      {props.sheet.headers.map((header, index) => (
                        <option key={index} value={index}>
                          {header || t('import.map.column', { n: index + 1 })}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="max-w-56 truncate px-4 py-2 text-muted" dir="auto">
                    {sample(props.mapping[field])}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {missing.length > 0 && (
        <p className="rounded-md bg-error-tint px-4 py-3 text-sm text-error" role="alert">
          {t('import.map.missing', { fields: missing.map((f) => t(`fields.${f}`)).join(t('common.listSeparator')) })}
        </p>
      )}

      <div className="flex gap-2">
        <button
          className="btn-primary"
          disabled={missing.length > 0 || props.busy}
          onClick={props.onNext}
          data-testid="map-next"
        >
          {props.busy ? t('import.map.checking') : t('import.map.next')}
        </button>
        <button className="btn-quiet" onClick={props.onBack}>
          {t('import.map.otherFile')}
        </button>
      </div>
    </div>
  );
}
