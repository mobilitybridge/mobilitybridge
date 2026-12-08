import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { AlumnusDirectoryRecord, MobilityRecord } from '../../backend/backend';
import { safeWebUrl } from '../../lib/safeUrl';
import { countryName } from '../import/countries';

interface AlumnusProfileModalProps {
  alumnus: AlumnusDirectoryRecord | null;
  onClose: () => void;
}

export default function AlumnusProfileModal({ alumnus, onClose }: AlumnusProfileModalProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!alumnus) return;

    previousActiveElementRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusableElements.length === 0) return;
        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousActiveElementRef.current?.focus();
    };
  }, [alumnus, onClose]);

  if (!alumnus) return null;

  const primaryName = (language === 'ar' ? alumnus.full_name_ar || alumnus.full_name_en : alumnus.full_name_en || alumnus.full_name_ar) ?? '—';
  const secondaryName = language === 'ar' ? alumnus.full_name_en : alumnus.full_name_ar;
  const uniName = alumnus.home_university ? (language === 'ar' && alumnus.home_university.name_ar ? alumnus.home_university.name_ar : alumnus.home_university.name_en) : '—';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      data-testid="alumnus-profile-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={modalRef} className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl overflow-y-auto">
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between border-b bg-white px-6 py-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 id="profile-modal-title" className="text-xl font-bold text-ink">
                {primaryName}
              </h2>
              {alumnus.verified ? (
                <span className="inline-flex items-center rounded-full bg-olive-tint px-2.5 py-0.5 text-xs font-semibold text-olive">
                  ✓ {t('directory.table.verified')}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-paper border px-2.5 py-0.5 text-xs font-medium text-muted">
                  {t('directory.table.unverified')}
                </span>
              )}
              {alumnus.possible_duplicate_of && (
                <span className="inline-flex items-center rounded-full bg-decide-tint px-2.5 py-0.5 text-xs font-semibold text-decide">
                  ⚠ {t('directory.table.duplicate')}
                </span>
              )}
            </div>
            {secondaryName && secondaryName !== primaryName && (
              <p className="text-sm text-muted">{secondaryName}</p>
            )}
            <p className="text-xs text-muted">
              {uniName} {alumnus.field_of_study ? `· ${alumnus.field_of_study}` : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link to={`/admin/alumni/${alumnus.id}`} onClick={onClose} className="btn-quiet min-h-10 px-3 text-xs">
              {t('profile.viewFullPage')}
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-muted hover:bg-paper hover:text-ink focus-visible:outline-hidden"
              aria-label={t('directory.profile.close')}
            >
              <span className="text-2xl leading-none">×</span>
            </button>
          </div>
        </div>

        {/* Drawer Body Content */}
        <div className="space-y-6 p-6">
          {/* Possible Duplicate Warning Banner */}
          {alumnus.possible_duplicate_of && (
            <div className="rounded-lg border border-decide-bar/40 bg-decide-tint p-3 text-sm text-decide">
              <div className="font-semibold">{t('directory.profile.duplicateWarning')}</div>
              <div className="text-xs mt-0.5">Reference ID: {alumnus.possible_duplicate_of}</div>
            </div>
          )}

          {/* Section 1: Complete Mobility History */}
          <section aria-labelledby="mobility-history-title" className="space-y-3">
            <h3 id="mobility-history-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
              {t('directory.profile.mobilityHistory')} ({alumnus.mobilities.length})
            </h3>

            {alumnus.mobilities.length === 0 ? (
              <p className="rounded-lg border border-dashed p-4 text-sm text-muted">
                {t('directory.profile.noMobilities')}
              </p>
            ) : (
              <div className="space-y-3">
                {alumnus.mobilities.map((mobility: MobilityRecord, idx: number) => {
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border bg-paper/60 p-4 space-y-2 hover:border-olive/40 transition-colors"
                      data-testid={`profile-mobility-${idx}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="rounded-md bg-olive text-white px-2 py-0.5 text-xs font-medium">
                            {t(`directory.programs.${mobility.program}`, { defaultValue: mobility.program })}
                          </span>
                          {mobility.level && (
                            <span className="rounded-md border bg-white px-2 py-0.5 text-xs font-medium text-ink">
                              {t(`directory.levels.${mobility.level}`, { defaultValue: mobility.level })}
                            </span>
                          )}
                        </div>

                        {mobility.academic_year && (
                          <span className="text-xs font-semibold tabular-nums text-muted">
                            {mobility.academic_year}
                          </span>
                        )}
                      </div>

                      <div className="text-sm font-semibold text-ink">
                        {mobility.host_institution}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <div>
                          <span className="font-medium text-ink">{t('fields.host_country')}:</span>{' '}
                          {countryName(mobility.host_country, language)} ({mobility.host_country})
                        </div>

                        {(mobility.start_date || mobility.end_date) && (
                          <div>
                            <span className="font-medium text-ink">
                              {t('fields.start_date')} - {t('fields.end_date')}:
                            </span>{' '}
                            <bdi>{mobility.start_date || '—'}</bdi>{' '}
                            <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>{' '}
                            <bdi>{mobility.end_date || '—'}</bdi>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Section 2: Contact Information */}
          <section aria-labelledby="contact-info-title" className="space-y-3">
            <h3 id="contact-info-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
              {t('directory.profile.contactInfo')}
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border bg-white p-4 text-sm">
              <div>
                <dt className="text-xs text-muted">{t('fields.email')}</dt>
                <dd className="font-medium text-ink mt-0.5 font-mono text-xs">
                  {alumnus.email ? (
                    <a href={`mailto:${alumnus.email}`} className="text-olive hover:underline">
                      {alumnus.email}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.phone')}</dt>
                <dd className="font-medium text-ink mt-0.5 font-mono text-xs" dir="ltr">
                  {alumnus.phone ? (
                    <a href={`tel:${alumnus.phone}`} className="text-olive hover:underline">
                      {alumnus.phone}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('directory.profile.currentLocation')}</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {alumnus.current_country ? countryName(alumnus.current_country, language) : '—'}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.linkedin_url')}</dt>
                <dd className="font-medium text-ink mt-0.5 truncate">
                  {safeWebUrl(alumnus.linkedin_url) ? (
                    <a
                      href={safeWebUrl(alumnus.linkedin_url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-olive hover:underline inline-flex items-center gap-1"
                    >
                      LinkedIn ↗
                    </a>
                  ) : alumnus.linkedin_url ? (
                    <bdi dir="ltr">{alumnus.linkedin_url}</bdi>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {/* Section 3: Academic & Professional Information */}
          <section aria-labelledby="academic-career-title" className="space-y-3">
            <h3 id="academic-career-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
              {t('directory.profile.academicInfo')}
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border bg-white p-4 text-sm">
              <div>
                <dt className="text-xs text-muted">{t('fields.home_university')}</dt>
                <dd className="font-medium text-ink mt-0.5">{uniName}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.field_of_study')}</dt>
                <dd className="font-medium text-ink mt-0.5">{alumnus.field_of_study || '—'}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.current_job_title')}</dt>
                <dd className="font-medium text-ink mt-0.5">{alumnus.current_job_title || '—'}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.current_organization')}</dt>
                <dd className="font-medium text-ink mt-0.5">{alumnus.current_organization || '—'}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted">{t('fields.gender')}</dt>
                <dd className="font-medium text-ink mt-0.5">
                  {alumnus.gender ? t(`directory.genders.${alumnus.gender}`, { defaultValue: alumnus.gender }) : '—'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Section 4: Story (if any) */}
          {alumnus.story && (
            <section aria-labelledby="story-title" className="space-y-2">
              <h3 id="story-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
                {t('directory.profile.story')}
              </h3>
              <blockquote className="rounded-xl border border-olive/30 bg-olive-tint/40 p-4 text-sm text-ink italic leading-relaxed">
                "{alumnus.story}"
              </blockquote>
            </section>
          )}

          {/* Section 5: Administrative & Consent Governance */}
          <section aria-labelledby="admin-info-title" className="space-y-3">
            <h3 id="admin-info-title" className="text-sm font-semibold uppercase tracking-wider text-muted">
              {t('directory.profile.adminInfo')}
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border bg-paper p-4 text-xs text-muted">
              <div>
                <dt className="font-medium text-ink">{t('directory.profile.visibilityLabel')}</dt>
                <dd className="mt-0.5">{t(`directory.visibility.${alumnus.visibility}`, { defaultValue: alumnus.visibility })}</dd>
              </div>

              <div>
                <dt className="font-medium text-ink">{t('directory.profile.sourceLabel')}</dt>
                <dd className="mt-0.5">
                  {alumnus.source === 'self'
                    ? t('directory.profile.sourceSelf')
                    : t('directory.profile.sourceImport')}
                </dd>
              </div>

              <div>
                <dt className="font-medium text-ink">{t('directory.profile.consentLabel')}</dt>
                <dd className="mt-0.5">
                  {alumnus.consent_given_at
                    ? t('directory.profile.consentGiven', { date: alumnus.consent_given_at.slice(0, 10) })
                    : t('directory.profile.noConsent')}
                </dd>
              </div>

              <div>
                <dt className="font-medium text-ink">{t('directory.profile.createdAtLabel')}</dt>
                <dd className="mt-0.5 font-mono">{alumnus.created_at.slice(0, 10)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
