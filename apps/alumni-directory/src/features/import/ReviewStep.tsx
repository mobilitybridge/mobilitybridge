import { useTranslation } from 'react-i18next';
import type { RowIssue } from './buildRecords';
import { countryName } from './countries';
import { summarize, type Action, type Decision } from './dedupe';
import type { UniversityRef } from './normalize';

type Group = 'decide' | 'same' | 'new';

const GROUP_STYLE: Record<Group, { bar: string; dot: string; tint: string; text: string }> = {
  decide: { bar: 'bg-decide-bar', dot: 'bg-decide-bar', tint: 'bg-decide-tint', text: 'text-decide' },
  same: { bar: 'bg-same', dot: 'bg-same', tint: 'bg-same-tint', text: 'text-same' },
  new: { bar: 'bg-olive', dot: 'bg-olive', tint: 'bg-olive-tint', text: 'text-olive' },
};

const groupOf = (d: Decision): Group => (d.match?.kind === 'name' ? 'decide' : d.match?.kind === 'email' ? 'same' : 'new');

export default function ReviewStep(props: {
  decisions: Decision[];
  errors: RowIssue[];
  warningCount: number;
  universities: UniversityRef[];
  existingCount: number;
  onChange: (decisions: Decision[]) => void;
  onBack: () => void;
  onSave: () => void;
  busy: boolean;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const summary = summarize(props.decisions);
  const toSave = props.decisions.filter((d) => d.action !== 'skip').length;

  const segments = [
    { key: 'new', count: summary.newPeople, label: t('import.review.new'), color: 'bg-olive' },
    { key: 'same', count: summary.sameEmail, label: t('import.review.sameEmail'), color: 'bg-same' },
    { key: 'decide', count: summary.possibleDuplicates, label: t('import.review.possible'), color: 'bg-decide-bar' },
    { key: 'error', count: props.errors.length, label: t('import.review.errors'), color: 'bg-error' },
  ];
  const total = segments.reduce((sum, s) => sum + s.count, 0) || 1;

  const setAction = (index: number, action: Action) =>
    props.onChange(props.decisions.map((d, i) => (i === index ? { ...d, action } : d)));

  const universityName = (id: number | null) => {
    const u = props.universities.find((x) => x.id === id);
    return u ? (language === 'ar' && u.name_ar ? u.name_ar : u.name_en) : t('import.review.unknownUniversity');
  };
  const nameOf = (p: { full_name_ar: string | null; full_name_en: string | null }) =>
    (language === 'ar' ? p.full_name_ar ?? p.full_name_en : p.full_name_en ?? p.full_name_ar) ?? '';

  const groups: Group[] = ['decide', 'same', 'new'];

  return (
    <div className="space-y-8" data-testid="review">
      <section aria-labelledby="triage-title" className="space-y-3">
        <h2 id="triage-title" className="text-lg font-semibold">
          {t('import.review.triageTitle', { count: total })}
        </h2>
        <div className="flex h-4 overflow-hidden rounded-full bg-line" aria-hidden="true">
          {segments.map((s) =>
            s.count ? <div key={s.key} className={s.color} style={{ width: `${(s.count / total) * 100}%` }} /> : null,
          )}
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {segments.map((s) => (
            <div key={s.key} className="flex items-baseline gap-2" data-testid="stat">
              <span className={`size-2.5 shrink-0 rounded-full ${s.color}`} aria-hidden="true" />
              <dd className="text-2xl font-semibold tabular-nums">{s.count}</dd>
              <dt className="text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="text-sm text-muted">
          {t('import.review.comparedWith', { count: props.existingCount })}{' '}
          {props.warningCount > 0 && t('import.review.warnings', { count: props.warningCount })}
        </p>
      </section>

      {groups.map((group) => {
        const rows = props.decisions.map((d, index) => ({ d, index })).filter(({ d }) => groupOf(d) === group);
        if (rows.length === 0) return null;
        const style = GROUP_STYLE[group];
        return (
          <section key={group} className="space-y-2" aria-labelledby={`group-${group}`}>
            <div>
              <h3 id={`group-${group}`} className="flex items-center gap-2 font-semibold">
                <span className={`size-2.5 rounded-full ${style.dot}`} aria-hidden="true" />
                {t(`import.review.groups.${group}.title`)}
                <span className="text-muted">({rows.length})</span>
              </h3>
              <p className="text-sm text-muted">{t(`import.review.groups.${group}.hint`)}</p>
            </div>
            <div className="overflow-x-auto rounded-xl border bg-white">
              <table className="w-full text-sm">
                <thead className="bg-paper text-muted">
                  <tr>
                    <th className="px-4 py-2.5 text-start font-medium">{t('import.review.person')}</th>
                    <th className="px-4 py-2.5 text-start font-medium">{t('import.review.trips')}</th>
                    {group !== 'new' && <th className="px-4 py-2.5 text-start font-medium">{t('import.review.existing')}</th>}
                    <th className="px-4 py-2.5 text-start font-medium">{t('import.review.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ d, index }) => (
                    <tr
                      key={index}
                      className={`border-t align-top ${group === 'decide' ? style.tint : ''}`}
                      data-testid={group === 'decide' ? 'row-name' : undefined}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{nameOf(d.person.alumni)}</div>
                        <div className="text-muted">{universityName(d.person.alumni.home_university_id)}</div>
                        {d.person.alumni.email && (
                          <div className="text-muted">
                            <bdi>{d.person.alumni.email}</bdi>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <ul className="space-y-0.5">
                          {d.person.mobilities.map((m, i) => (
                            <li key={i}>
                              {countryName(m.host_country, language)}
                              {m.academic_year && <span className="text-muted"> {m.academic_year}</span>}
                            </li>
                          ))}
                        </ul>
                      </td>
                      {group !== 'new' && d.match && (
                        <td className="px-4 py-3">
                          <div className={`font-medium ${style.text}`}>{nameOf(d.match.existing)}</div>
                          <div className="text-muted">{universityName(d.match.existing.home_university_id)}</div>
                          {d.match.existing.email && (
                            <div className="text-muted">
                              <bdi>{d.match.existing.email}</bdi>
                            </div>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <select
                          aria-label={t('import.review.action')}
                          className="field w-auto py-1.5"
                          value={d.action}
                          onChange={(e) => setAction(index, e.target.value as Action)}
                        >
                          {d.match && <option value="merge">{t('import.review.actions.merge')}</option>}
                          <option value="insert">
                            {t(d.match ? 'import.review.actions.insertFlagged' : 'import.review.actions.insert')}
                          </option>
                          <option value="skip">{t('import.review.actions.skip')}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      {props.errors.length > 0 && (
        <section className="space-y-2" aria-labelledby="group-errors">
          <div>
            <h3 id="group-errors" className="flex items-center gap-2 font-semibold">
              <span className="size-2.5 rounded-full bg-error" aria-hidden="true" />
              {t('import.review.errorsTitle')}
              <span className="text-muted">({props.errors.length})</span>
            </h3>
            <p className="text-sm text-muted">{t('import.review.errorsHint')}</p>
          </div>
          <ul className="space-y-1 rounded-xl border bg-white px-4 py-3 text-sm">
            {props.errors.map((e, i) => (
              <li key={i}>
                <span className="font-medium">{t('import.review.row', { row: e.row })}</span>: {t(`issues.${e.code}`)}
                {e.value ? <span className="text-muted" dir="auto"> ({e.value})</span> : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sticky bottom-0 -mx-6 flex items-center gap-2 border-t bg-paper/95 px-6 py-4 backdrop-blur">
        <button className="btn-primary" disabled={props.busy || toSave === 0} onClick={props.onSave} data-testid="save">
          {props.busy ? t('import.review.saving') : t('import.review.save', { count: toSave })}
        </button>
        <button className="btn-quiet" onClick={props.onBack}>
          {t('common.back')}
        </button>
      </div>
    </div>
  );
}
