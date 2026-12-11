'use client';

import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { CvData, CvTemplateId, ScriptType } from '@/types/documents';
import { PhotoUploadCard } from '@/components/PhotoUploadCard';
import { AiPolishButton } from '@/components/AiPolishButton';

interface CvFormProps {
  data: CvData;
  step: number;
  script: ScriptType;
  onChange: (next: CvData) => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const labelCls = 'mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300';

export const CV_STEPS = [
  '1. Shablon va aloqa',
  '2. O‘zi haqida (Summary)',
  '3. Tajriba va ta’lim',
  '4. Ko‘nikmalar va tillar',
];

const TEMPLATES: Array<{ id: CvTemplateId; name: string; desc: string }> = [
  { id: 'modern', name: 'Zamonaviy', desc: '2 ustunli oq-ko‘k' },
  { id: 'classic', name: 'Klassik', desc: 'Rasmiy bir ustunli' },
  { id: 'minimal-ats', name: 'Minimal ATS', desc: 'Toza tipografika' },
];

export function CvForm({ data, step, script, onChange }: CvFormProps) {
  const [skillInput, setSkillInput] = useState('');

  function updatePerson(patch: Partial<CvData['person']>) {
    onChange({ ...data, person: { ...data.person, ...patch } });
  }

  if (step === 0) {
    return (
      <div className="space-y-4">
        <div>
          <label className={labelCls}>Rezyume shabloni</label>
          <div className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ ...data, templateId: tpl.id })}
                className={`rounded-xl border p-2.5 text-left transition ${
                  data.templateId === tpl.id
                    ? 'border-blue-600 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/60'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {tpl.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{tpl.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <PhotoUploadCard
          photoDataUrl={data.person.photoAssetId}
          onChange={(photoAssetId) => updatePerson({ photoAssetId })}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>F.I.O.</label>
            <input
              className={inputCls}
              value={data.person.fullName}
              onChange={(e) => updatePerson({ fullName: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Maqsadli lavozim</label>
            <input
              className={inputCls}
              value={data.targetRole}
              onChange={(e) => onChange({ ...data, targetRole: e.target.value })}
              placeholder="Frontend Dasturchi / Buxgalter"
            />
          </div>
          <div>
            <label className={labelCls}>Telefon</label>
            <input
              className={inputCls}
              value={data.person.phone ?? ''}
              onChange={(e) => updatePerson({ phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Email</label>
            <input
              className={inputCls}
              value={data.person.email ?? ''}
              onChange={(e) => updatePerson({ email: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Shahar / Manzil</label>
            <input
              className={inputCls}
              value={data.person.address ?? ''}
              onChange={(e) => updatePerson({ address: e.target.value })}
            />
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="space-y-3">
        <div>
          <label className={labelCls}>Qisqacha o‘zi haqida (Summary)</label>
          <textarea
            rows={5}
            className={inputCls}
            value={data.summary ?? ''}
            onChange={(e) => onChange({ ...data, summary: e.target.value })}
            placeholder="Tajribangiz, asosiy yo‘nalishingiz va yutuqlaringiz haqida 2–3 jumla..."
          />
          <AiPolishButton
            text={data.summary ?? ''}
            fieldType="cv-summary"
            script={script}
            onApply={(polished) => onChange({ ...data, summary: polished })}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-5">
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Ish tajribasi
          </div>
          {data.workHistory.map((w, idx) => (
            <div
              key={w.id}
              className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">#{idx + 1} Tajriba</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      workHistory: data.workHistory.filter((item) => item.id !== w.id),
                    })
                  }
                  className="text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inputCls}
                  placeholder="Lavozim"
                  value={w.position}
                  onChange={(e) => {
                    const next = [...data.workHistory];
                    next[idx] = { ...w, position: e.target.value };
                    onChange({ ...data, workHistory: next });
                  }}
                />
                <input
                  className={inputCls}
                  placeholder="Kompaniya"
                  value={w.organization}
                  onChange={(e) => {
                    const next = [...data.workHistory];
                    next[idx] = { ...w, organization: e.target.value };
                    onChange({ ...data, workHistory: next });
                  }}
                />
                <input
                  className={inputCls}
                  placeholder="Boshlanish (2022)"
                  value={w.startDate}
                  onChange={(e) => {
                    const next = [...data.workHistory];
                    next[idx] = { ...w, startDate: e.target.value };
                    onChange({ ...data, workHistory: next });
                  }}
                />
                <input
                  className={inputCls}
                  placeholder="Tugash"
                  disabled={w.isCurrent}
                  value={w.isCurrent ? 'hozirgi vaqtgacha' : (w.endDate ?? '')}
                  onChange={(e) => {
                    const next = [...data.workHistory];
                    next[idx] = { ...w, endDate: e.target.value };
                    onChange({ ...data, workHistory: next });
                  }}
                />
              </div>
              <textarea
                rows={3}
                className={inputCls}
                placeholder="Asosiy vazifa va yutuqlar..."
                value={w.description ?? ''}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, description: e.target.value };
                  onChange({ ...data, workHistory: next });
                }}
              />
              <AiPolishButton
                text={w.description ?? ''}
                fieldType="work-description"
                script={script}
                onApply={(polished) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, description: polished };
                  onChange({ ...data, workHistory: next });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                workHistory: [
                  ...data.workHistory,
                  { id: `cvw-${Date.now()}`, startDate: '', organization: '', position: '', description: '' },
                ],
              })
            }
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-400 py-2 text-xs font-medium text-blue-700 dark:text-blue-400"
          >
            <Plus className="h-4 w-4" /> Ish tajribasi qo‘shish
          </button>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            Ta’lim
          </div>
          {data.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <div className="flex justify-between">
                <span className="text-xs font-semibold">#{idx + 1} Ta’lim</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      education: data.education.filter((item) => item.id !== edu.id),
                    })
                  }
                  className="text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                className={inputCls}
                placeholder="Muassasa nomi"
                value={edu.institution}
                onChange={(e) => {
                  const next = [...data.education];
                  next[idx] = { ...edu, institution: e.target.value };
                  onChange({ ...data, education: next });
                }}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inputCls}
                  placeholder="Daraja (Bakalavr)"
                  value={edu.degree ?? ''}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, degree: e.target.value };
                    onChange({ ...data, education: next });
                  }}
                />
                <input
                  className={inputCls}
                  placeholder="Yo‘nalish"
                  value={edu.specialty ?? ''}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx] = { ...edu, specialty: e.target.value };
                    onChange({ ...data, education: next });
                  }}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                education: [
                  ...data.education,
                  { id: `cve-${Date.now()}`, startYear: '', endYear: '', institution: '', degree: '', specialty: '' },
                ],
              })
            }
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-400 py-2 text-xs font-medium text-blue-700 dark:text-blue-400"
          >
            <Plus className="h-4 w-4" /> Ta’lim qo‘shish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label className={labelCls}>Ko‘nikmalar (Skills)</label>
        <div className="flex gap-2">
          <input
            className={inputCls}
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && skillInput.trim()) {
                e.preventDefault();
                onChange({ ...data, skills: [...data.skills, skillInput.trim()] });
                setSkillInput('');
              }
            }}
            placeholder="Masalan: React, Excel, 1C..."
          />
          <button
            type="button"
            onClick={() => {
              if (!skillInput.trim()) return;
              onChange({ ...data, skills: [...data.skills, skillInput.trim()] });
              setSkillInput('');
            }}
            className="shrink-0 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            Qo‘shish
          </button>
        </div>
        <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={Boolean(data.preserveSkillScript)}
            onChange={(e) => onChange({ ...data, preserveSkillScript: e.target.checked })}
          />
          Kirillga o‘girganda ko‘nikmalarni asl yozuvda saqlash (React, Excel...)
        </label>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {data.skills.map((skill, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/60 dark:text-blue-200"
            >
              {skill}
              <button
                type="button"
                onClick={() =>
                  onChange({ ...data, skills: data.skills.filter((_, i) => i !== idx) })
                }
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className={labelCls}>Tillar</label>
        {data.languages.map((lang, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Til (Ingliz tili)"
              value={lang.name}
              onChange={(e) => {
                const next = [...data.languages];
                next[idx] = { ...lang, name: e.target.value };
                onChange({ ...data, languages: next });
              }}
            />
            <input
              className={inputCls}
              placeholder="Daraja (B2 / Ona tili)"
              value={lang.level}
              onChange={(e) => {
                const next = [...data.languages];
                next[idx] = { ...lang, level: e.target.value };
                onChange({ ...data, languages: next });
              }}
            />
            <button
              type="button"
              onClick={() =>
                onChange({ ...data, languages: data.languages.filter((_, i) => i !== idx) })
              }
              className="text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({ ...data, languages: [...data.languages, { name: '', level: '' }] })
          }
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400"
        >
          <Plus className="h-3.5 w-3.5" /> Til qo‘shish
        </button>
      </div>
    </div>
  );
}
