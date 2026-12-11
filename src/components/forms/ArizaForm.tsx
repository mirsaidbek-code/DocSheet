'use client';

import type { ArizaData, ArizaPresetType, ScriptType } from '@/types/documents';
import { ARIZA_PRESETS } from '@/lib/samples/sampleData';
import { AiPolishButton } from '@/components/AiPolishButton';

interface ArizaFormProps {
  data: ArizaData;
  step: number;
  script: ScriptType;
  onChange: (next: ArizaData) => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const labelCls = 'mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300';

export const ARIZA_STEPS = ['1. Shablon va Kimga', '2. Kimdan', '3. Ariza matni va sana'];

export function ArizaForm({ data, step, script, onChange }: ArizaFormProps) {
  if (step === 0) {
    return (
      <div className="space-y-4">
        <div>
          <label className={labelCls}>Ariza turi (tayyor shablon)</label>
          <select
            className={inputCls}
            value={data.presetType}
            onChange={(e) => {
              const preset = e.target.value as ArizaPresetType;
              onChange({
                ...data,
                presetType: preset,
                body: ARIZA_PRESETS[preset].defaultBody,
              });
            }}
          >
            {(Object.keys(ARIZA_PRESETS) as ArizaPresetType[]).map((key) => (
              <option key={key} value={key}>
                {ARIZA_PRESETS[key].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Tashkilot nomi (Kimga)</label>
          <input
            className={inputCls}
            value={data.recipientOrg}
            onChange={(e) => onChange({ ...data, recipientOrg: e.target.value })}
            placeholder="«DocSheet Texnologiyalari» MChJ"
          />
        </div>
        <div>
          <label className={labelCls}>Rahbar lavozimi</label>
          <input
            className={inputCls}
            value={data.recipientTitle}
            onChange={(e) => onChange({ ...data, recipientTitle: e.target.value })}
            placeholder="direktori"
          />
        </div>
        <div>
          <label className={labelCls}>Rahbar F.I.O. (jo‘nalish kelishigida)</label>
          <input
            className={inputCls}
            value={data.recipientName}
            onChange={(e) => onChange({ ...data, recipientName: e.target.value })}
            placeholder="A.R. Rustamovga"
          />
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="space-y-4">
        <div>
          <label className={labelCls}>Lavozimi yoki yashash manzili (Kimdan)</label>
          <input
            className={inputCls}
            value={data.senderTitle ?? ''}
            onChange={(e) => onChange({ ...data, senderTitle: e.target.value })}
            placeholder="Toshkent sh., Chilonzor tumanida yashovchi"
          />
        </div>
        <div>
          <label className={labelCls}>Ariza beruvchi F.I.O. (chiqish kelishigida)</label>
          <input
            className={inputCls}
            value={data.senderName}
            onChange={(e) => onChange({ ...data, senderName: e.target.value })}
            placeholder="J.A. Karimovdan"
          />
        </div>
        <div>
          <label className={labelCls}>Telefon raqami</label>
          <input
            className={inputCls}
            value={data.senderPhone ?? ''}
            onChange={(e) => onChange({ ...data, senderPhone: e.target.value })}
            placeholder="+998 90 123 45 67"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <label className={labelCls}>Ariza asosiy matni</label>
        <textarea
          rows={6}
          className={inputCls}
          value={data.body}
          onChange={(e) => onChange({ ...data, body: e.target.value })}
        />
        <AiPolishButton
          text={data.body}
          fieldType="ariza-body"
          script={script}
          onApply={(polished) => onChange({ ...data, body: polished })}
        />
      </div>
      <div>
        <label className={labelCls}>Sana</label>
        <input
          type="date"
          className={inputCls}
          value={data.date}
          onChange={(e) => onChange({ ...data, date: e.target.value })}
        />
      </div>
    </div>
  );
}
