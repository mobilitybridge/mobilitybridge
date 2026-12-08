import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { backend } from '../../backend';
import type { AlumnusDirectoryRecord } from '../../backend/backend';
import { COUNTRIES } from '../import/countries';

type IconName = 'journeys' | 'countries' | 'meetings' | 'rating' | 'mail' | 'phone' | 'work' | 'pin' | 'arrow';

function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    journeys: <><path d="M3 7.5h18M5 7.5v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10"/><path d="m8 7.5 1.5-3h5L16 7.5M9 12h6"/></>,
    countries: <><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></>,
    meetings: <><path d="M8 10h8M8 14h5"/><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2v-5.5A7.5 7.5 0 1 1 20 11.5Z"/></>,
    rating: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    phone: <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4 15h2"/>,
    work: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  };

  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function MetricCard({ icon, label, value, note }: { icon: IconName; label: string; value: string | number; note?: string }) {
  return <article className="rounded-2xl border bg-white p-4 shadow-sm sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-olive-tint text-olive"><Icon name={icon} /></span>
      <span className="text-2xl font-semibold tabular-nums text-ink">{value}</span>
    </div>
    <h2 className="mt-4 text-sm font-semibold">{label}</h2>
    {note && <p className="mt-1 text-xs leading-5 text-muted">{note}</p>}
  </article>;
}

export default function AlumnusProfilePage() {
  const { t, i18n } = useTranslation();
  const { id = '' } = useParams();
  const [profile, setProfile] = useState<AlumnusDirectoryRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const rtl = i18n.language === 'ar';

  useEffect(() => {
    let active = true;
    backend.getAlumnus(id).then((value) => { if (active) setProfile(value); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <p className="text-muted" role="status">{t('common.loading')}</p>;
  if (failed || !profile) return <section className="rounded-xl border bg-white p-6"><h1 className="text-xl font-semibold">{t('profile.notFound')}</h1><Link className="mt-4 inline-block text-olive underline" to="/admin">{t('common.back')}</Link></section>;

  const countryName = (code: string) => {
    const country = COUNTRIES.find((entry) => entry.code === code);
    return country ? (rtl ? country.ar : country.en) : code;
  };
  const name = (rtl ? profile.full_name_ar || profile.full_name_en : profile.full_name_en || profile.full_name_ar) ?? t('profile.unnamed');
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('');
  const university = rtl ? profile.home_university?.name_ar || profile.home_university?.name_en : profile.home_university?.name_en || profile.home_university?.name_ar;
  const destinations = new Set(profile.mobilities.map((mobility) => mobility.host_country)).size;
  const details = [
    { icon: 'mail' as const, label: t('fields.email'), value: profile.email, href: profile.email ? `mailto:${profile.email}` : undefined },
    { icon: 'phone' as const, label: t('fields.phone'), value: profile.phone, href: profile.phone ? `tel:${profile.phone}` : undefined },
    { icon: 'work' as const, label: t('profile.currentRole'), value: [profile.current_job_title, profile.current_organization].filter(Boolean).join(' · ') },
    { icon: 'pin' as const, label: t('alumniForm.currentCountry'), value: profile.current_country ? countryName(profile.current_country) : null },
  ].filter((item) => item.value);

  return <div className="space-y-6 pb-8">
    <Link to="/admin" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-olive underline underline-offset-4">
      {rtl && <Icon name="arrow" className="size-4 rotate-180" />}{t('common.back')}{!rtl && <Icon name="arrow" className="size-4" />}
    </Link>

    <section className="overflow-hidden rounded-3xl border bg-white shadow-sm">
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-[#263d2b] via-[#4f6b3a] to-[#a7a66a] sm:h-44">
        <div aria-hidden="true" className="absolute -end-12 -top-28 size-72 rounded-full border border-white/15" />
        <div aria-hidden="true" className="absolute end-14 -top-24 size-64 rounded-full border border-white/15" />
        <div aria-hidden="true" className="absolute bottom-0 start-0 h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <span className="absolute bottom-4 end-5 rounded-full border border-white/20 bg-black/10 px-3 py-1 text-xs text-white/90 backdrop-blur-sm">{t('profile.eyebrow')}</span>
      </div>
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <div className="-mt-12 flex size-24 shrink-0 items-center justify-center rounded-3xl border-4 border-white bg-[#e8ecdf] text-3xl font-semibold text-olive shadow-md sm:-mt-14 sm:size-28" role="img" aria-label={t('profile.photoPlaceholder')}>
              {initials || <span className="text-muted">?</span>}
            </div>
            <div className="min-w-0 pt-0 sm:pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h1>
                <span className="rounded-full border border-olive/20 bg-olive-tint px-2.5 py-1 text-xs font-medium text-olive">{t(`alumniForm.visibility.${profile.visibility}.label`)}</span>
              </div>
              <p className="mt-2 text-sm text-muted">{[profile.field_of_study, university].filter(Boolean).join(' · ') || t('profile.noAcademicDetails')}</p>
              {profile.current_country && <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted"><Icon name="pin" className="size-4" />{countryName(profile.current_country)}</p>}
            </div>
          </div>
          {profile.linkedin_url && <a className="btn-quiet min-h-11 w-full sm:mt-1 sm:w-auto" href={profile.linkedin_url} target="_blank" rel="noreferrer">{t('profile.linkedin')}</a>}
        </div>
        <p className="mt-4 text-xs text-muted">{t('profile.photoPlaceholder')}</p>
      </div>
    </section>

    <section aria-label={t('profile.highlights')} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard icon="journeys" label={t('profile.mobilityHeading')} value={profile.mobilities.length} note={t('profile.completedExperiences')} />
      <MetricCard icon="countries" label={t('profile.destinations')} value={destinations} note={t('profile.destinationsNote')} />
      <MetricCard icon="meetings" label={t('profile.mentoringMeetings')} value="—" note={t('profile.pendingMetric')} />
      <MetricCard icon="rating" label={t('profile.averageRating')} value="—" note={t('profile.pendingRating')} />
    </section>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(17rem,.8fr)]">
      <section className="rounded-3xl border bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-end justify-between gap-3 border-b pb-4">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-olive">{t('profile.journeyEyebrow')}</p><h2 className="mt-1 text-xl font-semibold">{t('profile.mobilityHeading')}</h2></div>
          <span className="rounded-full bg-paper px-3 py-1 text-sm text-muted">{t('profile.mobilityCount', { count: profile.mobilities.length })}</span>
        </div>
        {profile.mobilities.length ? <div className="relative mt-5 space-y-4 before:absolute before:bottom-5 before:start-[1.15rem] before:top-5 before:w-px before:bg-line">
          {profile.mobilities.map((mobility, index) => <article key={`${mobility.host_country}-${mobility.host_institution}-${index}`} className="relative flex gap-4">
            <span className="z-10 mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border bg-white text-xs font-semibold text-olive shadow-sm">{index + 1}</span>
            <div className="min-w-0 flex-1 rounded-2xl border bg-paper/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="text-xs font-semibold text-olive">{mobility.academic_year || t('profile.yearNotProvided')}</p><h3 className="mt-1 text-lg font-semibold">{mobility.host_institution}</h3></div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs text-muted"><Icon name="pin" className="size-3.5" />{countryName(mobility.host_country)}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg border bg-white px-2.5 py-1.5 text-xs">{t(`alumniForm.program.${mobility.program}`)}</span>
                {mobility.level && <span className="rounded-lg border bg-white px-2.5 py-1.5 text-xs">{t(`alumniForm.level.${mobility.level}`)}</span>}
                {(mobility.start_date || mobility.end_date) && <span dir="ltr" className="rounded-lg border bg-white px-2.5 py-1.5 text-xs text-muted">{mobility.start_date || '—'} – {mobility.end_date || '—'}</span>}
              </div>
            </div>
          </article>)}
        </div> : <p className="mt-5 rounded-xl bg-paper p-4 text-sm text-muted">{t('profile.noMobilities')}</p>}
      </section>

      <aside className="space-y-6">
        <section className="rounded-3xl border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">{t('profile.contactHeading')}</h2>
          <div className="mt-4 space-y-2">
            {details.length ? details.map((item) => <div key={item.label} className="flex items-start gap-3 rounded-xl bg-paper/70 p-3">
              <span className="mt-0.5 text-olive"><Icon name={item.icon} className="size-4" /></span>
              <div className="min-w-0"><p className="text-xs text-muted">{item.label}</p>{item.href ? <a href={item.href} className="mt-1 block break-all text-sm font-medium text-olive underline underline-offset-2">{item.value}</a> : <p className="mt-1 text-sm font-medium">{item.value}</p>}</div>
            </div>) : <p className="rounded-xl bg-paper p-3 text-sm text-muted">{t('profile.noContactDetails')}</p>}
          </div>
        </section>

        {profile.story && <section className="relative overflow-hidden rounded-3xl border border-[#e3e8dc] bg-[#f0f3eb] p-5 sm:p-6">
          <span aria-hidden="true" className="absolute -end-8 -top-10 size-28 rounded-full border border-olive/10" />
          <p className="relative text-xs font-semibold uppercase tracking-wider text-olive">{t('profile.storyEyebrow')}</p>
          <h2 className="relative mt-1 text-lg font-semibold">{t('alumniForm.story')}</h2>
          <p className="relative mt-3 whitespace-pre-wrap text-sm leading-7 text-muted">{profile.story}</p>
        </section>}
      </aside>
    </div>
  </div>;
}
