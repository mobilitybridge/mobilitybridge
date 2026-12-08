import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import LanguageSwitch from '../../LanguageSwitch';
import { backend } from '../../backend';
import type { AlumniFormSubmission, AlumniFormMobility } from '../../backend/backend';
import { COUNTRIES } from '../import/countries';

type AlumniMobilityInput = Omit<AlumniFormMobility, 'level' | 'academic_year' | 'start_date' | 'end_date'> & {
  level: NonNullable<AlumniFormMobility['level']> | '';
  academic_year: string;
  start_date: string;
  end_date: string;
};
type AlumniFormInput = Omit<AlumniFormSubmission, 'full_name_ar' | 'full_name_en' | 'phone' | 'gender' | 'field_of_study' | 'current_job_title' | 'current_organization' | 'current_country' | 'linkedin_url' | 'story' | 'mobilities'> & {
  full_name_ar: string;
  full_name_en: string;
  phone: string;
  gender: 'female' | 'male' | '';
  field_of_study: string;
  current_job_title: string;
  current_organization: string;
  current_country: string;
  linkedin_url: string;
  story: string;
  mobilities: AlumniMobilityInput[];
};

const emptyMobility = (): AlumniMobilityInput => ({
  program: 'credit_mobility', level: '', host_country: '', host_institution: '', academic_year: '', start_date: '', end_date: '',
});

const emptyForm = (): AlumniFormInput => ({
  full_name_ar: '', full_name_en: '', email: '', phone: '', gender: '', home_university_id: null, field_of_study: '',
  current_job_title: '', current_organization: '', current_country: '', linkedin_url: '', story: '', consent: true,
  visibility: 'neo_only', mobilities: [emptyMobility()],
});

export default function AlumniFormPage() {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState(emptyForm);
  const [universities, setUniversities] = useState<{ id: number; name_en: string; name_ar: string | null }[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const rtl = i18n.language === 'ar';

  useEffect(() => {
    backend.listUniversities().then(setUniversities).catch(() => setLoadError(true));
  }, []);

  function setField<K extends keyof AlumniFormInput>(key: K, value: AlumniFormInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setMobility(index: number, key: keyof AlumniMobilityInput, value: string) {
    setForm((current) => ({
      ...current,
      mobilities: current.mobilities.map((mobility, i) => i === index ? { ...mobility, [key]: value } : mobility),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(false);
    try {
      const submission: AlumniFormSubmission = {
        ...form,
        full_name_ar: form.full_name_ar.trim() || null,
        full_name_en: form.full_name_en.trim() || null,
        phone: form.phone.trim() || null,
        gender: form.gender || null,
        field_of_study: form.field_of_study.trim() || null,
        current_job_title: form.current_job_title.trim() || null,
        current_organization: form.current_organization.trim() || null,
        current_country: form.current_country || null,
        linkedin_url: form.linkedin_url.trim() || null,
        story: form.story.trim() || null,
        mobilities: form.mobilities.map((mobility): AlumniFormMobility => ({
          ...mobility,
          level: mobility.level || null,
          academic_year: mobility.academic_year || null,
          start_date: mobility.start_date || null,
          end_date: mobility.end_date || null,
        })),
      };
      await backend.submitAlumniForm(submission);
      setSubmitted(true);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = 'field min-h-11';
  const labelClass = 'block space-y-1.5 text-sm font-medium';

  if (submitted) return (
    <main className="min-h-screen bg-paper px-4 py-8 sm:px-6 sm:py-14">
      <section className="mx-auto max-w-2xl rounded-2xl border bg-white p-6 text-center shadow-sm sm:p-10" role="status">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-olive-tint text-2xl text-olive" aria-hidden="true">✓</div>
        <h1 className="text-2xl font-semibold">{t('alumniForm.successTitle')}</h1>
        <p className="mt-3 leading-7 text-muted">{t('alumniForm.successBody')}</p>
        <button className="btn-primary mt-7" onClick={() => { setForm(emptyForm()); setSubmitted(false); }}>{t('alumniForm.submitAnother')}</button>
      </section>
    </main>
  );

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-olive">{t('app.org')}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{t('app.title')}</p>
          </div>
          <LanguageSwitch />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10">
        <div className="mb-6 max-w-3xl sm:mb-8">
          <p className="text-sm font-medium text-olive">{t('alumniForm.eyebrow')}</p>
          <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">{t('alumniForm.title')}</h1>
          <p className="mt-3 leading-7 text-muted">{t('alumniForm.intro')}</p>
        </div>

        {loadError && <p className="mb-5 rounded-lg bg-error-tint p-3 text-sm text-error" role="alert">{t('alumniForm.universitiesError')}</p>}
        <form onSubmit={submit} className="space-y-5">
          <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-7" aria-labelledby="personal-heading">
            <h2 id="personal-heading" className="mb-5 text-lg font-semibold">{t('alumniForm.personalHeading')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>{t('fields.full_name_ar')}<input className={inputClass} required={!form.full_name_en.trim()} value={form.full_name_ar} onChange={(e) => setField('full_name_ar', e.target.value)} autoComplete="name" /></label>
              <label className={labelClass}>{t('fields.full_name_en')}<input className={inputClass} required={!form.full_name_ar.trim()} value={form.full_name_en} onChange={(e) => setField('full_name_en', e.target.value)} autoComplete="name" /></label>
              <label className={labelClass}>{t('fields.email')}<input className={inputClass} type="email" dir="ltr" required autoComplete="email" value={form.email} onChange={(e) => setField('email', e.target.value)} /></label>
              <label className={labelClass}>{t('fields.phone')}<input className={inputClass} type="tel" dir="ltr" autoComplete="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} /></label>
              <label className={labelClass}>{t('fields.gender')}<select className={inputClass} value={form.gender} onChange={(e) => setField('gender', e.target.value as AlumniFormInput['gender'])}><option value="">{t('alumniForm.choose')}</option><option value="female">{t('alumniForm.female')}</option><option value="male">{t('alumniForm.male')}</option></select></label>
              <label className={labelClass}>{t('fields.home_university')}<select className={inputClass} value={form.home_university_id ?? ''} onChange={(e) => setField('home_university_id', e.target.value ? Number(e.target.value) : null)}><option value="">{t('alumniForm.choose')}</option>{universities.map((university) => <option key={university.id} value={university.id}>{rtl ? university.name_ar || university.name_en : university.name_en}</option>)}</select></label>
              <label className={labelClass}>{t('fields.field_of_study')}<input className={inputClass} value={form.field_of_study} onChange={(e) => setField('field_of_study', e.target.value)} /></label>
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-7" aria-labelledby="mobility-heading">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div><h2 id="mobility-heading" className="text-lg font-semibold">{t('alumniForm.mobilityHeading')}</h2><p className="mt-1 text-sm text-muted">{t('alumniForm.mobilityHint')}</p></div>
              <button type="button" className="btn-quiet min-h-10" onClick={() => setForm((current) => ({ ...current, mobilities: [...current.mobilities, emptyMobility()] }))}>＋ {t('alumniForm.addMobility')}</button>
            </div>
            <div className="space-y-4">
              {form.mobilities.map((mobility, index) => <fieldset key={index} className="rounded-xl border bg-paper/60 p-4 sm:p-5">
                <legend className="px-2 text-sm font-semibold">{t('alumniForm.mobilityNumber', { count: index + 1 })}</legend>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label className={labelClass}>{t('fields.program')}<select className={inputClass} value={mobility.program} onChange={(e) => setMobility(index, 'program', e.target.value)}><option value="credit_mobility">{t('alumniForm.program.credit_mobility')}</option><option value="erasmus_mundus">{t('alumniForm.program.erasmus_mundus')}</option><option value="staff_mobility">{t('alumniForm.program.staff_mobility')}</option><option value="other">{t('alumniForm.program.other')}</option></select></label>
                  <label className={labelClass}>{t('fields.level')}<select className={inputClass} value={mobility.level} onChange={(e) => setMobility(index, 'level', e.target.value)}><option value="">{t('alumniForm.choose')}</option><option value="bachelor">{t('alumniForm.level.bachelor')}</option><option value="master">{t('alumniForm.level.master')}</option><option value="phd">{t('alumniForm.level.phd')}</option><option value="staff">{t('alumniForm.level.staff')}</option></select></label>
                  <label className={labelClass}>{t('fields.host_country')}<select className={inputClass} required value={mobility.host_country} onChange={(e) => setMobility(index, 'host_country', e.target.value)}><option value="">{t('alumniForm.choose')}</option>{COUNTRIES.map((country) => <option key={country.code} value={country.code}>{rtl ? country.ar : country.en}</option>)}</select></label>
                  <label className={`${labelClass} sm:col-span-2 lg:col-span-1`}>{t('fields.host_institution')}<input className={inputClass} required value={mobility.host_institution} onChange={(e) => setMobility(index, 'host_institution', e.target.value)} /></label>
                  <label className={labelClass}>{t('fields.academic_year')}<input className={inputClass} inputMode="numeric" placeholder="2024/2025" pattern="[0-9]{4}/[0-9]{4}" value={mobility.academic_year} onChange={(e) => setMobility(index, 'academic_year', e.target.value)} /></label>
                  <div className="grid grid-cols-2 gap-3"><label className={labelClass}>{t('fields.start_date')}<input className={inputClass} type="date" value={mobility.start_date} onChange={(e) => setMobility(index, 'start_date', e.target.value)} /></label><label className={labelClass}>{t('fields.end_date')}<input className={inputClass} type="date" min={mobility.start_date || undefined} value={mobility.end_date} onChange={(e) => setMobility(index, 'end_date', e.target.value)} /></label></div>
                </div>
                {form.mobilities.length > 1 && <button type="button" className="mt-4 min-h-10 px-2 text-sm text-error underline underline-offset-4" onClick={() => setForm((current) => ({ ...current, mobilities: current.mobilities.filter((_, i) => i !== index) }))}>{t('alumniForm.removeMobility')}</button>}
              </fieldset>)}
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-7" aria-labelledby="current-heading">
            <h2 id="current-heading" className="mb-5 text-lg font-semibold">{t('alumniForm.currentHeading')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>{t('fields.current_job_title')}<input className={inputClass} value={form.current_job_title} onChange={(e) => setField('current_job_title', e.target.value)} /></label>
              <label className={labelClass}>{t('fields.current_organization')}<input className={inputClass} value={form.current_organization} onChange={(e) => setField('current_organization', e.target.value)} /></label>
              <label className={labelClass}>{t('alumniForm.currentCountry')}<select className={inputClass} value={form.current_country} onChange={(e) => setField('current_country', e.target.value)}><option value="">{t('alumniForm.choose')}</option>{COUNTRIES.map((country) => <option key={country.code} value={country.code}>{rtl ? country.ar : country.en}</option>)}</select></label>
              <label className={labelClass}>{t('fields.linkedin_url')}<input className={inputClass} type="url" dir="ltr" placeholder="https://www.linkedin.com/in/…" value={form.linkedin_url} onChange={(e) => setField('linkedin_url', e.target.value)} /></label>
              <label className={`${labelClass} sm:col-span-2`}>{t('alumniForm.story')}<textarea className={`${inputClass} min-h-28 resize-y`} value={form.story} onChange={(e) => setField('story', e.target.value)} /></label>
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-4 shadow-sm sm:p-7" aria-labelledby="consent-heading">
            <h2 id="consent-heading" className="mb-4 text-lg font-semibold">{t('alumniForm.consentHeading')}</h2>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-olive-tint p-4 text-sm leading-6"><input className="mt-1 size-4 shrink-0 accent-olive" type="checkbox" required checked={form.consent} onChange={(e) => setField('consent', e.target.checked)} /><span>{t('alumniForm.consentText')}</span></label>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(['neo_only', 'alumni', 'public'] as const).map((visibility) => <label key={visibility} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm ${form.visibility === visibility ? 'border-olive bg-olive-tint' : 'bg-white'}`}><input type="radio" name="visibility" className="mt-1 accent-olive" checked={form.visibility === visibility} onChange={() => setField('visibility', visibility)} /><span><strong className="block">{t(`alumniForm.visibility.${visibility}.label`)}</strong><span className="mt-1 block text-muted">{t(`alumniForm.visibility.${visibility}.description`)}</span></span></label>)}
            </div>
          </section>

          {submitError && <p className="rounded-lg bg-error-tint p-3 text-sm text-error" role="alert">{t('alumniForm.submitError')}</p>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted">{t('alumniForm.requiredHint')}</p>
            <button type="submit" disabled={submitting} className="btn-primary min-h-12 px-7">{submitting ? t('alumniForm.submitting') : t('alumniForm.submit')}</button>
          </div>
        </form>
      </main>
    </div>
  );
}
