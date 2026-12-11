import type {
  ArizaData,
  CvData,
  DocumentRecord,
  DocumentType,
  MasterProfile,
  ObyektivkaData,
  ScriptType,
} from '../../types/documents.ts';
import { transliterateText } from '../transliterate/uzbek.ts';
import { buildDocumentFilename } from './filename.ts';

function cloneData<T>(value: T): T {
  return structuredClone(value);
}

/**
 * Creates an isolated Document Snapshot either from MasterProfile or completely blank
 * (for copy-shop operators creating a document for a new customer without touching MasterProfile).
 */
export function createDocumentSnapshot(
  type: DocumentType,
  mode: 'from-profile' | 'blank',
  profile: MasterProfile | null,
  id: string,
  nowIso: string = new Date().toISOString(),
): DocumentRecord {
  const useProfile = mode === 'from-profile' && profile !== null;
  const basePerson = useProfile
    ? cloneData(profile.person)
    : { fullName: '', phone: '', email: '', address: '', photoAssetId: null, links: [] };

  const baseWork = useProfile ? cloneData(profile.workHistory) : [];
  const baseEducation = useProfile ? cloneData(profile.education) : [];

  if (type === 'obyektivka') {
    const data: ObyektivkaData = {
      person: basePerson,
      partyMembership: 'yo‘q',
      academicDegree: 'yo‘q',
      academicTitle: 'yo‘q',
      stateAwards: 'yo‘q',
      deputyStatus: 'yo‘q',
      workHistory: baseWork,
      relatives: [],
    };
    return {
      id,
      type: 'obyektivka',
      title: basePerson.fullName ? `${basePerson.fullName} — Obyektivka` : 'Yangi Obyektivka',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: nowIso,
      data,
    };
  }

  if (type === 'cv') {
    const data: CvData = {
      templateId: 'modern',
      person: basePerson,
      targetRole: '',
      summary: '',
      workHistory: baseWork,
      education: baseEducation,
      skills: [],
      preserveSkillScript: true,
      languages: [],
      certifications: [],
    };
    return {
      id,
      type: 'cv',
      title: basePerson.fullName ? `${basePerson.fullName} — Rezyume` : 'Yangi Rezyume',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: nowIso,
      data,
    };
  }

  const arizaData: ArizaData = {
    presetType: 'ishga-kirish',
    recipientOrg: '',
    recipientTitle: '',
    recipientName: '',
    senderTitle: '',
    senderName: basePerson.fullName,
    senderPhone: basePerson.phone ?? '',
    body: '',
    date: nowIso.slice(0, 10),
  };

  return {
    id,
    type: 'ariza',
    title: basePerson.fullName ? `${basePerson.fullName} — Ariza` : 'Yangi Ariza',
    sourceScript: 'latn',
    targetScript: 'latn',
    updatedAt: nowIso,
    data: arizaData,
  };
}

/**
 * Prepares a document record for rendering/export (PDF, DOCX, Excel) by applying
 * lossless transliteration from sourceScript -> targetScript without mutating the original draft.
 */
export function prepareDocumentForExport<T extends ObyektivkaData | CvData | ArizaData>(
  record: DocumentRecord<T>,
  overrideScript?: ScriptType,
): {
  record: DocumentRecord<T>;
  filenames: {
    pdf: string;
    docx: string;
    xlsx: string;
    csv: string;
  };
} {
  const targetScript = overrideScript ?? record.targetScript;
  const t = (val: string | undefined, preserveTokens?: string[]): string =>
    val ? transliterateText(val, record.sourceScript, targetScript, { preserveTokens }) : '';

  const cloned = cloneData(record);
  cloned.targetScript = targetScript;

  let fullNameForFile = '';

  if (cloned.type === 'obyektivka') {
    const d = cloned.data as ObyektivkaData;
    fullNameForFile = d.person.fullName;
    d.person.fullName = t(d.person.fullName);
    d.person.birthDate = t(d.person.birthDate);
    d.person.birthPlace = t(d.person.birthPlace);
    d.person.address = t(d.person.address);
    d.currentRoleSince = t(d.currentRoleSince);
    d.nationality = t(d.nationality);
    d.partyMembership = t(d.partyMembership);
    d.educationLevel = t(d.educationLevel);
    d.graduatedInfo = t(d.graduatedInfo);
    d.specialty = t(d.specialty);
    d.academicDegree = t(d.academicDegree);
    d.academicTitle = t(d.academicTitle);
    d.foreignLanguages = t(d.foreignLanguages);
    d.stateAwards = t(d.stateAwards);
    d.deputyStatus = t(d.deputyStatus);
    d.workHistory = d.workHistory.map((w) => ({
      ...w,
      organization: t(w.organization),
      position: t(w.position),
      description: t(w.description),
    }));
    d.relatives = d.relatives.map((r) => ({
      ...r,
      relation: t(r.relation),
      fullName: t(r.fullName),
      birthYearAndPlace: t(r.birthYearAndPlace),
      workplaceAndPosition: t(r.workplaceAndPosition),
      residence: t(r.residence),
    }));
  } else if (cloned.type === 'cv') {
    const d = cloned.data as CvData;
    fullNameForFile = d.person.fullName;
    const preserve = d.preserveSkillScript ? d.skills : [];
    d.person.fullName = t(d.person.fullName);
    d.person.address = t(d.person.address);
    // Email, phone, links intentionally preserved untouched
    d.targetRole = t(d.targetRole, preserve);
    d.summary = t(d.summary, preserve);
    d.workHistory = d.workHistory.map((w) => ({
      ...w,
      organization: t(w.organization, preserve),
      position: t(w.position, preserve),
      description: t(w.description, preserve),
    }));
    d.education = d.education.map((e) => ({
      ...e,
      institution: t(e.institution),
      degree: t(e.degree),
      specialty: t(e.specialty),
    }));
    if (!d.preserveSkillScript) {
      d.skills = d.skills.map((s) => t(s));
    }
    d.languages = d.languages.map((l) => ({
      name: t(l.name),
      level: t(l.level),
    }));
    d.certifications = d.certifications?.map((c) => t(c, preserve));
  } else {
    const d = cloned.data as ArizaData;
    fullNameForFile = d.senderName;
    d.recipientOrg = t(d.recipientOrg);
    d.recipientTitle = t(d.recipientTitle);
    d.recipientName = t(d.recipientName);
    d.senderTitle = t(d.senderTitle);
    d.senderName = t(d.senderName);
    d.body = t(d.body);
  }

  return {
    record: cloned,
    filenames: {
      pdf: buildDocumentFilename(fullNameForFile, cloned.type, 'pdf'),
      docx: buildDocumentFilename(fullNameForFile, cloned.type, 'docx'),
      xlsx: buildDocumentFilename(fullNameForFile, cloned.type, 'xlsx'),
      csv: buildDocumentFilename(fullNameForFile, cloned.type, 'csv'),
    },
  };
}
