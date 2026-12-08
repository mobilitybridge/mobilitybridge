export interface UniversityName {
  id: number;
  name_en: string;
  name_ar: string | null;
}

/**
 * Dropdown options for home institutions, in the page's language and sorted by the name shown.
 * The backend returns them in English order, which reads as random once 56 names show in Arabic.
 */
export function universityOptions(universities: UniversityName[], language: 'ar' | 'en'): { id: number; label: string }[] {
  const collator = new Intl.Collator(language);
  return universities
    .map((u) => ({ id: u.id, label: language === 'ar' && u.name_ar ? u.name_ar : u.name_en }))
    .sort((a, b) => collator.compare(a.label, b.label));
}
