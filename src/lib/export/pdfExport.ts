import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type {
  ArizaData,
  CvData,
  DocumentRecord,
  ObyektivkaData,
  ScriptType,
} from '../../types/documents.ts';
import { prepareDocumentForExport } from './documentMapper.ts';

function label(script: ScriptType, latn: string, cyrl: string): string {
  return script === 'cyrl' ? cyrl : latn;
}

function formatRange(start: string, end?: string, isCurrent?: boolean, script: ScriptType = 'latn'): string {
  const curr = script === 'cyrl' ? 'ҳозирги вақтгача' : 'hozirgi vaqtgacha';
  if (isCurrent) return `${start} – ${curr}`;
  return end ? `${start} – ${end}` : start;
}

function buildObyektivkaPdfDef(d: ObyektivkaData, script: ScriptType): TDocumentDefinitions {
  const bioRows = [
    [
      { text: [{ text: `${label(script, 'Tug‘ilgan yili:', 'Туғилган йили:')} `, bold: true }, d.person.birthDate || '—'] },
      { text: [{ text: `${label(script, 'Tug‘ilgan joyi:', 'Туғилган жойи:')} `, bold: true }, d.person.birthPlace || '—'] },
    ],
    [
      { text: [{ text: `${label(script, 'Millati:', 'Миллати:')} `, bold: true }, d.nationality || '—'] },
      { text: [{ text: `${label(script, 'Partiyaviyligi:', 'Партиявийлиги:')} `, bold: true }, d.partyMembership || label(script, 'yo‘q', 'йўқ')] },
    ],
    [
      { text: [{ text: `${label(script, 'Ma’lumoti:', 'Маълумоти:')} `, bold: true }, d.educationLevel || '—'] },
      { text: [{ text: `${label(script, 'Tamomlagan:', 'Тамомлаган:')} `, bold: true }, d.graduatedInfo || '—'] },
    ],
    [
      { text: [{ text: `${label(script, 'Mutaxassisligi:', 'Мутахассислиги:')} `, bold: true }, d.specialty || '—'] },
      { text: [{ text: `${label(script, 'Chet tillari:', 'Чет тиллари:')} `, bold: true }, d.foreignLanguages || '—'] },
    ],
    [
      { text: [{ text: `${label(script, 'Ilmiy darajasi:', 'Илмий даражаси:')} `, bold: true }, d.academicDegree || label(script, 'yo‘q', 'йўқ')] },
      { text: [{ text: `${label(script, 'Ilmiy unvoni:', 'Илмий унвони:')} `, bold: true }, d.academicTitle || label(script, 'yo‘q', 'йўқ')] },
    ],
    [
      { text: [{ text: `${label(script, 'Davlat mukofotlari:', 'Давлат мукофотлари:')} `, bold: true }, d.stateAwards || label(script, 'yo‘q', 'йўқ')] },
      { text: [{ text: `${label(script, 'Deputatligi:', 'Депутатлиги:')} `, bold: true }, d.deputyStatus || label(script, 'yo‘q', 'йўқ')] },
    ],
  ];

  const rightPhotoCell = d.person.photoAssetId
    ? { image: d.person.photoAssetId, width: 85, height: 113, alignment: 'right' as const }
    : {
        text: '3×4',
        alignment: 'center' as const,
        color: '#64748b',
        margin: [0, 45, 0, 45] as [number, number, number, number],
      };

  return {
    pageSize: 'A4',
    pageMargins: [50, 40, 35, 40],
    defaultStyle: { fontSize: 10.5, lineHeight: 1.25 },
    content: [
      {
        columns: [
          {
            width: '*',
            stack: [
              { text: label(script, 'MA’LUMOTNOMA', 'МАЪЛУМОТНОМА'), bold: true, fontSize: 14, alignment: 'center', margin: [0, 0, 0, 6] },
              { text: d.person.fullName || '—', bold: true, fontSize: 12.5, alignment: 'center', margin: [0, 0, 0, 10] },
              { text: d.currentRoleSince || '', margin: [0, 0, 10, 0] },
            ],
          },
          { width: 92, ...rightPhotoCell },
        ],
        margin: [0, 0, 0, 10],
      },
      {
        table: { widths: ['50%', '50%'], body: bioRows },
        layout: 'noBorders',
        margin: [0, 0, 0, 14],
      },
      {
        text: label(script, 'MEHNAT FAOLIYATI', 'МЕҲНАТ ФАОЛИЯТИ'),
        bold: true,
        fontSize: 11.5,
        alignment: 'center',
        margin: [0, 4, 0, 8],
      },
      ...d.workHistory.map((w) => ({
        text: [
          { text: `${formatRange(w.startDate, w.endDate, w.isCurrent, script)} — `, bold: true },
          `${w.organization}${w.position ? `, ${w.position}` : ''}`,
        ],
        margin: [0, 0, 0, 4] as [number, number, number, number],
      })),
      {
        text: label(
          script,
          `${d.person.fullName || ''}ning yaqin qarindoshlari haqida MA’LUMOT`,
          `${d.person.fullName || ''}нинг яқин қариндошлари ҳақида МАЪЛУМОТ`,
        ),
        bold: true,
        fontSize: 11,
        alignment: 'center',
        margin: [0, 16, 0, 8],
      },
      {
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ['14%', '23%', '18%', '23%', '22%'],
          body: [
            [
              { text: label(script, 'Qarindoshligi', 'Қариндошлиги'), bold: true, fillColor: '#eff6ff', fontSize: 9.5 },
              { text: label(script, 'F.I.O.', 'Ф.И.О.'), bold: true, fillColor: '#eff6ff', fontSize: 9.5 },
              { text: label(script, 'Tug‘ilgan yili va joyi', 'Туғилган йили ва жойи'), bold: true, fillColor: '#eff6ff', fontSize: 9.5 },
              { text: label(script, 'Ish joyi va lavozimi', 'Иш жойи ва лавозими'), bold: true, fillColor: '#eff6ff', fontSize: 9.5 },
              { text: label(script, 'Turar joyi', 'Турар жойи'), bold: true, fillColor: '#eff6ff', fontSize: 9.5 },
            ],
            ...d.relatives.map((r) => [
              { text: r.relation || '—', fontSize: 9 },
              { text: r.fullName || '—', fontSize: 9 },
              { text: r.birthYearAndPlace || '—', fontSize: 9 },
              { text: r.workplaceAndPosition || '—', fontSize: 9 },
              { text: r.residence || '—', fontSize: 9 },
            ]),
          ],
        },
      },
    ],
  };
}

function buildCvPdfDef(d: CvData, script: ScriptType): TDocumentDefinitions {
  const contact = [d.person.phone, d.person.email, d.person.address, ...(d.person.links ?? [])]
    .filter(Boolean)
    .join('  •  ');

  const section = (title: string) => ({
    text: title.toUpperCase(),
    bold: true,
    fontSize: 11,
    color: '#1d4ed8',
    margin: [0, 14, 0, 6] as [number, number, number, number],
  });

  const content: TDocumentDefinitions['content'] = [
    { text: d.person.fullName || '—', bold: true, fontSize: 20, color: '#0f172a' },
    { text: d.targetRole || '', bold: true, fontSize: 12, color: '#1d4ed8', margin: [0, 2, 0, 4] },
    { text: contact, fontSize: 9.5, color: '#475569', margin: [0, 0, 0, 10] },
  ];

  if (d.summary) {
    content.push(section(label(script, 'O‘zi haqida', 'Ўзи ҳақида')), { text: d.summary });
  }
  if (d.workHistory.length > 0) {
    content.push(section(label(script, 'Ish tajribasi', 'Иш тажрибаси')));
    for (const w of d.workHistory) {
      content.push({
        text: [
          { text: `${w.position} — ${w.organization} `, bold: true },
          { text: `(${formatRange(w.startDate, w.endDate, w.isCurrent, script)})`, color: '#64748b', fontSize: 9.5 },
        ],
        margin: [0, 4, 0, 2],
      });
      if (w.description) content.push({ text: w.description, margin: [0, 0, 0, 4] });
    }
  }
  if (d.education.length > 0) {
    content.push(section(label(script, 'Ta’lim', 'Таълим')));
    for (const e of d.education) {
      content.push({
        text: [
          { text: e.institution, bold: true },
          ` (${e.startYear}${e.endYear ? `–${e.endYear}` : ''}) — `,
          [e.degree, e.specialty].filter(Boolean).join(', '),
        ],
        margin: [0, 0, 0, 4],
      });
    }
  }
  if (d.skills.length > 0) {
    content.push(section(label(script, 'Ko‘nikmalar', 'Кўникмалар')), { text: d.skills.join('  •  ') });
  }
  if (d.languages.length > 0) {
    content.push(section(label(script, 'Tillar', 'Тиллар')), {
      text: d.languages.map((l) => `${l.name} (${l.level})`).join('  •  '),
    });
  }

  return {
    pageSize: 'A4',
    pageMargins: [45, 40, 45, 40],
    defaultStyle: { fontSize: 10.5, lineHeight: 1.3 },
    content,
  };
}

function buildArizaPdfDef(d: ArizaData, script: ScriptType): TDocumentDefinitions {
  return {
    pageSize: 'A4',
    pageMargins: [70, 50, 45, 50],
    defaultStyle: { fontSize: 12, lineHeight: 1.4 },
    content: [
      {
        columns: [
          { width: '48%', text: '' },
          {
            width: '52%',
            stack: [
              { text: d.recipientOrg },
              { text: d.recipientTitle },
              { text: d.recipientName, bold: true, margin: [0, 0, 0, 10] },
              ...(d.senderTitle ? [{ text: d.senderTitle }] : []),
              { text: d.senderName, bold: true },
              ...(d.senderPhone ? [{ text: `Tel: ${d.senderPhone}`, fontSize: 11 }] : []),
            ],
          },
        ],
        margin: [0, 0, 0, 45],
      },
      {
        text: label(script, 'A R I Z A', 'А Р И З А'),
        bold: true,
        fontSize: 14,
        alignment: 'center',
        margin: [0, 0, 0, 22],
      },
      {
        text: `        ${d.body}`,
        alignment: 'justify',
        margin: [0, 0, 0, 50],
      },
      {
        columns: [
          { width: '50%', text: d.date },
          {
            width: '50%',
            text: `___________   ${d.senderName.replace(/(dan|дан)$/i, '')}`,
            alignment: 'right',
          },
        ],
      },
    ],
  };
}

export async function exportDocumentToPdf(record: DocumentRecord): Promise<void> {
  const prepared = prepareDocumentForExport(record);
  const script = prepared.record.targetScript;

  const pdfMakeModule = await import('pdfmake/build/pdfmake');
  const pdfFontsModule = await import('pdfmake/build/vfs_fonts');
  const pdfMake = (pdfMakeModule.default ?? pdfMakeModule) as unknown as {
    vfs?: Record<string, string>;
    addVirtualFileSystem?: (vfs: Record<string, string>) => void;
    createPdf: (def: TDocumentDefinitions) => { download: (name: string) => void };
  };
  const fontsObj = (pdfFontsModule.default ?? pdfFontsModule) as unknown as {
    pdfMake?: { vfs?: Record<string, string> };
    vfs?: Record<string, string>;
  };
  const vfs = fontsObj.pdfMake?.vfs ?? fontsObj.vfs ?? (fontsObj as unknown as Record<string, string>);

  if (typeof pdfMake.addVirtualFileSystem === 'function') {
    pdfMake.addVirtualFileSystem(vfs);
  } else {
    pdfMake.vfs = vfs;
  }

  let docDef: TDocumentDefinitions;
  if (prepared.record.type === 'obyektivka') {
    docDef = buildObyektivkaPdfDef(prepared.record.data as ObyektivkaData, script);
  } else if (prepared.record.type === 'cv') {
    docDef = buildCvPdfDef(prepared.record.data as CvData, script);
  } else {
    docDef = buildArizaPdfDef(prepared.record.data as ArizaData, script);
  }

  pdfMake.createPdf(docDef).download(prepared.filenames.pdf);
}
