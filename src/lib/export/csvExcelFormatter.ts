import type {
  ArizaData,
  CvData,
  DocumentRecord,
  ObyektivkaData,
} from '../../types/documents.ts';

export const UTF8_BOM = '\uFEFF';

export interface SpreadsheetSheet {
  name: string;
  headers: string[];
  rows: string[][];
}

const FORMULA_INJECTION_PREFIX = /^[=+\-@\t\r]/;
const CONTROL_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

/**
 * Cleans control characters and guards against CSV/Excel formula injection
 * (e.g., =CMD(), +1+1, @SUM) while preserving normal phone numbers like +99890...
 */
export function sanitizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(CONTROL_CHARS, '').trim();
  if (!str) return '';

  // Allow standard international phone numbers like +998901234567 or +998 90 123 45 67
  if (/^\+\d[\d\s()-]{6,}$/.test(str)) {
    return str;
  }

  if (FORMULA_INJECTION_PREFIX.test(str)) {
    return `'${str}`;
  }

  return str;
}

/**
 * RFC 4180 compliant CSV cell escaping.
 */
export function escapeCsvCell(value: unknown): string {
  const safe = sanitizeSpreadsheetCell(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Builds a Windows Microsoft Excel compatible UTF-8 BOM CSV string with CRLF line endings.
 */
export function buildCsvString(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return UTF8_BOM + [headerLine, ...bodyLines].join('\r\n');
}

function formatDateRange(start: string, end?: string, isCurrent?: boolean): string {
  const s = start.trim();
  if (isCurrent) return s ? `${s} – hozirgi vaqtgacha` : 'hozirgi vaqtgacha';
  const e = (end ?? '').trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

/**
 * Prepares structured multi-sheet tabular data for exporting a single document to Excel (.xlsx).
 */
export function prepareSingleDocumentSheets(record: DocumentRecord): SpreadsheetSheet[] {
  if (record.type === 'obyektivka') {
    const d = record.data as ObyektivkaData;
    const sheets: SpreadsheetSheet[] = [
      {
        name: 'Shaxsiy ma’lumotlar',
        headers: ['Maydon', 'Qiymat'],
        rows: [
          ['F.I.O.', sanitizeSpreadsheetCell(d.person.fullName)],
          ['Tug‘ilgan sana', sanitizeSpreadsheetCell(d.person.birthDate)],
          ['Tug‘ilgan joyi', sanitizeSpreadsheetCell(d.person.birthPlace)],
          ['Millati', sanitizeSpreadsheetCell(d.nationality)],
          ['Ma’lumoti', sanitizeSpreadsheetCell(d.educationLevel)],
          ['Tamomlagan', sanitizeSpreadsheetCell(d.graduatedInfo)],
          ['Mutaxassisligi', sanitizeSpreadsheetCell(d.specialty)],
          ['Chet tillari', sanitizeSpreadsheetCell(d.foreignLanguages)],
          ['Telefon', sanitizeSpreadsheetCell(d.person.phone)],
          ['Manzil', sanitizeSpreadsheetCell(d.person.address)],
        ],
      },
      {
        name: 'Mehnat faoliyati',
        headers: ['Davr', 'Tashkilot', 'Lavozim'],
        rows: d.workHistory.map((w) => [
          sanitizeSpreadsheetCell(formatDateRange(w.startDate, w.endDate, w.isCurrent)),
          sanitizeSpreadsheetCell(w.organization),
          sanitizeSpreadsheetCell(w.position),
        ]),
      },
      {
        name: 'Yaqin qarindoshlar',
        headers: [
          'Qarindoshligi',
          'F.I.O.',
          'Tug‘ilgan yili va joyi',
          'Ish joyi va lavozimi',
          'Turar joyi',
        ],
        rows: d.relatives.map((r) => [
          sanitizeSpreadsheetCell(r.relation),
          sanitizeSpreadsheetCell(r.fullName),
          sanitizeSpreadsheetCell(r.birthYearAndPlace),
          sanitizeSpreadsheetCell(r.workplaceAndPosition),
          sanitizeSpreadsheetCell(r.residence),
        ]),
      },
    ];
    return sheets;
  }

  if (record.type === 'cv') {
    const d = record.data as CvData;
    return [
      {
        name: 'Shaxsiy ma’lumotlar',
        headers: ['Maydon', 'Qiymat'],
        rows: [
          ['F.I.O.', sanitizeSpreadsheetCell(d.person.fullName)],
          ['Lavozim', sanitizeSpreadsheetCell(d.targetRole)],
          ['Telefon', sanitizeSpreadsheetCell(d.person.phone)],
          ['Email', sanitizeSpreadsheetCell(d.person.email)],
          ['Manzil', sanitizeSpreadsheetCell(d.person.address)],
          ['Ko‘nikmalar', sanitizeSpreadsheetCell(d.skills.join(', '))],
          [
            'Tillar',
            sanitizeSpreadsheetCell(d.languages.map((l) => `${l.name} (${l.level})`).join(', ')),
          ],
        ],
      },
      {
        name: 'Ish tajribasi',
        headers: ['Davr', 'Kompaniya', 'Lavozim', 'Tavsif'],
        rows: d.workHistory.map((w) => [
          sanitizeSpreadsheetCell(formatDateRange(w.startDate, w.endDate, w.isCurrent)),
          sanitizeSpreadsheetCell(w.organization),
          sanitizeSpreadsheetCell(w.position),
          sanitizeSpreadsheetCell(w.description),
        ]),
      },
      {
        name: 'Ta’lim',
        headers: ['Yillar', 'Muassasa', 'Daraja', 'Yo‘nalish'],
        rows: d.education.map((e) => [
          sanitizeSpreadsheetCell(formatDateRange(e.startYear, e.endYear)),
          sanitizeSpreadsheetCell(e.institution),
          sanitizeSpreadsheetCell(e.degree),
          sanitizeSpreadsheetCell(e.specialty),
        ]),
      },
    ];
  }

  // Ariza
  const d = record.data as ArizaData;
  return [
    {
      name: 'Ariza',
      headers: ['Maydon', 'Qiymat'],
      rows: [
        ['Ariza turi', sanitizeSpreadsheetCell(d.presetType)],
        ['Kimga (Tashkilot)', sanitizeSpreadsheetCell(d.recipientOrg)],
        ['Rahbar lavozimi', sanitizeSpreadsheetCell(d.recipientTitle)],
        ['Rahbar F.I.O.', sanitizeSpreadsheetCell(d.recipientName)],
        ['Kimdan (F.I.O.)', sanitizeSpreadsheetCell(d.senderName)],
        ['Telefon', sanitizeSpreadsheetCell(d.senderPhone)],
        ['Matn', sanitizeSpreadsheetCell(d.body)],
        ['Sana', sanitizeSpreadsheetCell(d.date)],
      ],
    },
  ];
}

/**
 * Flattens multiple saved drafts into a registry table (useful for copy shops and HR).
 */
export function prepareRegistrySheet(records: DocumentRecord[]): SpreadsheetSheet {
  const headers = ['Hujjat nomi', 'Turi', 'F.I.O.', 'Telefon', 'Alifbo', 'Yangilangan sana'];
  const rows = records.map((rec) => {
    let fullName = '';
    let phone = '';

    if (rec.type === 'ariza') {
      const d = rec.data as ArizaData;
      fullName = d.senderName;
      phone = d.senderPhone ?? '';
    } else {
      const d = rec.data as ObyektivkaData | CvData;
      fullName = d.person.fullName;
      phone = d.person.phone ?? '';
    }

    return [
      sanitizeSpreadsheetCell(rec.title),
      sanitizeSpreadsheetCell(rec.type),
      sanitizeSpreadsheetCell(fullName),
      sanitizeSpreadsheetCell(phone),
      sanitizeSpreadsheetCell(rec.targetScript === 'cyrl' ? 'Kirill' : 'Lotin'),
      sanitizeSpreadsheetCell(rec.updatedAt),
    ];
  });

  return { name: 'Hujjatlar reyestri', headers, rows };
}
