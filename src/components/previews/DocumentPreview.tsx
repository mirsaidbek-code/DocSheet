'use client';

import type {
  ArizaData,
  CvData,
  DocumentRecord,
  ObyektivkaData,
  ScriptType,
} from '@/types/documents';
import { prepareDocumentForExport } from '@/lib/export/documentMapper';

function lbl(script: ScriptType, latn: string, cyrl: string): string {
  return script === 'cyrl' ? cyrl : latn;
}

function formatRange(
  start: string,
  end?: string,
  isCurrent?: boolean,
  script: ScriptType = 'latn',
): string {
  const curr = script === 'cyrl' ? 'ҳозирги вақтгача' : 'hozirgi vaqtgacha';
  if (isCurrent) return `${start} – ${curr}`;
  return end ? `${start} – ${end}` : start;
}

function ObyektivkaA4({ data, script }: { data: ObyektivkaData; script: ScriptType }) {
  return (
    <div className="a4-sheet font-official mx-auto p-10 text-[13px] leading-relaxed text-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 text-center">
          <h1 className="text-[17px] font-bold tracking-wide">
            {lbl(script, 'MA’LUMOTNOMA', 'МАЪЛУМОТНОМА')}
          </h1>
          <h2 className="mt-1 text-[16px] font-bold">
            {data.person.fullName || lbl(script, 'Familiya Ism Otasining ismi', 'Фамилия Исм Отасининг исми')}
          </h2>
          {data.currentRoleSince && (
            <p className="mt-3 text-left text-[13px]">{data.currentRoleSince}</p>
          )}
        </div>
        <div className="flex h-[151px] w-[113px] shrink-0 items-center justify-center overflow-hidden border border-slate-400 bg-slate-50">
          {data.person.photoAssetId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.person.photoAssetId}
              alt="3x4"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xs text-slate-400">3×4</span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-slate-200 pt-3">
        <div>
          <span className="font-bold">{lbl(script, 'Tug‘ilgan yili:', 'Туғилган йили:')}</span>{' '}
          {data.person.birthDate || '—'}
        </div>
        <div>
          <span className="font-bold">{lbl(script, 'Tug‘ilgan joyi:', 'Туғилган жойи:')}</span>{' '}
          {data.person.birthPlace || '—'}
        </div>
        <div>
          <span className="font-bold">{lbl(script, 'Millati:', 'Миллати:')}</span>{' '}
          {data.nationality || '—'}
        </div>
        <div>
          <span className="font-bold">{lbl(script, 'Partiyaviyligi:', 'Партиявийлиги:')}</span>{' '}
          {data.partyMembership || lbl(script, 'yo‘q', 'йўқ')}
        </div>
        <div>
          <span className="font-bold">{lbl(script, 'Ma’lumoti:', 'Маълумоти:')}</span>{' '}
          {data.educationLevel || '—'}
        </div>
        <div>
          <span className="font-bold">{lbl(script, 'Tamomlagan:', 'Тамомлаган:')}</span>{' '}
          {data.graduatedInfo || '—'}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Mutaxassisligi:', 'Мутахассислиги:')}
          </span>{' '}
          {data.specialty || '—'}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Chet tillari:', 'Чет тиллари:')}
          </span>{' '}
          {data.foreignLanguages || '—'}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Ilmiy darajasi:', 'Илмий даражаси:')}
          </span>{' '}
          {data.academicDegree || lbl(script, 'yo‘q', 'йўқ')}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Ilmiy unvoni:', 'Илмий унвони:')}
          </span>{' '}
          {data.academicTitle || lbl(script, 'yo‘q', 'йўқ')}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Davlat mukofotlari:', 'Давлат мукофотлари:')}
          </span>{' '}
          {data.stateAwards || lbl(script, 'yo‘q', 'йўқ')}
        </div>
        <div>
          <span className="font-bold">
            {lbl(script, 'Deputatligi:', 'Депутатлиги:')}
          </span>{' '}
          {data.deputyStatus || lbl(script, 'yo‘q', 'йўқ')}
        </div>
      </div>

      <h3 className="mt-6 text-center text-[14px] font-bold">
        {lbl(script, 'MEHNAT FAOLIYATI', 'МЕҲНАТ ФАОЛИЯТИ')}
      </h3>
      <div className="mt-2 space-y-1.5">
        {data.workHistory.length === 0 ? (
          <p className="text-slate-400">—</p>
        ) : (
          data.workHistory.map((w) => (
            <p key={w.id}>
              <span className="font-bold">
                {formatRange(w.startDate, w.endDate, w.isCurrent, script)} —
              </span>{' '}
              {w.organization}
              {w.position ? `, ${w.position}` : ''}
            </p>
          ))
        )}
      </div>

      <h3 className="mt-7 text-center text-[13.5px] font-bold">
        {lbl(
          script,
          `${data.person.fullName || 'Nomzod'}ning yaqin qarindoshlari haqida MA’LUMOT`,
          `${data.person.fullName || 'Номзод'}нинг яқин қариндошлари ҳақида МАЪЛУМОТ`,
        )}
      </h3>
      <table className="mt-2.5 w-full border-collapse border border-slate-700 text-[11.5px]">
        <thead>
          <tr className="bg-blue-50/70">
            <th className="border border-slate-700 p-1.5 text-center font-bold">
              {lbl(script, 'Qarindoshligi', 'Қариндошлиги')}
            </th>
            <th className="border border-slate-700 p-1.5 text-center font-bold">
              {lbl(script, 'Familiyasi, ismi va otasining ismi', 'Фамилияси, исми ва отасининг исми')}
            </th>
            <th className="border border-slate-700 p-1.5 text-center font-bold">
              {lbl(script, 'Tug‘ilgan yili va joyi', 'Туғилган йили ва жойи')}
            </th>
            <th className="border border-slate-700 p-1.5 text-center font-bold">
              {lbl(script, 'Ish joyi va lavozimi', 'Иш жойи ва лавозими')}
            </th>
            <th className="border border-slate-700 p-1.5 text-center font-bold">
              {lbl(script, 'Turar joyi', 'Турар жойи')}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.relatives.length === 0 ? (
            <tr>
              <td colSpan={5} className="border border-slate-700 p-2 text-center text-slate-400">
                {lbl(script, 'Qarindoshlar qo‘shilmagan', 'Қариндошлар қўшилмаган')}
              </td>
            </tr>
          ) : (
            data.relatives.map((r) => (
              <tr key={r.id}>
                <td className="border border-slate-700 p-1.5">{r.relation}</td>
                <td className="border border-slate-700 p-1.5">{r.fullName}</td>
                <td className="border border-slate-700 p-1.5">{r.birthYearAndPlace}</td>
                <td className="border border-slate-700 p-1.5">{r.workplaceAndPosition}</td>
                <td className="border border-slate-700 p-1.5">{r.residence}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function CvA4({ data, script }: { data: CvData; script: ScriptType }) {
  const isModern = data.templateId === 'modern';
  const isMinimal = data.templateId === 'minimal-ats';

  if (isModern) {
    return (
      <div className="a4-sheet mx-auto grid grid-cols-12 overflow-hidden text-[13px] leading-relaxed text-slate-900">
        <aside className="col-span-4 bg-slate-900 p-7 text-slate-100">
          {data.person.photoAssetId && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.person.photoAssetId}
              alt="Profile"
              className="mx-auto mb-5 h-32 w-24 rounded-lg border-2 border-blue-400 object-cover"
            />
          )}
          <h1 className="text-xl font-bold leading-snug text-white">
            {data.person.fullName || 'F.I.O.'}
          </h1>
          <p className="mt-1 text-xs font-medium text-blue-300">{data.targetRole}</p>

          <div className="mt-6 space-y-1.5 text-xs text-slate-300">
            <div className="font-semibold uppercase tracking-wider text-blue-300">
              {lbl(script, 'Aloqa', 'Алоқа')}
            </div>
            {data.person.phone && <div>{data.person.phone}</div>}
            {data.person.email && <div className="break-all">{data.person.email}</div>}
            {data.person.address && <div>{data.person.address}</div>}
            {(data.person.links ?? []).map((l, idx) => (
              <div key={idx} className="break-all text-blue-300">
                {l}
              </div>
            ))}
          </div>

          {data.skills.length > 0 && (
            <div className="mt-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                {lbl(script, 'Ko‘nikmalar', 'Кўникмалар')}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {data.skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-100"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {data.languages.length > 0 && (
            <div className="mt-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                {lbl(script, 'Tillar', 'Тиллар')}
              </div>
              <ul className="mt-2 space-y-1 text-xs text-slate-200">
                {data.languages.map((l, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>{l.name}</span>
                    <span className="text-blue-300">{l.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <main className="col-span-8 p-8">
          {data.summary && (
            <section>
              <h2 className="border-b-2 border-blue-700 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                {lbl(script, 'O‘zi haqida', 'Ўзи ҳақида')}
              </h2>
              <p className="mt-2 text-slate-700">{data.summary}</p>
            </section>
          )}

          {data.workHistory.length > 0 && (
            <section className="mt-6">
              <h2 className="border-b-2 border-blue-700 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                {lbl(script, 'Ish tajribasi', 'Иш тажрибаси')}
              </h2>
              <div className="mt-3 space-y-4">
                {data.workHistory.map((w) => (
                  <div key={w.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-bold text-slate-900">{w.position}</div>
                      <div className="text-xs text-slate-500">
                        {formatRange(w.startDate, w.endDate, w.isCurrent, script)}
                      </div>
                    </div>
                    <div className="text-xs font-medium text-blue-700">{w.organization}</div>
                    {w.description && (
                      <p className="mt-1 whitespace-pre-line text-xs text-slate-700">
                        {w.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.education.length > 0 && (
            <section className="mt-6">
              <h2 className="border-b-2 border-blue-700 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                {lbl(script, 'Ta’lim', 'Таълим')}
              </h2>
              <div className="mt-3 space-y-3">
                {data.education.map((e) => (
                  <div key={e.id}>
                    <div className="flex items-baseline justify-between">
                      <div className="font-bold text-slate-900">{e.institution}</div>
                      <div className="text-xs text-slate-500">
                        {e.startYear}
                        {e.endYear ? `–${e.endYear}` : ''}
                      </div>
                    </div>
                    <div className="text-xs text-slate-600">
                      {[e.degree, e.specialty].filter(Boolean).join(' — ')}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  // Classic or Minimal ATS-Friendly
  return (
    <div
      className={`a4-sheet mx-auto p-10 text-[13px] leading-relaxed text-slate-900 ${
        isMinimal ? '' : 'font-official'
      }`}
    >
      <div className={`border-b pb-4 ${isMinimal ? 'border-slate-300' : 'border-blue-800'}`}>
        <h1 className="text-2xl font-bold text-slate-900">{data.person.fullName || 'F.I.O.'}</h1>
        <div className={`mt-0.5 text-sm font-semibold ${isMinimal ? 'text-slate-700' : 'text-blue-700'}`}>
          {data.targetRole}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
          {data.person.phone && <span>{data.person.phone}</span>}
          {data.person.email && <span>• {data.person.email}</span>}
          {data.person.address && <span>• {data.person.address}</span>}
          {(data.person.links ?? []).map((l, idx) => (
            <span key={idx}>• {l}</span>
          ))}
        </div>
      </div>

      {data.summary && (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-blue-800">
            {lbl(script, 'O‘zi haqida', 'Ўзи ҳақида')}
          </h2>
          <p className="mt-1.5 text-slate-800">{data.summary}</p>
        </section>
      )}

      {data.workHistory.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-800">
            {lbl(script, 'Ish tajribasi', 'Иш тажрибаси')}
          </h2>
          <div className="mt-2.5 space-y-3">
            {data.workHistory.map((w) => (
              <div key={w.id}>
                <div className="flex justify-between font-bold">
                  <span>
                    {w.position} — {w.organization}
                  </span>
                  <span className="text-xs font-normal text-slate-500">
                    {formatRange(w.startDate, w.endDate, w.isCurrent, script)}
                  </span>
                </div>
                {w.description && (
                  <p className="mt-1 whitespace-pre-line text-xs text-slate-700">{w.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-800">
            {lbl(script, 'Ta’lim', 'Таълим')}
          </h2>
          <div className="mt-2 space-y-2">
            {data.education.map((e) => (
              <div key={e.id} className="flex justify-between">
                <div>
                  <span className="font-bold">{e.institution}</span> —{' '}
                  {[e.degree, e.specialty].filter(Boolean).join(', ')}
                </div>
                <span className="text-xs text-slate-500">
                  {e.startYear}
                  {e.endYear ? `–${e.endYear}` : ''}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-5 grid grid-cols-2 gap-6">
        {data.skills.length > 0 && (
          <section>
            <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-800">
              {lbl(script, 'Ko‘nikmalar', 'Кўникмалар')}
            </h2>
            <p className="mt-1.5 text-xs">{data.skills.join(' • ')}</p>
          </section>
        )}
        {data.languages.length > 0 && (
          <section>
            <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-800">
              {lbl(script, 'Tillar', 'Тиллар')}
            </h2>
            <p className="mt-1.5 text-xs">
              {data.languages.map((l) => `${l.name} (${l.level})`).join(' • ')}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function ArizaA4({ data, script }: { data: ArizaData; script: ScriptType }) {
  return (
    <div className="a4-sheet font-official mx-auto p-14 text-[15px] leading-relaxed text-slate-900">
      <div className="ml-auto w-[52%] space-y-0.5 text-left">
        <div>{data.recipientOrg || '—'}</div>
        <div>{data.recipientTitle}</div>
        <div className="font-bold">{data.recipientName}</div>
        {data.senderTitle && <div className="pt-3">{data.senderTitle}</div>}
        <div className="font-bold">{data.senderName || '—'}</div>
        {data.senderPhone && <div className="text-sm">Tel: {data.senderPhone}</div>}
      </div>

      <h1 className="mt-16 text-center text-[17px] font-bold tracking-[0.25em]">
        {lbl(script, 'ARIZA', 'АРИЗА')}
      </h1>

      <p className="mt-6 whitespace-pre-line text-justify indent-10">{data.body}</p>

      <div className="mt-16 flex items-center justify-between">
        <div>{data.date}</div>
        <div>
          _________________ &nbsp; {data.senderName.replace(/(dan|дан)$/i, '')}
        </div>
      </div>
    </div>
  );
}

export function DocumentPreview({ record }: { record: DocumentRecord }) {
  const prepared = prepareDocumentForExport(record);
  const script = prepared.record.targetScript;

  if (prepared.record.type === 'obyektivka') {
    return <ObyektivkaA4 data={prepared.record.data as ObyektivkaData} script={script} />;
  }
  if (prepared.record.type === 'cv') {
    return <CvA4 data={prepared.record.data as CvData} script={script} />;
  }
  return <ArizaA4 data={prepared.record.data as ArizaData} script={script} />;
}
