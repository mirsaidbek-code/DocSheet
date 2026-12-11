import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDocumentSnapshot,
  prepareDocumentForExport,
} from '../src/lib/export/documentMapper.ts';
import {
  buildDocumentFilename,
  buildRegistryFilename,
} from '../src/lib/export/filename.ts';
import type { CvData, DocumentRecord, MasterProfile } from '../src/types/documents.ts';

describe('Hujjat ma’lumotlarini tayyorlash va eksport mantiqi', () => {
  const sampleProfile: MasterProfile = {
    person: {
      fullName: 'Karimov Jasur Akmalovich',
      phone: '+998 90 123 45 67',
      email: 'jasur.karimov@example.uz',
      address: 'Toshkent shahri',
      photoAssetId: 'photo-1',
      links: ['https://github.com/mirsaidbek-code/DocSheet'],
    },
    workHistory: [
      {
        id: 'w1',
        startDate: '2022',
        isCurrent: true,
        organization: 'DocSheet Lab',
        position: 'Frontend dasturchi',
      },
    ],
    education: [
      {
        id: 'e1',
        startYear: '2018',
        endYear: '2022',
        institution: 'TATU',
        degree: 'Bakalavr',
        specialty: 'Dasturiy injiniring',
      },
    ],
    updatedAt: '2026-12-11T10:00:00Z',
  };

  it('Profildan hujjat yaratganda ma’lumotlarni ko‘chiradi va MasterProfile’ni izolyatsiya qiladi', () => {
    const cvDoc = createDocumentSnapshot('cv', 'from-profile', sampleProfile, 'cv-1');
    const cvData = cvDoc.data as CvData;

    assert.equal(cvData.person.fullName, 'Karimov Jasur Akmalovich');
    assert.equal(cvData.workHistory.length, 1);

    // Hujjat ichida o‘zgartirish MasterProfile’ga ta’sir qilmasligi kerak
    cvData.person.fullName = 'Boshqa Mijoz';
    cvData.workHistory[0].organization = 'Yangi Kompaniya';

    assert.equal(sampleProfile.person.fullName, 'Karimov Jasur Akmalovich');
    assert.equal(sampleProfile.workHistory[0].organization, 'DocSheet Lab');
  });

  it('Nusxa ko‘chirish shoxobchasi uchun "blank" rejimda profilni aralashtirmaydi', () => {
    const blankObyektivka = createDocumentSnapshot('obyektivka', 'blank', sampleProfile, 'ob-2');
    assert.equal(blankObyektivka.title, 'Yangi Obyektivka');
    assert.equal((blankObyektivka.data as { person: { fullName: string } }).person.fullName, '');
  });

  it('Eksportga tayyorlashda Kirillga o‘giradi, email/ko‘nikmalarni saqlaydi va asl qoralamani buzmaydi', () => {
    const cvRecord: DocumentRecord<CvData> = {
      id: 'cv-99',
      type: 'cv',
      title: 'Karimov CV',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: '2026-12-11',
      data: {
        templateId: 'modern',
        person: {
          fullName: "O'rmonov Sardor",
          email: 'sardor@docsheet.uz',
          phone: '+998901112233',
          address: 'Toshkent shahri',
          links: ['https://github.com/mirsaidbek-code/DocSheet'],
        },
        targetRole: 'Frontend dasturchi',
        summary: 'React va TypeScript bilan tezkor veb-ilovalar yarataman.',
        workHistory: [],
        education: [],
        skills: ['React', 'TypeScript', 'Excel'],
        preserveSkillScript: true,
        languages: [{ name: "O'zbek tili", level: 'Ona tili' }],
      },
    };

    const prepared = prepareDocumentForExport(cvRecord, 'cyrl');

    // Eksport natijasi Kirillga o‘girilgan, lekin email/link/skills saqlangan
    assert.equal(prepared.record.data.person.fullName, 'Ўрмонов Сардор');
    assert.equal(prepared.record.data.person.email, 'sardor@docsheet.uz');
    assert.deepEqual(prepared.record.data.skills, ['React', 'TypeScript', 'Excel']);
    assert.ok(prepared.record.data.summary?.includes('React'));
    assert.ok(prepared.record.data.summary?.includes('TypeScript'));
    assert.ok(prepared.record.data.summary?.includes('тезкор'));

    // Asl qoralama o‘zgarmagan (lossless)
    assert.equal(cvRecord.data.person.fullName, "O'rmonov Sardor");
    assert.equal(cvRecord.targetScript, 'latn');

    // Fayl nomlari tushunarli tartibda
    assert.equal(prepared.filenames.pdf, 'Ormonov_Rezyume.pdf');
    assert.equal(prepared.filenames.docx, 'Ormonov_Rezyume.docx');
    assert.equal(prepared.filenames.xlsx, 'Ormonov_Rezyume.xlsx');
    assert.equal(prepared.filenames.csv, 'Ormonov_Rezyume.csv');
  });

  it('Fayl nomlarini xavfsiz va standart tartibda shakllantiradi', () => {
    assert.equal(buildDocumentFilename('Karimov Jasur', 'obyektivka', 'docx'), 'Karimov_Obyektivka.docx');
    assert.equal(buildDocumentFilename('Alimov/Bek:Test', 'ariza', 'pdf'), 'AlimovBekTest_Ariza.pdf');
    assert.equal(buildDocumentFilename('', 'ariza', 'pdf'), 'Hujjat_Ariza.pdf');
    assert.equal(buildRegistryFilename(new Date(2026, 11, 11), 'xlsx'), 'Hujjatlar_Royxati_20261211.xlsx');
  });
});
