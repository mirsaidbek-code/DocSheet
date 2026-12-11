'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { ObyektivkaData } from '@/types/documents';
import { PhotoUploadCard } from '@/components/PhotoUploadCard';

interface ObyektivkaFormProps {
  data: ObyektivkaData;
  step: number;
  onChange: (next: ObyektivkaData) => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';
const labelCls = 'mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300';

export const OBYEKTIVKA_STEPS = [
  '1. Shaxsiy va 3×4 rasm',
  '2. Ta’lim va biografiya',
  '3. Mehnat faoliyati',
  '4. Yaqin qarindoshlar',
];

export function ObyektivkaForm({ data, step, onChange }: ObyektivkaFormProps) {
  function updatePerson(patch: Partial<ObyektivkaData['person']>) {
    onChange({ ...data, person: { ...data.person, ...patch } });
  }

  if (step === 0) {
    return (
      <div className="space-y-4">
        <PhotoUploadCard
          photoDataUrl={data.person.photoAssetId}
          onChange={(photoAssetId) => updatePerson({ photoAssetId })}
        />
        <div>
          <label className={labelCls}>Familiya, ismi va otasining ismi (F.I.O.)</label>
          <input
            className={inputCls}
            value={data.person.fullName}
            onChange={(e) => updatePerson({ fullName: e.target.value })}
            placeholder="Karimov Jasur Akmalovich"
          />
        </div>
        <div>
          <label className={labelCls}>Hozirgi lavozimi va sanasi</label>
          <input
            className={inputCls}
            value={data.currentRoleSince ?? ''}
            onChange={(e) => onChange({ ...data, currentRoleSince: e.target.value })}
            placeholder="2022-yil 10-yanvardan: «...» MChJ mutaxassisi"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Tug‘ilgan yili va sanasi</label>
            <input
              className={inputCls}
              value={data.person.birthDate ?? ''}
              onChange={(e) => updatePerson({ birthDate: e.target.value })}
              placeholder="1995-yil 12-may"
            />
          </div>
          <div>
            <label className={labelCls}>Tug‘ilgan joyi</label>
            <input
              className={inputCls}
              value={data.person.birthPlace ?? ''}
              onChange={(e) => updatePerson({ birthPlace: e.target.value })}
              placeholder="Toshkent shahri"
            />
          </div>
          <div>
            <label className={labelCls}>Telefon raqami</label>
            <input
              className={inputCls}
              value={data.person.phone ?? ''}
              onChange={(e) => updatePerson({ phone: e.target.value })}
              placeholder="+998 90 123 45 67"
            />
          </div>
          <div>
            <label className={labelCls}>Millati</label>
            <input
              className={inputCls}
              value={data.nationality ?? ''}
              onChange={(e) => onChange({ ...data, nationality: e.target.value })}
              placeholder="o‘zbek"
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Yashash manzili</label>
          <input
            className={inputCls}
            value={data.person.address ?? ''}
            onChange={(e) => updatePerson({ address: e.target.value })}
            placeholder="Toshkent sh., Chilonzor tumani..."
          />
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Ma’lumoti</label>
          <select
            className={inputCls}
            value={data.educationLevel ?? 'Oliy'}
            onChange={(e) => onChange({ ...data, educationLevel: e.target.value })}
          >
            <option value="Oliy">Oliy</option>
            <option value="Tugallanmagan oliy">Tugallanmagan oliy</option>
            <option value="O‘rta maxsus">O‘rta maxsus</option>
            <option value="O‘rta">O‘rta</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Partiyaviyligi</label>
          <input
            className={inputCls}
            value={data.partyMembership ?? ''}
            onChange={(e) => onChange({ ...data, partyMembership: e.target.value })}
            placeholder="yo‘q"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Tamomlagan (yili va o‘quv muassasasi)</label>
          <input
            className={inputCls}
            value={data.graduatedInfo ?? ''}
            onChange={(e) => onChange({ ...data, graduatedInfo: e.target.value })}
            placeholder="2018-yil, TATU (kunduzgi)"
          />
        </div>
        <div>
          <label className={labelCls}>Mutaxassisligi</label>
          <input
            className={inputCls}
            value={data.specialty ?? ''}
            onChange={(e) => onChange({ ...data, specialty: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Chet tillari</label>
          <input
            className={inputCls}
            value={data.foreignLanguages ?? ''}
            onChange={(e) => onChange({ ...data, foreignLanguages: e.target.value })}
            placeholder="rus, ingliz tillari"
          />
        </div>
        <div>
          <label className={labelCls}>Ilmiy darajasi</label>
          <input
            className={inputCls}
            value={data.academicDegree ?? ''}
            onChange={(e) => onChange({ ...data, academicDegree: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Ilmiy unvoni</label>
          <input
            className={inputCls}
            value={data.academicTitle ?? ''}
            onChange={(e) => onChange({ ...data, academicTitle: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Davlat mukofotlari</label>
          <input
            className={inputCls}
            value={data.stateAwards ?? ''}
            onChange={(e) => onChange({ ...data, stateAwards: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Deputatligi</label>
          <input
            className={inputCls}
            value={data.deputyStatus ?? ''}
            onChange={(e) => onChange({ ...data, deputyStatus: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-3">
        {data.workHistory.map((w, idx) => (
          <div
            key={w.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                #{idx + 1} Mehnat faoliyati
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...data,
                    workHistory: data.workHistory.filter((item) => item.id !== w.id),
                  })
                }
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                className={inputCls}
                placeholder="Boshlanish yili (2020)"
                value={w.startDate}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, startDate: e.target.value };
                  onChange({ ...data, workHistory: next });
                }}
              />
              <input
                className={inputCls}
                placeholder="Tugash yili"
                disabled={w.isCurrent}
                value={w.isCurrent ? 'hozirgi vaqtgacha' : (w.endDate ?? '')}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, endDate: e.target.value };
                  onChange({ ...data, workHistory: next });
                }}
              />
            </div>
            <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={Boolean(w.isCurrent)}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, isCurrent: e.target.checked };
                  onChange({ ...data, workHistory: next });
                }}
              />
              Hozirgi vaqtgacha
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                className={inputCls}
                placeholder="Tashkilot nomi"
                value={w.organization}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, organization: e.target.value };
                  onChange({ ...data, workHistory: next });
                }}
              />
              <input
                className={inputCls}
                placeholder="Lavozimi"
                value={w.position}
                onChange={(e) => {
                  const next = [...data.workHistory];
                  next[idx] = { ...w, position: e.target.value };
                  onChange({ ...data, workHistory: next });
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
              workHistory: [
                ...data.workHistory,
                { id: `wh-${Date.now()}`, startDate: '', endDate: '', organization: '', position: '' },
              ],
            })
          }
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-400 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
        >
          <Plus className="h-4 w-4" /> Ish joyi qo‘shish
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.relatives.map((r, idx) => (
        <details
          key={r.id}
          open={idx === data.relatives.length - 1}
          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40"
        >
          <summary className="flex cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100">
            <span>
              {r.relation || `Qarindosh #${idx + 1}`} — {r.fullName || 'F.I.O. kiritilmagan'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onChange({
                  ...data,
                  relatives: data.relatives.filter((item) => item.id !== r.id),
                });
              }}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </summary>
          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                className={inputCls}
                placeholder="Qarindoshligi (Otasi, Onasi...)"
                value={r.relation}
                onChange={(e) => {
                  const next = [...data.relatives];
                  next[idx] = { ...r, relation: e.target.value };
                  onChange({ ...data, relatives: next });
                }}
              />
              <input
                className={inputCls}
                placeholder="F.I.O."
                value={r.fullName}
                onChange={(e) => {
                  const next = [...data.relatives];
                  next[idx] = { ...r, fullName: e.target.value };
                  onChange({ ...data, relatives: next });
                }}
              />
            </div>
            <input
              className={inputCls}
              placeholder="Tug‘ilgan yili va joyi"
              value={r.birthYearAndPlace}
              onChange={(e) => {
                const next = [...data.relatives];
                next[idx] = { ...r, birthYearAndPlace: e.target.value };
                onChange({ ...data, relatives: next });
              }}
            />
            <input
              className={inputCls}
              placeholder="Ish joyi va lavozimi"
              value={r.workplaceAndPosition}
              onChange={(e) => {
                const next = [...data.relatives];
                next[idx] = { ...r, workplaceAndPosition: e.target.value };
                onChange({ ...data, relatives: next });
              }}
            />
            <input
              className={inputCls}
              placeholder="Turar joyi"
              value={r.residence}
              onChange={(e) => {
                const next = [...data.relatives];
                next[idx] = { ...r, residence: e.target.value };
                onChange({ ...data, relatives: next });
              }}
            />
          </div>
        </details>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            ...data,
            relatives: [
              ...data.relatives,
              {
                id: `rel-${Date.now()}`,
                relation: '',
                fullName: '',
                birthYearAndPlace: '',
                workplaceAndPosition: '',
                residence: '',
              },
            ],
          })
        }
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-blue-400 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
      >
        <Plus className="h-4 w-4" /> Qarindosh qo‘shish
      </button>
    </div>
  );
}
