import type { DocumentRecord, MasterProfile } from '../../types/documents.ts';

const KEYS = {
  DOCS: 'docsheet:docs:v1',
  PROFILE: 'docsheet:profile:v1',
  THEME: 'docsheet:theme:v1',
  AI_ACK: 'docsheet:ai_ack:v1',
} as const;

export type ThemeMode = 'light' | 'dark';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadDocuments(): DocumentRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.DOCS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DocumentRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveDocuments(docs: DocumentRecord[]): { ok: boolean; error?: string } {
  if (!isBrowser()) return { ok: true };
  try {
    window.localStorage.setItem(KEYS.DOCS, JSON.stringify(docs));
    return { ok: true };
  } catch (err) {
    const msg =
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Brauzer xotirasi to‘ldi. Eski qoralamalarni o‘chiring yoki kichikroq rasm yuklang.'
        : 'Qoralamani saqlashda xatolik yuz berdi.';
    return { ok: false, error: msg };
  }
}

export function loadMasterProfile(): MasterProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(KEYS.PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as MasterProfile;
  } catch {
    return null;
  }
}

export function saveMasterProfile(profile: MasterProfile): { ok: boolean; error?: string } {
  if (!isBrowser()) return { ok: true };
  try {
    window.localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Profilni saqlashda xatolik yuz berdi.' };
  }
}

export function loadTheme(): ThemeMode {
  if (!isBrowser()) return 'light';
  const saved = window.localStorage.getItem(KEYS.THEME);
  return saved === 'dark' ? 'dark' : 'light';
}

export function saveTheme(theme: ThemeMode): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.THEME, theme);
}

export function loadAiPrivacyAck(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem(KEYS.AI_ACK) === '1';
}

export function saveAiPrivacyAck(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(KEYS.AI_ACK, '1');
}

export function clearAllAppData(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(KEYS.DOCS);
  window.localStorage.removeItem(KEYS.PROFILE);
  window.localStorage.removeItem(KEYS.AI_ACK);
}

export function exportBackupJson(): string {
  const payload = {
    app: 'DocSheet',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: loadMasterProfile(),
    documents: loadDocuments(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importBackupJson(raw: string): {
  ok: boolean;
  docs?: DocumentRecord[];
  profile?: MasterProfile | null;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw) as {
      documents?: DocumentRecord[];
      profile?: MasterProfile | null;
    };
    if (!Array.isArray(parsed.documents)) {
      return { ok: false, error: 'Noto‘g‘ri zaxira fayl formati.' };
    }
    saveDocuments(parsed.documents);
    if (parsed.profile) {
      saveMasterProfile(parsed.profile);
    }
    return { ok: true, docs: parsed.documents, profile: parsed.profile ?? null };
  } catch {
    return { ok: false, error: 'JSON faylni o‘qib bo‘lmadi.' };
  }
}
