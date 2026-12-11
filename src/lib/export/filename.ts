import type { DocumentType } from '../../types/documents.ts';

const DOC_TYPE_LABEL: Record<DocumentType, string> = {
  obyektivka: 'Obyektivka',
  cv: 'Rezyume',
  ariza: 'Ariza',
};

const ILLEGAL_FILENAME_CHARS = /[<>:"/\\|?*\x00-\x1F]+/g;

export function extractSurname(fullName: string | undefined): string {
  const cleaned = (fullName ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Hujjat';
  const firstToken = cleaned.split(' ')[0] ?? 'Hujjat';
  return firstToken.replace(/['’‘ʻʼ`]/g, '');
}

export function sanitizeFilenameSegment(segment: string): string {
  return segment
    .replace(ILLEGAL_FILENAME_CHARS, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Hujjat';
}

export function buildDocumentFilename(
  fullName: string | undefined,
  docType: DocumentType,
  extension: 'pdf' | 'docx' | 'xlsx' | 'csv',
): string {
  const surname = sanitizeFilenameSegment(extractSurname(fullName));
  const typeLabel = DOC_TYPE_LABEL[docType];
  return `${surname}_${typeLabel}.${extension}`;
}

export function buildRegistryFilename(
  date: Date,
  extension: 'xlsx' | 'csv',
): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `Hujjatlar_Royxati_${y}${m}${d}.${extension}`;
}
