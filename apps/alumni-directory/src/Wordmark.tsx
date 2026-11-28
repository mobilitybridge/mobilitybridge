import { useTranslation } from 'react-i18next';

/** An olive sprig: the product's mark. Original drawing, not the Erasmus+ or EU logo. */
export function OliveMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M6 27C12 21 17 13 26 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="11" cy="17" rx="2.6" ry="5.5" transform="rotate(-50 11 17)" fill="currentColor" opacity="0.85" />
      <ellipse cx="18" cy="17.5" rx="2.4" ry="5" transform="rotate(35 18 17.5)" fill="currentColor" opacity="0.6" />
      <ellipse cx="18.5" cy="9.5" rx="2.4" ry="5" transform="rotate(-48 18.5 9.5)" fill="currentColor" opacity="0.85" />
      <ellipse cx="25.5" cy="11" rx="2" ry="4.2" transform="rotate(40 25.5 11)" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

export default function Wordmark() {
  const { t } = useTranslation();
  return (
    <span className="flex items-center gap-2.5">
      <OliveMark className="size-8 text-olive" />
      <span className="leading-tight">
        <span className="block font-semibold">{t('app.title')}</span>
        <span className="block text-xs text-muted">{t('app.org')}</span>
      </span>
    </span>
  );
}
