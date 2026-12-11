'use client';

import { useState } from 'react';
import { Sparkles, Check, X } from 'lucide-react';
import type { AiFieldType } from '@/lib/ai/types';
import type { ScriptType } from '@/types/documents';
import { loadAiPrivacyAck, saveAiPrivacyAck } from '@/lib/storage/localStore';

interface AiPolishButtonProps {
  text: string;
  fieldType: AiFieldType;
  script: ScriptType;
  onApply: (newText: string) => void;
}

export function AiPolishButton({ text, fieldType, script, onApply }: AiPolishButtonProps) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [note, setNote] = useState<string>('');
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  async function runPolish() {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, fieldType, script }),
      });
      const data = (await res.json()) as { polishedText?: string; note?: string };
      if (data.polishedText) {
        setSuggestion(data.polishedText);
        setNote(data.note ?? '');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClick() {
    if (!loadAiPrivacyAck()) {
      setShowPrivacyModal(true);
      return;
    }
    void runPolish();
  }

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {loading ? 'Sayqallanmoqda...' : 'AI bilan sayqallash'}
      </button>

      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              AI maxfiylik eslatmasi
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Faqat siz tanlagan ushbu bitta matn maydoni qayta ishlanadi. F.I.O., telefon,
              manzil, qarindoshlar jadvali va 3×4 rasm hech qachon yuborilmaydi.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={() => {
                  saveAiPrivacyAck();
                  setShowPrivacyModal(false);
                  void runPolish();
                }}
                className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800"
              >
                Tushundim, davom etish
              </button>
            </div>
          </div>
        </div>
      )}

      {suggestion && (
        <div className="mt-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs dark:border-blue-800 dark:bg-blue-950/40">
          <div className="font-semibold text-blue-800 dark:text-blue-300">AI taklifi:</div>
          <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">{suggestion}</p>
          {note && <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{note}</p>}
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                onApply(suggestion);
                setSuggestion(null);
              }}
              className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1 font-medium text-white hover:bg-blue-800"
            >
              <Check className="h-3.5 w-3.5" /> Qo‘llash
            </button>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <X className="h-3.5 w-3.5" /> Bekor qilish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
