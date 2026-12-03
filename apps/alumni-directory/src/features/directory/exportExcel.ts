import type { AlumnusDirectoryRecord, MobilityRecord } from '../../backend/backend';
import { countryName } from '../import/countries';
import type { DirectoryFilterState } from './types';

export interface ExportColumn {
  id: string;
  headerEn: string;
  headerAr: string;
  width: number;
}

export const EXPORT_COLUMNS: ExportColumn[] = [
  { id: 'full_name_ar', headerEn: 'Name (Arabic)', headerAr: 'الاسم (بالعربية)', width: 22 },
  { id: 'full_name_en', headerEn: 'Name (English)', headerAr: 'الاسم (بالإنجليزية)', width: 22 },
  { id: 'email', headerEn: 'Email', headerAr: 'البريد الإلكتروني', width: 26 },
  { id: 'phone', headerEn: 'Phone', headerAr: 'الهاتف', width: 16 },
  { id: 'gender', headerEn: 'Gender', headerAr: 'الجنس', width: 12 },
  { id: 'home_university', headerEn: 'Home University', headerAr: 'الجامعة الأم', width: 30 },
  { id: 'field_of_study', headerEn: 'Field of Study', headerAr: 'التخصص', width: 22 },
  { id: 'current_job_title', headerEn: 'Current Job', headerAr: 'الوظيفة الحالية', width: 20 },
  { id: 'current_organization', headerEn: 'Current Organization', headerAr: 'جهة العمل الحالية', width: 22 },
  { id: 'current_country', headerEn: 'Current Country', headerAr: 'بلد الإقامة الحالي', width: 16 },
  { id: 'linkedin_url', headerEn: 'LinkedIn', headerAr: 'لينكدإن', width: 26 },
  { id: 'visibility', headerEn: 'Visibility', headerAr: 'الظهور في الدليل', width: 16 },
  { id: 'verified', headerEn: 'Verified', headerAr: 'التوثيق', width: 12 },
  { id: 'mobility_index', headerEn: 'Mobility #', headerAr: 'رقم التبادل', width: 14 },
  { id: 'program', headerEn: 'Program', headerAr: 'البرنامج', width: 22 },
  { id: 'level', headerEn: 'Study Level', headerAr: 'المرحلة الدراسية', width: 14 },
  { id: 'host_country_code', headerEn: 'Host Country Code', headerAr: 'رمز الدولة المضيفة', width: 16 },
  { id: 'host_country_name', headerEn: 'Host Country', headerAr: 'الدولة المضيفة', width: 20 },
  { id: 'host_institution', headerEn: 'Host University', headerAr: 'الجامعة المضيفة', width: 30 },
  { id: 'academic_year', headerEn: 'Academic Year', headerAr: 'العام الدراسي', width: 16 },
  { id: 'start_date', headerEn: 'Start Date', headerAr: 'تاريخ البدء', width: 14 },
  { id: 'end_date', headerEn: 'End Date', headerAr: 'تاريخ الانتهاء', width: 14 },
];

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
  language: 'ar' | 'en',
): FlattenedExportRow[] {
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

    const verifiedText = alumnus.verified
      ? language === 'ar'
        ? 'مؤكد'
        : 'Verified'
      : language === 'ar'
      ? 'غير مؤكد'
      : 'Unverified';

    const genderText = alumnus.gender
      ? language === 'ar'
        ? alumnus.gender === 'female'
          ? 'أنثى'
          : 'ذكر'
        : alumnus.gender === 'female'
        ? 'Female'
        : 'Male'
      : '';

    const visibilityText =
      alumnus.visibility === 'neo_only'
        ? language === 'ar'
          ? 'خاص بالمكتب فقط'
          : 'NEO office only'
        : alumnus.visibility === 'alumni'
        ? language === 'ar'
          ? 'شبكة الخريجين'
          : 'Alumni network'
        : language === 'ar'
        ? 'عام'
        : 'Public';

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
          mobility_index: language === 'ar' ? 'لا يوجد' : 'None',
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
          program: m.program,
          level: m.level || '',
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
  language: 'ar' | 'en',
): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MobilityBridge NEO';
  workbook.created = new Date();

  const sheetName = language === 'ar' ? 'دليل الخريجين' : 'Alumni Directory';
  const worksheet = workbook.addWorksheet(sheetName, {
    views: [
      {
        rightToLeft: language === 'ar',
        state: 'frozen',
        ySplit: 1,
      },
    ],
  });

  // Headers
  const headerTexts = EXPORT_COLUMNS.map((col) =>
    language === 'ar' ? col.headerAr : col.headerEn,
  );
  worksheet.addRow(headerTexts);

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
    const values = EXPORT_COLUMNS.map((col) => row[col.id as keyof FlattenedExportRow]);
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

export function generateExportFilename(language: 'ar' | 'en'): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  return language === 'ar'
    ? `دليل-خريجي-إيراسموس-${dateStr}.xlsx`
    : `erasmus-alumni-directory-${dateStr}.xlsx`;
}

export async function exportAlumniToExcel(
  alumni: AlumnusDirectoryRecord[],
  filters: DirectoryFilterState,
  language: 'ar' | 'en',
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
