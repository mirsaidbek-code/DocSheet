import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type {
  ArizaData,
  CvData,
  DocumentRecord,
  ObyektivkaData,
  ScriptType,
} from '../../types/documents.ts';
import { prepareDocumentForExport } from './documentMapper.ts';
import { dataUrlToUint8Array, triggerBlobDownload } from './downloadHelper.ts';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const THIN_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '334155' },
};

function label(script: ScriptType, latn: string, cyrl: string): string {
  return script === 'cyrl' ? cyrl : latn;
}

function formatRange(start: string, end?: string, isCurrent?: boolean, script: ScriptType = 'latn'): string {
  const curr = script === 'cyrl' ? 'ҳозирги вақтгача' : 'hozirgi vaqtgacha';
  if (isCurrent) return `${start} – ${curr}`;
  return end ? `${start} – ${end}` : start;
}

function buildObyektivkaDoc(d: ObyektivkaData, script: ScriptType): Document {
  const font = 'Times New Roman';
  const photoBytes = d.person.photoAssetId ? dataUrlToUint8Array(d.person.photoAssetId) : null;

  const photoCellChildren: Paragraph[] = photoBytes
    ? [
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [
            new ImageRun({
              type: 'jpg',
              data: photoBytes,
              transformation: { width: 113, height: 151 }, // 30x40 mm
            }),
          ],
        }),
      ]
    : [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: '3×4 rasm', font, size: 18, color: '64748B' })],
        }),
      ];

  const topHeaderTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 75, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 80 },
                children: [
                  new TextRun({
                    text: label(script, 'MA’LUMOTNOMA', 'МАЪЛУМОТНОМА'),
                    bold: true,
                    font,
                    size: 26,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { after: 140 },
                children: [
                  new TextRun({
                    text: d.person.fullName || '—',
                    bold: true,
                    font,
                    size: 24,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: d.currentRoleSince || '',
                    font,
                    size: 22,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            children: photoCellChildren,
          }),
        ],
      }),
    ],
  });

  const bioPairs: Array<[string, string, string, string]> = [
    [
      label(script, 'Tug‘ilgan yili:', 'Туғилган йили:'),
      d.person.birthDate || '—',
      label(script, 'Tug‘ilgan joyi:', 'Туғилган жойи:'),
      d.person.birthPlace || '—',
    ],
    [
      label(script, 'Millati:', 'Миллати:'),
      d.nationality || '—',
      label(script, 'Partiyaviyligi:', 'Партиявийлиги:'),
      d.partyMembership || label(script, 'yo‘q', 'йўқ'),
    ],
    [
      label(script, 'Ma’lumoti:', 'Маълумоти:'),
      d.educationLevel || '—',
      label(script, 'Tamomlagan:', 'Тамомлаган:'),
      d.graduatedInfo || '—',
    ],
    [
      label(script, 'Ma’lumoti bo‘yicha mutaxassisligi:', 'Маълумоти бўйича мутахассислиги:'),
      d.specialty || '—',
      label(script, 'Qaysi chet tillarini biladi:', 'Қайси чет тилларини билади:'),
      d.foreignLanguages || '—',
    ],
    [
      label(script, 'Ilmiy darajasi:', 'Илмий даражаси:'),
      d.academicDegree || label(script, 'yo‘q', 'йўқ'),
      label(script, 'Ilmiy unvoni:', 'Илмий унвони:'),
      d.academicTitle || label(script, 'yo‘q', 'йўқ'),
    ],
    [
      label(script, 'Davlat mukofotlari:', 'Давлат мукофотлари:'),
      d.stateAwards || label(script, 'yo‘q', 'йўқ'),
      label(script, 'Deputatligi:', 'Депутатлиги:'),
      d.deputyStatus || label(script, 'yo‘q', 'йўқ'),
    ],
  ];

  const bioTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: bioPairs.map(
      ([l1, v1, l2, v2]) =>
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 60 },
                  children: [
                    new TextRun({ text: `${l1} `, bold: true, font, size: 22 }),
                    new TextRun({ text: v1, font, size: 22 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 60 },
                  children: [
                    new TextRun({ text: `${l2} `, bold: true, font, size: 22 }),
                    new TextRun({ text: v2, font, size: 22 }),
                  ],
                }),
              ],
            }),
          ],
        }),
    ),
  });

  const workParagraphs = d.workHistory.map(
    (w) =>
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: `${formatRange(w.startDate, w.endDate, w.isCurrent, script)} — `,
            bold: true,
            font,
            size: 22,
          }),
          new TextRun({
            text: `${w.organization}${w.position ? `, ${w.position}` : ''}`,
            font,
            size: 22,
          }),
        ],
      }),
  );

  const relHeaderRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      label(script, 'Qarindoshligi', 'Қариндошлиги'),
      label(script, 'Familiyasi, ismi va otasining ismi', 'Фамилияси, исми ва отасининг исми'),
      label(script, 'Tug‘ilgan yili va joyi', 'Туғилган йили ва жойи'),
      label(script, 'Ish joyi va lavozimi', 'Иш жойи ва лавозими'),
      label(script, 'Turar joyi', 'Турар жойи'),
    ].map(
      (h) =>
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: 'EFF6FF' },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: h, bold: true, font, size: 20 })],
            }),
          ],
        }),
    ),
  });

  const relRows = d.relatives.map(
    (r) =>
      new TableRow({
        cantSplit: true,
        children: [
          r.relation,
          r.fullName,
          r.birthYearAndPlace,
          r.workplaceAndPosition,
          r.residence,
        ].map(
          (val) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: val || '—', font, size: 20 })],
                }),
              ],
            }),
        ),
      }),
  );

  const relativesTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: THIN_BORDERS,
    rows: [relHeaderRow, ...relRows],
  });

  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, bottom: 1134, left: 1417, right: 850 }, // 20mm, 25mm, 15mm
          },
        },
        children: [
          topHeaderTable,
          new Paragraph({ spacing: { before: 120, after: 80 }, children: [] }),
          bioTable,
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: label(script, 'MEHNAT FAOLIYATI', 'МЕҲНАТ ФАОЛИЯТИ'),
                bold: true,
                font,
                size: 24,
              }),
            ],
          }),
          ...workParagraphs,
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 260, after: 120 },
            children: [
              new TextRun({
                text: label(
                  script,
                  `${d.person.fullName || ''}ning yaqin qarindoshlari haqida MA’LUMOT`,
                  `${d.person.fullName || ''}нинг яқин қариндошлари ҳақида МАЪЛУМОТ`,
                ),
                bold: true,
                font,
                size: 22,
              }),
            ],
          }),
          relativesTable,
        ],
      },
    ],
  });
}

function buildCvDoc(d: CvData, script: ScriptType): Document {
  const font = 'Calibri';
  const contactLine = [d.person.phone, d.person.email, d.person.address, ...(d.person.links ?? [])]
    .filter(Boolean)
    .join('  •  ');

  const sectionTitle = (text: string) =>
    new Paragraph({
      spacing: { before: 220, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '1D4ED8' } },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, font, size: 22, color: '1D4ED8' })],
    });

  const children: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: d.person.fullName || '—', bold: true, font, size: 34, color: '0F172A' })],
    }),
    new Paragraph({
      spacing: { after: 60 },
      children: [new TextRun({ text: d.targetRole || '', bold: true, font, size: 24, color: '1D4ED8' })],
    }),
    new Paragraph({
      spacing: { after: 140 },
      children: [new TextRun({ text: contactLine, font, size: 20, color: '475569' })],
    }),
  ];

  if (d.summary) {
    children.push(
      sectionTitle(label(script, 'O‘zi haqida', 'Ўзи ҳақида')),
      new Paragraph({ children: [new TextRun({ text: d.summary, font, size: 22 })] }),
    );
  }

  if (d.workHistory.length > 0) {
    children.push(sectionTitle(label(script, 'Ish tajribasi', 'Иш тажрибаси')));
    for (const w of d.workHistory) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 20 },
          children: [
            new TextRun({ text: `${w.position} — ${w.organization}`, bold: true, font, size: 22 }),
            new TextRun({
              text: `   (${formatRange(w.startDate, w.endDate, w.isCurrent, script)})`,
              font,
              size: 20,
              color: '64748B',
            }),
          ],
        }),
      );
      if (w.description) {
        children.push(new Paragraph({ children: [new TextRun({ text: w.description, font, size: 21 })] }));
      }
    }
  }

  if (d.education.length > 0) {
    children.push(sectionTitle(label(script, 'Ta’lim', 'Таълим')));
    for (const e of d.education) {
      children.push(
        new Paragraph({
          spacing: { before: 80 },
          children: [
            new TextRun({ text: e.institution, bold: true, font, size: 22 }),
            new TextRun({
              text: ` (${e.startYear}${e.endYear ? `–${e.endYear}` : ''})`,
              font,
              size: 20,
              color: '64748B',
            }),
          ],
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: [e.degree, e.specialty].filter(Boolean).join(' — '),
              font,
              size: 21,
            }),
          ],
        }),
      );
    }
  }

  if (d.skills.length > 0) {
    children.push(
      sectionTitle(label(script, 'Ko‘nikmalar', 'Кўникмалар')),
      new Paragraph({ children: [new TextRun({ text: d.skills.join('  •  '), font, size: 21 })] }),
    );
  }

  if (d.languages.length > 0) {
    children.push(
      sectionTitle(label(script, 'Tillar', 'Тиллар')),
      new Paragraph({
        children: [
          new TextRun({
            text: d.languages.map((l) => `${l.name} (${l.level})`).join('  •  '),
            font,
            size: 21,
          }),
        ],
      }),
    );
  }

  return new Document({
    sections: [
      {
        properties: { page: { margin: { top: 1000, bottom: 1000, left: 1134, right: 1134 } } },
        children,
      },
    ],
  });
}

function buildArizaDoc(d: ArizaData, script: ScriptType): Document {
  const font = 'Times New Roman';
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({ width: { size: 48, type: WidthType.PERCENTAGE }, children: [new Paragraph('')] }),
          new TableCell({
            width: { size: 52, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({ children: [new TextRun({ text: d.recipientOrg, font, size: 26 })] }),
              new Paragraph({ children: [new TextRun({ text: d.recipientTitle, font, size: 26 })] }),
              new Paragraph({
                spacing: { after: 140 },
                children: [new TextRun({ text: d.recipientName, bold: true, font, size: 26 })],
              }),
              ...(d.senderTitle
                ? [new Paragraph({ children: [new TextRun({ text: d.senderTitle, font, size: 26 })] })]
                : []),
              new Paragraph({ children: [new TextRun({ text: d.senderName, bold: true, font, size: 26 })] }),
              ...(d.senderPhone
                ? [
                    new Paragraph({
                      children: [new TextRun({ text: `Tel: ${d.senderPhone}`, font, size: 24 })],
                    }),
                  ]
                : []),
            ],
          }),
        ],
      }),
    ],
  });

  const footerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: d.date, font, size: 26 })] })],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `___________   ${d.senderName.replace(/(dan|дан)$/i, '')}`,
                    font,
                    size: 26,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return new Document({
    sections: [
      {
        properties: { page: { margin: { top: 1134, bottom: 1134, left: 1700, right: 850 } } },
        children: [
          headerTable,
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 600, after: 300 },
            children: [
              new TextRun({
                text: label(script, 'A R I Z A', 'А Р И З А'),
                bold: true,
                font,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 },
            spacing: { after: 600, line: 360 },
            children: [new TextRun({ text: d.body, font, size: 26 })],
          }),
          footerTable,
        ],
      },
    ],
  });
}

export async function exportDocumentToDocx(record: DocumentRecord): Promise<void> {
  const prepared = prepareDocumentForExport(record);
  const script = prepared.record.targetScript;

  let doc: Document;
  if (prepared.record.type === 'obyektivka') {
    doc = buildObyektivkaDoc(prepared.record.data as ObyektivkaData, script);
  } else if (prepared.record.type === 'cv') {
    doc = buildCvDoc(prepared.record.data as CvData, script);
  } else {
    doc = buildArizaDoc(prepared.record.data as ArizaData, script);
  }

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, prepared.filenames.docx);
}
