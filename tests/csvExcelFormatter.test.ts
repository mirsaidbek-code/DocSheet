import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  UTF8_BOM,
  buildCsvString,
  escapeCsvCell,
  prepareRegistrySheet,
  prepareSingleDocumentSheets,
  sanitizeSpreadsheetCell,
} from '../src/lib/export/csvExcelFormatter.ts';
import type { ArizaData, DocumentRecord, ObyektivkaData } from '../src/types/documents.ts';

describe('CSV va Excel tozalash hamda formatlash mantiqi', () => {
  it('Excel formula injection hujumlarini zararsizlantiradi, lekin telefon raqamini buzmaydi', () => {
    assert.equal(sanitizeSpreadsheetCell('=CMD("calc")'), '\'=CMD("calc")');
    assert.equal(sanitizeSpreadsheetCell('@SUM(A1:A5)'), "'@SUM(A1:A5)");
    assert.equal(sanitizeSpreadsheetCell('-2+3'), "'-2+3");
    assert.equal(sanitizeSpreadsheetCell('+998 90 123 45 67'), '+998 90 123 45 67');
    assert.equal(sanitizeSpreadsheetCell('+998901234567'), '+998901234567');
  });

  it('RFC 4180 bo‘yicha vergul, qo‘shtirnoq va yangi qatorlarni to‘g‘ri ekranlaydi', () => {
    assert.equal(escapeCsvCell('Toshkent, Chilonzor'), '"Toshkent, Chilonzor"');
    assert.equal(escapeCsvCell('"Aloqa" MChJ'), '"""Aloqa"" MChJ"');
    assert.equal(escapeCsvCell('1-qator\n2-qator'), '"1-qator\n2-qator"');
  });

  it('Windows Excel uchun UTF-8 BOM va CRLF bilan CSV hosil qiladi', () => {
    const csv = buildCsvString(
      ['F.I.O.', 'Lavozim', 'Telefon'],
      [['Karimov Jasur', 'Bosh mutaxassis, IT', '+998 90 555 44 33']],
    );

    assert.ok(csv.startsWith(UTF8_BOM));
    assert.ok(csv.includes('\r\n'));
    assert.ok(csv.includes('"Bosh mutaxassis, IT"'));
    assert.ok(csv.includes('+998 90 555 44 33'));
  });

  it('Obyektivka uchun 3 ta strukturalangan Excel varag‘ini tayyorlaydi', () => {
    const record: DocumentRecord<ObyektivkaData> = {
      id: 'doc-1',
      type: 'obyektivka',
      title: 'Karimov — Obyektivka',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: '2026-12-11T10:00:00Z',
      data: {
        person: {
          fullName: 'Karimov Jasur Akmalovich',
          birthDate: '1995-05-12',
          birthPlace: 'Toshkent shahri',
          phone: '+998901112233',
          address: 'Chilonzor tumani',
        },
        nationality: 'o‘zbek',
        educationLevel: 'Oliy',
        workHistory: [
          {
            id: 'w1',
            startDate: '2021',
            isCurrent: true,
            organization: 'DocSheet MChJ',
            position: 'Dasturchi',
          },
        ],
        relatives: [
          {
            id: 'r1',
            relation: 'Otasi',
            fullName: 'Karimov Akmal',
            birthYearAndPlace: '1968-yil, Toshkent',
            workplaceAndPosition: 'Nafaqada',
            residence: 'Toshkent shahri',
          },
        ],
      },
    };

    const sheets = prepareSingleDocumentSheets(record);
    assert.equal(sheets.length, 3);
    assert.equal(sheets[0].name, 'Shaxsiy ma’lumotlar');
    assert.equal(sheets[1].name, 'Mehnat faoliyati');
    assert.equal(sheets[1].rows[0][0], '2021 – hozirgi vaqtgacha');
    assert.equal(sheets[2].name, 'Yaqin qarindoshlar');
    assert.equal(sheets[2].rows[0][1], 'Karimov Akmal');
  });

  it('ko‘p qoralamalar uchun umumiy Hujjatlar reyestrini tayyorlaydi', () => {
    const ariza: DocumentRecord<ArizaData> = {
      id: 'doc-2',
      type: 'ariza',
      title: 'Aliyev — Ariza',
      sourceScript: 'latn',
      targetScript: 'cyrl',
      updatedAt: '2026-12-11',
      data: {
        presetType: 'ishga-kirish',
        recipientOrg: 'Texno MChJ',
        recipientTitle: 'Direktor',
        recipientName: 'Rustamov B.A.',
        senderName: 'Aliyev Sardor',
        senderPhone: '+998912223344',
        body: 'Meni ishga qabul qilishingizni so‘rayman.',
        date: '2026-12-11',
      },
    };

    const registry = prepareRegistrySheet([ariza]);
    assert.equal(registry.name, 'Hujjatlar reyestri');
    assert.equal(registry.rows.length, 1);
    assert.deepEqual(registry.rows[0], [
      'Aliyev — Ariza',
      'ariza',
      'Aliyev Sardor',
      '+998912223344',
      'Kirill',
      '2026-12-11',
    ]);
  });
});
