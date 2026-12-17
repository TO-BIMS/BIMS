import 'server-only';

import ExcelJS from 'exceljs';

import type { ReportData } from './report-data';
import { APPROVAL_LABELS, EMPTY_TABLE_TEXT, footerText, headerRows } from './report-layout';

/** 시트 하나에 공통 구성 순서대로 이어서 넣는다 (14번) */
export const renderXlsx = async (data: ReportData) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(data.title, {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToHeight: 0 },
    headerFooter: { oddFooter: '&P / &N' },
  });

  sheet.addRow([data.title]).font = { size: 16 };
  sheet.addRows(headerRows(data));
  sheet.addRow([]);
  sheet.addRow(APPROVAL_LABELS);
  sheet.addRow([]).height = 40;

  sheet.addRow(['1. 요약']).font = { size: 13 };
  sheet.addRows(data.metrics.map(({ label, value }) => [label, value]));
  sheet.addRow([]);

  sheet.addRow(['2. 상세']).font = { size: 13 };
  for (const table of data.tables) {
    sheet.addRow([table.title]);
    sheet.addRow(table.columns.map((column) => column.header)).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFEEEEEE' },
    };
    if (table.rows.length === 0) sheet.addRow([EMPTY_TABLE_TEXT]);
    const percentColumn = table.columns.findIndex((column) => column.percent) + 1;
    for (const cells of table.rows) {
      const row = sheet.addRow(cells);
      if (percentColumn > 0) row.getCell(percentColumn).numFmt = '0.0"%"';
    }
    if (table.footnote) sheet.addRow([table.footnote]);
    sheet.addRow([]);
    table.columns.forEach((column, index) => {
      const target = sheet.getColumn(index + 1);
      target.width = Math.max(target.width ?? 0, column.width);
    });
  }

  sheet.addRow(['3. 특이사항']).font = { size: 13 };
  sheet.addRow([data.note]);
  sheet.addRow([]);
  sheet.addRow([footerText(data)]);
  return workbook.xlsx.writeBuffer();
};
