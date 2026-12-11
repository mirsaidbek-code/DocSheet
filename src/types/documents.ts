export type DocumentType = 'obyektivka' | 'cv' | 'ariza';

export type ScriptType = 'latn' | 'cyrl';

export type CvTemplateId = 'classic' | 'modern' | 'minimal-ats';

export type ArizaPresetType =
  | 'ishga-kirish'
  | 'ishdan-boshas'
  | 'mehnat-tatili'
  | 'moddiy-yordam'
  | 'erkin';

export interface BasePersonInfo {
  fullName: string;
  birthDate?: string;
  birthPlace?: string;
  phone?: string;
  email?: string;
  address?: string;
  photoAssetId?: string | null;
  links?: string[];
}

export interface WorkExperienceItem {
  id: string;
  startDate: string;
  endDate?: string;
  isCurrent?: boolean;
  organization: string;
  position: string;
  description?: string;
}

export interface EducationItem {
  id: string;
  startYear: string;
  endYear?: string;
  institution: string;
  degree?: string;
  specialty?: string;
}

export interface RelativeItem {
  id: string;
  relation: string;
  fullName: string;
  birthYearAndPlace: string;
  workplaceAndPosition: string;
  residence: string;
}

export interface ObyektivkaData {
  person: BasePersonInfo;
  currentRoleSince?: string;
  nationality?: string;
  partyMembership?: string;
  educationLevel?: string;
  graduatedInfo?: string;
  specialty?: string;
  academicDegree?: string;
  academicTitle?: string;
  foreignLanguages?: string;
  stateAwards?: string;
  deputyStatus?: string;
  workHistory: WorkExperienceItem[];
  relatives: RelativeItem[];
}

export interface CvData {
  templateId: CvTemplateId;
  person: BasePersonInfo;
  targetRole: string;
  summary?: string;
  workHistory: WorkExperienceItem[];
  education: EducationItem[];
  skills: string[];
  preserveSkillScript?: boolean;
  languages: Array<{ name: string; level: string }>;
  certifications?: string[];
}

export interface ArizaData {
  presetType: ArizaPresetType;
  recipientOrg: string;
  recipientTitle: string;
  recipientName: string;
  senderTitle?: string;
  senderName: string;
  senderPhone?: string;
  body: string;
  date: string;
}

export interface MasterProfile {
  person: BasePersonInfo;
  workHistory: WorkExperienceItem[];
  education: EducationItem[];
  updatedAt: string;
}

export interface DocumentRecord<
  T extends ObyektivkaData | CvData | ArizaData = ObyektivkaData | CvData | ArizaData,
> {
  id: string;
  type: DocumentType;
  title: string;
  sourceScript: ScriptType;
  targetScript: ScriptType;
  updatedAt: string;
  data: T;
}
