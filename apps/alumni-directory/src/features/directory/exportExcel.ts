import i18next from 'i18next';
import type { AlumnusDirectoryRecord, MobilityRecord } from '../../backend/backend';
import ar from '../../locales/ar.json';
import en from '../../locales/en.json';
import { countryName } from '../import/countries';
import type { DirectoryFilterState } from './types';

type ExportLanguage = 'ar' | 'en';

// The export runs outside React (and in tests, outside a browser), so it keeps its own
// translator built from the same locale files as the screens: one source for every word.
const exportI18n = i18next.createInstance();
void exportI18n.init({
  resources: { ar: { translation: ar }, en: { translation: en } },
  fallbackLng: 'en',
  initAsync: false,
  interpolation: { escapeValue: false },
});

function translator(language: ExportLanguage) {
  return exportI18n.getFixedT(language);
}

export interface ExportColumn {
  id: keyof FlattenedExportRow;
  width: number;
}

export const EXPORT_COLUMNS: ExportColumn[] = [
  { id: 'full_name_ar', width: 22 },
  { id: 'full_name_en', width: 22 },
  { id: 'email', width: 26 },
  { id: 'phone', width: 16 },
  { id: 'gender', width: 12 },
  { id: 'home_university', width: 30 },
  { id: 'field_of_study', width: 22 },
  { id: 'current_job_title', width: 20 },
  { id: 'current_organization', width: 22 },
  { id: 'current_country', width: 16 },
  { id: 'linkedin_url', width: 26 },
  { id: 'visibility', width: 16 },
  { id: 'verified', width: 12 },
  { id: 'mobility_index', width: 14 },
  { id: 'program', width: 22 },
  { id: 'level', width: 14 },
  { id: 'host_country_code', width: 16 },
  { id: 'host_country_name', width: 20 },
  { id: 'host_institution', width: 30 },
  { id: 'academic_year', width: 16 },
  { id: 'start_date', width: 14 },
  { id: 'end_date', width: 14 },
];

/** Column headers in the export's language, in column order. */
export function exportHeaders(language: ExportLanguage): string[] {
  const t = translator(language);
  return EXPORT_COLUMNS.map((col) => t(`directory.export.columns.${col.id}`));
}

export interface FlattenedExportRow {
  full_name_ar: string;
  full_name_en: string;
  email: string;
  phone: string;
  gender: string;
  home_university: string;
  field_of_study: string;
  current_job_title: string;
  current_organization: string;
  current_country: string;
  linkedin_url: string;
  visibility: string;
  verified: string;
  mobility_index: string;
  program: string;
  level: string;
  host_country_code: string;
  host_country_name: string;
  host_institution: string;
  academic_year: string;
  start_date: string;
  end_date: string;
}

export function isMobilityMatchingFilter(
  mobility: MobilityRecord,
  filters: Pick<DirectoryFilterState, 'hostCountry' | 'hostInstitution' | 'program' | 'level' | 'academicYear'>,
): boolean {
  if (filters.hostCountry && mobility.host_country.toUpperCase() !== filters.hostCountry.toUpperCase()) {
    return false;
  }
  if (filters.hostInstitution && mobility.host_institution.toLowerCase() !== filters.hostInstitution.toLowerCase()) {
    return false;
  }
  if (filters.program && mobility.program !== filters.program) {
    return false;
  }
  if (filters.level && mobility.level !== filters.level) {
    return false;
  }
  if (filters.academicYear && mobility.academic_year !== filters.academicYear) {
    return false;
  }
  return true;
}

export function prepareExportRows(
  alumni: AlumnusDirectoryRecord[],
  filters: DirectoryFilterState,
  language: ExportLanguage,
): FlattenedExportRow[] {
  const t = translator(language);
  const hasMobilityFilter = Boolean(
    filters.hostCountry ||
      filters.hostInstitution ||
      filters.program ||
      filters.level ||
      filters.academicYear,
  );

  const rows: FlattenedExportRow[] = [];

  for (const alumnus of alumni) {
    const uniName = alumnus.home_university
      ? language === 'ar' && alumnus.home_university.name_ar
        ? alumnus.home_university.name_ar
        : alumnus.home_university.name_en
      : '';

    const verifiedText = t(alumnus.verified ? 'directory.table.verified' : 'directory.table.unverified');
    const genderText = alumnus.gender
      ? t(`directory.genders.${alumnus.gender}`, { defaultValue: alumnus.gender })
      : '';
    const visibilityText = t(`directory.visibility.${alumnus.visibility}`, { defaultValue: alumnus.visibility });

    const currentCountryText = alumnus.current_country
      ? countryName(alumnus.current_country, language)
      : '';

    const baseData = {
      full_name_ar: alumnus.full_name_ar || '',
      full_name_en: alumnus.full_name_en || '',
      email: alumnus.email || '',
      phone: alumnus.phone || '',
      gender: genderText,
      home_university: uniName,
      field_of_study: alumnus.field_of_study || '',
      current_job_title: alumnus.current_job_title || '',
      current_organization: alumnus.current_organization || '',
      current_country: currentCountryText,
      linkedin_url: alumnus.linkedin_url || '',
      visibility: visibilityText,
      verified: verifiedText,
    };

    // Determine which mobilities to export
    const candidateMobilities = hasMobilityFilter
      ? alumnus.mobilities.filter((m) => isMobilityMatchingFilter(m, filters))
      : alumnus.mobilities;

    if (candidateMobilities.length === 0) {
      // If no mobility filters were active, preserve alumnus with 0 mobilities as a single row
      if (!hasMobilityFilter) {
        rows.push({
          ...baseData,
          mobility_index: t('directory.export.noMobility'),
          program: '',
          level: '',
          host_country_code: '',
          host_country_name: '',
          host_institution: '',
          academic_year: '',
          start_date: '',
          end_date: '',
        });
      }
    } else {
      const totalCount = candidateMobilities.length;
      candidateMobilities.forEach((m, idx) => {
        const indexText = `${idx + 1} / ${totalCount}`;
        const hostCountryLocalized = countryName(m.host_country, language);

        rows.push({
          ...baseData,
          mobility_index: indexText,
          program: t(`directory.programs.${m.program}`, { defaultValue: m.program }),
          level: m.level ? t(`directory.levels.${m.level}`, { defaultValue: m.level }) : '',
          host_country_code: m.host_country,
          host_country_name: hostCountryLocalized,
          host_institution: m.host_institution,
          academic_year: m.academic_year || '',
          start_date: m.start_date || '',
          end_date: m.end_date || '',
        });
      });
    }
  }

  return rows;
}

export async function buildDirectoryExcel(
  alumni: AlumnusDirectoryRecord[],
  filters: DirectoryFilterState,
  language: ExportLanguage,
): Promise<Blob> {
  const t = translator(language);
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MobilityBridge NEO';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(t('directory.export.sheetName'), {
    views: [
      {
        rightToLeft: language === 'ar',
        state: 'frozen',
        ySplit: 1,
      },
    ],
  });

  // Headers
  worksheet.addRow(exportHeaders(language));

  // Style header row: Olive background (#4F6B3A), white bold text
  const headerRow = worksheet.getRow(1);
  headerRow.height = 24;
  headerRow.font = {
    name: 'Calibri',
    size: 11,
    bold: true,
    color: { argb: 'FFFFFFFF' },
  };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F6B3A' }, // Olive brand color
  };
  headerRow.alignment = {
    vertical: 'middle',
    horizontal: language === 'ar' ? 'right' : 'left',
  };

  // Populate data rows
  const dataRows = prepareExportRows(alumni, filters, language);
  for (const row of dataRows) {
    const values = EXPORT_COLUMNS.map((col) => row[col.id]);
    const addedRow = worksheet.addRow(values);
    addedRow.alignment = {
      vertical: 'middle',
      horizontal: language === 'ar' ? 'right' : 'left',
    };
  }

  // Set column widths and autofilter
  EXPORT_COLUMNS.forEach((col, idx) => {
    worksheet.getColumn(idx + 1).width = col.width;
  });

  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: EXPORT_COLUMNS.length },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

export function generateExportFilename(language: ExportLanguage): string {
  const date = new Date().toISOString().slice(0, 10);
  return translator(language)('directory.export.fileName', { date });
}

export async function exportAlumniToExcel(
  alumni: AlumnusDirectoryRecord[],
  filters: DirectoryFilterState,
  language: ExportLanguage,
): Promise<void> {
  const blob = await buildDirectoryExcel(alumni, filters, language);
  const filename = generateExportFilename(language);

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
