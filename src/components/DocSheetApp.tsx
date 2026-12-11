'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Eye,
  FileSpreadsheet,
  FileText,
  Languages,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  ArizaData,
  CvData,
  DocumentRecord,
  DocumentType,
  MasterProfile,
  ObyektivkaData,
} from '@/types/documents';
import { createDocumentSnapshot } from '@/lib/export/documentMapper';
import { exportDocumentToDocx } from '@/lib/export/docxExport';
import { exportDocumentToPdf } from '@/lib/export/pdfExport';
import { exportDocumentToCsv, exportDocumentToXlsx } from '@/lib/export/excelExport';
import {
  clearAllAppData,
  loadDocuments,
  loadMasterProfile,
  loadTheme,
  saveDocuments,
  saveMasterProfile,
  saveTheme,
  type ThemeMode,
} from '@/lib/storage/localStore';
import {
  getSampleAriza,
  getSampleCv,
  getSampleObyektivka,
} from '@/lib/samples/sampleData';
import { OBYEKTIVKA_STEPS, ObyektivkaForm } from '@/components/forms/ObyektivkaForm';
import { CV_STEPS, CvForm } from '@/components/forms/CvForm';
import { ARIZA_STEPS, ArizaForm } from '@/components/forms/ArizaForm';
import { DocumentPreview } from '@/components/previews/DocumentPreview';
import { SpreadsheetPanel } from '@/components/SpreadsheetPanel';

type ActiveModule = DocumentType | 'spreadsheet';

function createInitialDocs(): DocumentRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'init-obyektivka',
      type: 'obyektivka',
      title: 'Karimov Jasur — Obyektivka',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: now,
      data: getSampleObyektivka(),
    },
    {
      id: 'init-cv',
      type: 'cv',
      title: 'Karimov Jasur — Rezyume',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: now,
      data: getSampleCv(),
    },
    {
      id: 'init-ariza',
      type: 'ariza',
      title: 'Karimov Jasur — Ariza',
      sourceScript: 'latn',
      targetScript: 'latn',
      updatedAt: now,
      data: getSampleAriza(),
    },
  ];
}

export function DocSheetApp() {
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [docs, setDocs] = useState<DocumentRecord[]>([]);
  const [profile, setProfile] = useState<MasterProfile | null>(null);
  const [activeModule, setActiveModule] = useState<ActiveModule>('obyektivka');
  const [activeDocId, setActiveDocId] = useState<string>('');
  const [step, setStep] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(0.78);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [exporting, setExporting] = useState<string>('');

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2800);
  }

  useEffect(() => {
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');

    const storedDocs = loadDocuments();
    const initialDocs = storedDocs.length > 0 ? storedDocs : createInitialDocs();
    if (storedDocs.length === 0) {
      saveDocuments(initialDocs);
    }
    setDocs(initialDocs);
    setActiveDocId(initialDocs[0].id);
    setProfile(loadMasterProfile());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      const res = saveDocuments(docs);
      if (!res.ok && res.error) notify(res.error);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [docs, hydrated]);

  const activeDoc = useMemo(() => {
    const found = docs.find((d) => d.id === activeDocId);
    if (found) return found;
    return docs[0] ?? null;
  }, [docs, activeDocId]);

  const moduleDocs = useMemo(() => {
    if (activeModule === 'spreadsheet') return docs;
    return docs.filter((d) => d.type === activeModule);
  }, [docs, activeModule]);

  const steps = useMemo(() => {
    if (!activeDoc) return [];
    if (activeDoc.type === 'obyektivka') return OBYEKTIVKA_STEPS;
    if (activeDoc.type === 'cv') return CV_STEPS;
    return ARIZA_STEPS;
  }, [activeDoc]);

  function toggleTheme() {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    saveTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }

  function switchModule(mod: ActiveModule) {
    setActiveModule(mod);
    setStep(0);
    if (mod === 'spreadsheet') return;
    const existing = docs.find((d) => d.type === mod);
    if (existing) {
      setActiveDocId(existing.id);
    } else {
      const created = createDocumentSnapshot(
        mod,
        profile ? 'from-profile' : 'blank',
        profile,
        `doc-${Date.now()}`,
      );
      setDocs((prev) => [created, ...prev]);
      setActiveDocId(created.id);
    }
  }

  function updateActiveDoc(updater: (doc: DocumentRecord) => DocumentRecord) {
    if (!activeDoc) return;
    setDocs((prev) =>
      prev.map((d) =>
        d.id === activeDoc.id
          ? { ...updater(d), updatedAt: new Date().toISOString() }
          : d,
      ),
    );
  }

  function handleCreateNew(mode: 'from-profile' | 'blank') {
    const targetType: DocumentType =
      activeModule === 'spreadsheet' ? (activeDoc?.type ?? 'obyektivka') : activeModule;
    const created = createDocumentSnapshot(targetType, mode, profile, `doc-${Date.now()}`);
    setDocs((prev) => [created, ...prev]);
    setActiveDocId(created.id);
    setStep(0);
    notify(
      mode === 'blank'
        ? 'Yangi bo‘sh hujjat yaratildi (profil o‘zgarmadi).'
        : 'Asosiy profildan yangi hujjat yaratildi.',
    );
  }

  function handleDuplicate() {
    if (!activeDoc) return;
    const copy: DocumentRecord = {
      ...structuredClone(activeDoc),
      id: `doc-${Date.now()}`,
      title: `${activeDoc.title} (nusxa)`,
      updatedAt: new Date().toISOString(),
    };
    setDocs((prev) => [copy, ...prev]);
    setActiveDocId(copy.id);
    notify('Hujjat nusxasi yaratildi.');
  }

  function handleSaveToProfile() {
    if (!activeDoc) return;
    let nextProfile: MasterProfile | null = null;
    const now = new Date().toISOString();

    if (activeDoc.type === 'obyektivka') {
      const d = activeDoc.data as ObyektivkaData;
      nextProfile = {
        person: structuredClone(d.person),
        workHistory: structuredClone(d.workHistory),
        education: profile?.education ?? [],
        updatedAt: now,
      };
    } else if (activeDoc.type === 'cv') {
      const d = activeDoc.data as CvData;
      nextProfile = {
        person: structuredClone(d.person),
        workHistory: structuredClone(d.workHistory),
        education: structuredClone(d.education),
        updatedAt: now,
      };
    } else {
      const d = activeDoc.data as ArizaData;
      nextProfile = {
        person: {
          ...(profile?.person ?? { fullName: '' }),
          fullName: d.senderName.replace(/(dan|дан)$/i, '').trim(),
          phone: d.senderPhone ?? profile?.person.phone,
        },
        workHistory: profile?.workHistory ?? [],
        education: profile?.education ?? [],
        updatedAt: now,
      };
    }

    if (nextProfile) {
      saveMasterProfile(nextProfile);
      setProfile(nextProfile);
      notify('Ma’lumotlar asosiy profilga saqlandi (boshqa hujjatlarda ishlatish mumkin).');
    }
  }

  function handleLoadSample() {
    if (!activeDoc) return;
    updateActiveDoc((doc) => {
      if (doc.type === 'obyektivka') return { ...doc, data: getSampleObyektivka() };
      if (doc.type === 'cv') return { ...doc, data: getSampleCv() };
      return { ...doc, data: getSampleAriza() };
    });
    notify('Namuna ma’lumotlar yuklandi.');
  }

  async function runExport(kind: 'pdf' | 'docx' | 'xlsx' | 'csv') {
    if (!activeDoc) return;
    setExporting(kind);
    try {
      if (kind === 'pdf') await exportDocumentToPdf(activeDoc);
      if (kind === 'docx') await exportDocumentToDocx(activeDoc);
      if (kind === 'xlsx') await exportDocumentToXlsx(activeDoc);
      if (kind === 'csv') exportDocumentToCsv(activeDoc);
      notify(`${kind.toUpperCase()} fayl yuklab olindi.`);
    } catch {
      notify(`${kind.toUpperCase()} eksportida xatolik yuz berdi.`);
    } finally {
      setExporting('');
    }
  }

  if (!hydrated || !activeDoc) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        DocSheet yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 lg:pb-6">
      {/* Top Official Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 font-bold text-white shadow-sm">
              DS
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                DocSheet
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Obyektivka • Rezyume/CV • Ariza • Excel/CSV
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                ['obyektivka', 'Obyektivka'],
                ['cv', 'Rezyume / CV'],
                ['ariza', 'Ariza'],
                ['spreadsheet', 'CSV / Excel'],
              ] as Array<[ActiveModule, string]>
            ).map(([id, text]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchModule(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeModule === id
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {text}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              title="Dark / Light rejim"
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              title="Barcha ma’lumotlarni tozalash"
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/70 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tozalash</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toolbar: Drafts, Transliteration, Exports */}
      <div className="no-print border-b border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeDoc.id}
              onChange={(e) => setActiveDocId(e.target.value)}
              className="max-w-[220px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {moduleDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleCreateNew('blank')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Nusxa ko‘chirish xizmati yoki yangi shaxs uchun bo‘sh hujjat"
            >
              <Plus className="h-3.5 w-3.5" /> Bo‘sh
            </button>

            {profile && (
              <button
                type="button"
                onClick={() => handleCreateNew('from-profile')}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
              >
                <UserCheck className="h-3.5 w-3.5" /> Profildan
              </button>
            )}

            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Copy className="h-3.5 w-3.5" /> Nusxa
            </button>

            <button
              type="button"
              onClick={handleSaveToProfile}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Save className="h-3.5 w-3.5" /> Profilga
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Sparkles className="h-3.5 w-3.5" /> Namuna
            </button>

            {docs.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const remaining = docs.filter((d) => d.id !== activeDoc.id);
                  setDocs(remaining);
                  setActiveDocId(remaining[0].id);
                  notify('Qoralama o‘chirildi.');
                }}
                className="rounded-lg border border-red-200 p-1.5 text-red-500 hover:bg-red-50 dark:border-red-900"
                title="Qoralamani o‘chirish"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lotin <-> Kirill toggle */}
            <button
              type="button"
              onClick={() =>
                updateActiveDoc((doc) => ({
                  ...doc,
                  targetScript: doc.targetScript === 'latn' ? 'cyrl' : 'latn',
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
            >
              <Languages className="h-3.5 w-3.5" />
              {activeDoc.targetScript === 'latn' ? 'Lotin → Kirill' : 'Kirill → Lotin'}
            </button>

            <button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => void runExport('pdf')}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" />
              {exporting === 'pdf' ? '...' : 'PDF'}
            </button>

            <button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => void runExport('docx')}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              <FileText className="h-3.5 w-3.5" />
              {exporting === 'docx' ? '...' : 'Word (.docx)'}
            </button>

            <button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() => void runExport('xlsx')}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              {exporting === 'xlsx' ? '...' : 'Excel'}
            </button>

            <button
              type="button"
              onClick={() => void runExport('csv')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              CSV
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Printer className="h-3.5 w-3.5" /> Chop
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-4 py-5">
        {activeModule === 'spreadsheet' ? (
          <SpreadsheetPanel
            activeDoc={activeDoc}
            allDocs={docs}
            onImported={(imported) => {
              setDocs(imported);
              if (imported[0]) setActiveDocId(imported[0].id);
            }}
            onNotify={notify}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Form Column */}
            <section className="no-print space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {/* Stepper Pills */}
                <div className="mb-4 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-slate-800">
                  {steps.map((labelText, idx) => (
                    <button
                      key={labelText}
                      type="button"
                      onClick={() => setStep(idx)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                        step === idx
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {labelText}
                    </button>
                  ))}
                </div>

                {activeDoc.type === 'obyektivka' && (
                  <ObyektivkaForm
                    data={activeDoc.data as ObyektivkaData}
                    step={step}
                    onChange={(next) =>
                      updateActiveDoc((d) => ({
                        ...d,
                        title: next.person.fullName
                          ? `${next.person.fullName} — Obyektivka`
                          : d.title,
                        data: next,
                      }))
                    }
                  />
                )}

                {activeDoc.type === 'cv' && (
                  <CvForm
                    data={activeDoc.data as CvData}
                    step={step}
                    script={activeDoc.targetScript}
                    onChange={(next) =>
                      updateActiveDoc((d) => ({
                        ...d,
                        title: next.person.fullName
                          ? `${next.person.fullName} — Rezyume`
                          : d.title,
                        data: next,
                      }))
                    }
                  />
                )}

                {activeDoc.type === 'ariza' && (
                  <ArizaForm
                    data={activeDoc.data as ArizaData}
                    step={step}
                    script={activeDoc.targetScript}
                    onChange={(next) =>
                      updateActiveDoc((d) => ({
                        ...d,
                        title: next.senderName ? `${next.senderName} — Ariza` : d.title,
                        data: next,
                      }))
                    }
                  />
                )}

                {/* Desktop Stepper Nav */}
                <div className="mt-5 hidden items-center justify-between border-t border-slate-200 pt-3 lg:flex dark:border-slate-800">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
                  >
                    ← Oldingi
                  </button>
                  <span className="text-xs text-slate-400">
                    {step + 1} / {steps.length} • Avtosaqlash yoqilgan
                  </span>
                  <button
                    type="button"
                    disabled={step >= steps.length - 1}
                    onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
                  >
                    Keyingi →
                  </button>
                </div>
              </div>
            </section>

            {/* Right Desktop Live A4 Preview */}
            <section className="hidden lg:col-span-7 lg:block">
              <div className="no-print mb-3 flex items-center justify-between">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  A4 Live Preview ({activeDoc.targetScript === 'cyrl' ? 'Kirill' : 'Lotin'})
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                  {[0.65, 0.78, 0.92, 1].map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZoom(z)}
                      className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                        zoom === z
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {Math.round(z * 100)}%
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-auto rounded-2xl border border-slate-200 bg-slate-200/70 p-5 dark:border-slate-800 dark:bg-slate-950/60">
                <div
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top center',
                    height: `${Math.round(1123 * zoom)}px`,
                  }}
                >
                  <DocumentPreview record={activeDoc} />
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Stepper + Preview Bar */}
      {activeModule !== 'spreadsheet' && (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Oldingi
          </button>
          <button
            type="button"
            onClick={() => setMobilePreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow"
          >
            <Eye className="h-4 w-4" /> Ko‘rish (A4)
          </button>
          <button
            type="button"
            disabled={step >= steps.length - 1}
            onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Keyingi
          </button>
        </div>
      )}

      {/* Mobile Preview Modal */}
      {mobilePreviewOpen && (
        <div className="no-print fixed inset-0 z-50 flex flex-col bg-slate-900/90">
          <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900 px-4 py-3 text-white">
            <span className="text-sm font-semibold">Hujjat ko‘rinishi (A4)</span>
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="rounded-lg bg-slate-800 p-1.5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-3">
            <div className="origin-top-left scale-[0.44] sm:scale-[0.72]">
              <DocumentPreview record={activeDoc} />
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {resetModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Barcha ma’lumotlarni tozalash?
            </h3>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              Qurilmangizda saqlangan barcha qoralamalar, profil va rasmlar o‘chiriladi. Bu
              amalni ortga qaytarib bo‘lmaydi.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllAppData();
                  const fresh = createInitialDocs();
                  saveDocuments(fresh);
                  setDocs(fresh);
                  setProfile(null);
                  setActiveDocId(fresh[0].id);
                  setResetModalOpen(false);
                  notify('Barcha ma’lumotlar tozalandi.');
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Ha, tozalash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed right-4 bottom-20 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg lg:bottom-5 dark:bg-blue-700">
          {toast}
        </div>
      )}
    </div>
  );
}
