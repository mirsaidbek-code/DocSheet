'use client';

import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { DocumentRecord } from '@/types/documents';
import {
  prepareRegistrySheet,
  prepareSingleDocumentSheets,
} from '@/lib/export/csvExcelFormatter';
import { prepareDocumentForExport } from '@/lib/export/documentMapper';
import {
  exportDocumentToCsv,
  exportDocumentToXlsx,
  exportRegistryToCsv,
  exportRegistryToXlsx,
} from '@/lib/export/excelExport';
import { exportBackupJson, importBackupJson } from '@/lib/storage/localStore';
import { triggerBlobDownload } from '@/lib/export/downloadHelper';

interface SpreadsheetPanelProps {
  activeDoc: DocumentRecord;
  allDocs: DocumentRecord[];
  onImported: (docs: DocumentRecord[]) => void;
  onNotify: (msg: string) => void;
}

export function SpreadsheetPanel({
  activeDoc,
  allDocs,
  onImported,
  onNotify,
}: SpreadsheetPanelProps) {
  const [mode, setMode] = useState<'current' | 'registry'>('current');
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const prepared = prepareDocumentForExport(activeDoc);
  const currentSheets = prepareSingleDocumentSheets(prepared.record);
  const registrySheet = prepareRegistrySheet(allDocs);

  const visibleSheet =
    mode === 'registry'
      ? registrySheet
      : (currentSheets[activeSheetIdx] ?? currentSheets[0]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('current');
              setActiveSheetIdx(0);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === 'current'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Joriy hujjat jadvallari ({currentSheets.length} varaq)
          </button>
          <button
            type="button"
            onClick={() => setMode('registry')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === 'registry'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Barcha qoralamalar reyestri ({allDocs.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              if (mode === 'registry') {
                await exportRegistryToXlsx(allDocs);
              } else {
                await exportDocumentToXlsx(activeDoc);
              }
              onNotify('Excel (.xlsx) fayl yuklab olindi.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <FileSpreadsheet className="h-4 w-4" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => {
              if (mode === 'registry') {
                exportRegistryToCsv(allDocs);
              } else {
                exportDocumentToCsv(activeDoc);
              }
              onNotify('CSV (UTF-8 BOM) fayl yuklab olindi.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-4 w-4" /> CSV (UTF-8 BOM)
          </button>
        </div>
      </div>

      {mode === 'current' && currentSheets.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {currentSheets.map((s, idx) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setActiveSheetIdx(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                activeSheetIdx === idx
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="bg-blue-700 text-white">
              {visibleSheet.headers.map((h, i) => (
                <th key={i} className="whitespace-nowrap px-3.5 py-2.5 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleSheet.rows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleSheet.headers.length}
                  className="px-4 py-8 text-center text-slate-400"
                >
                  Jadvalda ma’lumot yo‘q
                </td>
              </tr>
            ) : (
              visibleSheet.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="max-w-xs px-3.5 py-2 text-slate-800 dark:text-slate-200"
                    >
                      {cell || '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            JSON zaxira nusxa (Backup / Restore)
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Barcha qoralamalaringizni boshqa qurilmaga ko‘chirish uchun saqlab oling.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const json = exportBackupJson();
              triggerBlobDownload(
                new Blob([json], { type: 'application/json' }),
                `DocSheet_Backup_${new Date().toISOString().slice(0, 10)}.json`,
              );
              onNotify('JSON zaxira fayl yuklab olindi.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" /> Zaxira (.json)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                const res = importBackupJson(String(reader.result ?? ''));
                if (res.ok && res.docs) {
                  onImported(res.docs);
                  onNotify('Zaxira muvaffaqiyatli tiklandi.');
                } else {
                  onNotify(res.error ?? 'Import xatoligi.');
                }
              };
              reader.readAsText(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
          >
            <Upload className="h-3.5 w-3.5" /> Tiklash
          </button>
        </div>
      </div>
    </div>
  );
}
