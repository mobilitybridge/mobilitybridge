// The blank Excel template NEO can hand to universities, so future sheets arrive in one shape.

import { TARGET_FIELDS, TEMPLATE_HEADERS } from './columns';

const EXAMPLES: Record<string, string> = {
  gender: 'female / male',
  host_country: 'Romania / رومانيا / RO',
  program: 'Erasmus+ KA171, Erasmus Mundus, Staff mobility',
  level: 'BA, MA, PhD, Staff',
  academic_year: '2024/2025',
  start_date: '2024-09-25',
  end_date: '2025-02-10',
};

export async function buildTemplate(language: 'ar' | 'en', readMeTitle: string): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const headers = TARGET_FIELDS.map((f) => TEMPLATE_HEADERS[language][f]);

  const sheet = workbook.addWorksheet('Alumni', { views: [{ rightToLeft: language === 'ar', state: 'frozen', ySplit: 1 }] });
  sheet.addRow(headers);
  sheet.getRow(1).font = { bold: true };
  sheet.columns.forEach((column) => (column.width = 22));

  const help = workbook.addWorksheet(readMeTitle, { views: [{ rightToLeft: language === 'ar' }] });
  TARGET_FIELDS.forEach((f) => help.addRow([TEMPLATE_HEADERS[language][f], EXAMPLES[f] ?? '']));
  help.columns.forEach((column) => (column.width = 40));

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
