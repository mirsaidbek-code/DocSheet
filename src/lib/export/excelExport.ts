import type { DocumentRecord } from '../../types/documents.ts';
import {
  buildCsvString,
  prepareRegistrySheet,
  prepareSingleDocumentSheets,
  type SpreadsheetSheet,
} from './csvExcelFormatter.ts';
import { prepareDocumentForExport } from './documentMapper.ts';
import { buildRegistryFilename } from './filename.ts';
import { triggerBlobDownload } from './downloadHelper.ts';

async function exportSheetsToXlsx(sheets: SpreadsheetSheet[], filename: string): Promise<void> {
  const ExcelJS = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'DocSheet';
  workbook.created = new Date();

  for (const sheet of sheets) {
    // Excel sheet names max 31 chars and cannot contain []:*?/\
    const safeName = sheet.name.replace(/[\[\]:*?/\\]/g, '').slice(0, 31) || 'Jadval';
    const ws = workbook.addWorksheet(safeName, {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    const headerRow = ws.addRow(sheet.headers);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1D4ED8' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    });
    headerRow.height = 24;

    for (const row of sheet.rows) {
      const added = ws.addRow(row);
      added.eachCell((cell) => {
        cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      });
    }

    ws.columns.forEach((col, idx) => {
      const headerLen = (sheet.headers[idx] ?? '').length;
      const maxRowLen = sheet.rows.reduce(
        (max, r) => Math.max(max, (r[idx] ?? '').length),
        0,
      );
      col.width = Math.min(48, Math.max(14, Math.max(headerLen, maxRowLen) + 4));
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerBlobDownload(blob, filename);
}

export async function exportDocumentToXlsx(record: DocumentRecord): Promise<void> {
  const prepared = prepareDocumentForExport(record);
  const sheets = prepareSingleDocumentSheets(prepared.record);
  await exportSheetsToXlsx(sheets, prepared.filenames.xlsx);
}

export function exportDocumentToCsv(record: DocumentRecord): void {
  const prepared = prepareDocumentForExport(record);
  const sheets = prepareSingleDocumentSheets(prepared.record);
  // Export the primary sheet (or relatives/work if selected) as UTF-8 BOM CSV
  const primary = sheets[0];
  const csv = buildCsvString(primary.headers, primary.rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, prepared.filenames.csv);
}

export async function exportRegistryToXlsx(records: DocumentRecord[]): Promise<void> {
  const sheet = prepareRegistrySheet(records);
  const filename = buildRegistryFilename(new Date(), 'xlsx');
  await exportSheetsToXlsx([sheet], filename);
}

export function exportRegistryToCsv(records: DocumentRecord[]): void {
  const sheet = prepareRegistrySheet(records);
  const csv = buildCsvString(sheet.headers, sheet.rows);
  const filename = buildRegistryFilename(new Date(), 'csv');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, filename);
}
