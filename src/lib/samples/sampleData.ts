import type {
  ArizaData,
  ArizaPresetType,
  CvData,
  ObyektivkaData,
} from '../../types/documents.ts';

export const ARIZA_PRESETS: Record<
  ArizaPresetType,
  { label: string; defaultBody: string }
> = {
  'ishga-kirish': {
    label: 'Ishga qabul qilish haqida',
    defaultBody:
      'Meni 2026-yil ___-________ kunidan boshlab tashkilotingizga ________________ lavozimiga ishga qabul qilishingizni so‘rayman. Zarur hujjatlar ilova qilinmoqda.',
  },
  'ishdan-boshas': {
    label: 'O‘z xohishiga ko‘ra ishdan bo‘shash',
    defaultBody:
      'Meni 2026-yil ___-________ kunidan boshlab egallab turgan lavozimimdan o‘z xohishimga ko‘ra ishdan bo‘shatishingizni so‘rayman.',
  },
  'mehnat-tatili': {
    label: 'Mehnat ta’tili haqida',
    defaultBody:
      'Menga 2026-yil ___-________ kunidan boshlab ____ kalendar kun muddatga navbatdagi yillik mehnat ta’tilini berishingizni so‘rayman.',
  },
  'moddiy-yordam': {
    label: 'Moddiy yordam ajratish haqida',
    defaultBody:
      'Oilaviy sharoitim tufayli menga bir martalik moddiy yordam ajratishingizni so‘rayman.',
  },
  erkin: {
    label: 'Erkin matnli ariza',
    defaultBody: 'Sizdan quyidagi masala yuzasidan amaliy yordam berishingizni so‘rayman: ...',
  },
};

export function getSampleObyektivka(): ObyektivkaData {
  return {
    person: {
      fullName: 'Karimov Jasur Akmalovich',
      birthDate: '1995-yil 12-may',
      birthPlace: 'Toshkent shahri, Chilonzor tumani',
      phone: '+998 90 123 45 67',
      email: 'jasur.karimov@docsheet.uz',
      address: 'Toshkent shahri, Chilonzor tumani, 7-mavze, 12-uy, 45-xonadon',
      photoAssetId: null,
      links: [],
    },
    currentRoleSince:
      '2022-yil 10-yanvardan: «DocSheet Texnologiyalari» MChJ yetakchi dasturchisi',
    nationality: 'o‘zbek',
    partyMembership: 'yo‘q',
    educationLevel: 'Oliy',
    graduatedInfo: '2018-yil, Toshkent axborot texnologiyalari universiteti (kunduzgi)',
    specialty: 'Dasturiy injiniring',
    academicDegree: 'yo‘q',
    academicTitle: 'yo‘q',
    foreignLanguages: 'rus, ingliz tillari',
    stateAwards: 'yo‘q',
    deputyStatus: 'yo‘q',
    workHistory: [
      {
        id: 'wh-1',
        startDate: '2014',
        endDate: '2018',
        organization: 'Toshkent axborot texnologiyalari universiteti',
        position: 'Talaba',
      },
      {
        id: 'wh-2',
        startDate: '2018',
        endDate: '2022',
        organization: '«Raqamli Xizmatlar» MChJ',
        position: 'Frontend dasturchi',
      },
      {
        id: 'wh-3',
        startDate: '2022',
        isCurrent: true,
        organization: '«DocSheet Texnologiyalari» MChJ',
        position: 'Yetakchi dasturchi',
      },
    ],
    relatives: [
      {
        id: 'rel-1',
        relation: 'Otasi',
        fullName: 'Karimov Akmal Rustamovich',
        birthYearAndPlace: '1968-yil, Toshkent shahri',
        workplaceAndPosition: 'Toshkent mexanika zavodi, muhandis',
        residence: 'Toshkent shahri, Chilonzor tumani, 7-mavze, 12-uy',
      },
      {
        id: 'rel-2',
        relation: 'Onasi',
        fullName: 'Karimova Dilnoza Saidovna',
        birthYearAndPlace: '1971-yil, Toshkent viloyati',
        workplaceAndPosition: '142-umumta’lim maktabi, o‘qituvchi',
        residence: 'Toshkent shahri, Chilonzor tumani, 7-mavze, 12-uy',
      },
      {
        id: 'rel-3',
        relation: 'Ukasi',
        fullName: 'Karimov Sardor Akmalovich',
        birthYearAndPlace: '1999-yil, Toshkent shahri',
        workplaceAndPosition: '«Aloqa Bank» ATB, mutaxassis',
        residence: 'Toshkent shahri, Chilonzor tumani, 7-mavze, 12-uy',
      },
    ],
  };
}

export function getSampleCv(): CvData {
  return {
    templateId: 'modern',
    person: {
      fullName: 'Karimov Jasur Akmalovich',
      phone: '+998 90 123 45 67',
      email: 'jasur.karimov@docsheet.uz',
      address: 'Toshkent, O‘zbekiston',
      photoAssetId: null,
      links: ['https://github.com/mirsaidbek-code/DocSheet', 't.me/jasur_dev'],
    },
    targetRole: 'Senior Frontend / Full-Stack Dasturchi',
    summary:
      '5+ yillik tajribaga ega veb-dasturchi. Next.js, TypeScript va React yordamida tezkor, qulay va xavfsiz korporativ tizimlar hamda hujjat aylanishi platformalarini yaratishga ixtisoslashgan.',
    workHistory: [
      {
        id: 'cv-w1',
        startDate: '2022',
        isCurrent: true,
        organization: 'DocSheet Texnologiyalari MChJ',
        position: 'Yetakchi Frontend Dasturchi',
        description:
          'Next.js App Router asosida hujjat konstruktori arxitekturasini yaratdi, PDF va Word (.docx) eksport tezligini 3 barobar oshirdi.',
      },
      {
        id: 'cv-w2',
        startDate: '2018',
        endDate: '2022',
        organization: 'Raqamli Xizmatlar MChJ',
        position: 'Frontend Dasturchi',
        description:
          'Ichki CRM va HR portallari uchun mobilga moslashuvchan interfeyslar ishlab chiqdi.',
      },
    ],
    education: [
      {
        id: 'cv-e1',
        startYear: '2014',
        endYear: '2018',
        institution: 'Toshkent axborot texnologiyalari universiteti (TATU)',
        degree: 'Bakalavr',
        specialty: 'Dasturiy injiniring',
      },
    ],
    skills: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Excel', 'Git'],
    preserveSkillScript: true,
    languages: [
      { name: 'O‘zbek tili', level: 'Ona tili' },
      { name: 'Rus tili', level: 'C1' },
      { name: 'Ingliz tili', level: 'B2' },
    ],
    certifications: ['Meta Front-End Developer Certificate (2023)'],
  };
}

export function getSampleAriza(): ArizaData {
  return {
    presetType: 'ishga-kirish',
    recipientOrg: '«DocSheet Texnologiyalari» MChJ',
    recipientTitle: 'direktori',
    recipientName: 'A.R. Rustamovga',
    senderTitle: 'Toshkent sh., Chilonzor tumanida yashovchi',
    senderName: 'J.A. Karimovdan',
    senderPhone: '+998 90 123 45 67',
    body: 'Meni 2026-yil 15-dekabr kunidan boshlab tashkilotingizga Frontend dasturchi lavozimiga ishga qabul qilishingizni so‘rayman. Shaxsiy ma’lumotnoma (obyektivka) va rezyume ilova qilinmoqda.',
    date: '2026-12-11',
  };
}
