'use client';

import { useRef, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { processPortraitPhoto } from '@/lib/media/photoProcessor';

interface PhotoUploadCardProps {
  photoDataUrl: string | null | undefined;
  onChange: (dataUrl: string | null) => void;
}

export function PhotoUploadCard({ photoDataUrl, onChange }: PhotoUploadCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [error, setError] = useState<string>('');

  async function applyCrop(file: File, nextZoom: number, nextOffsetY: number) {
    try {
      setError('');
      const cropped = await processPortraitPhoto(file, nextZoom, nextOffsetY);
      onChange(cropped);
    } catch {
      setError('Rasmni qayta ishlashda xatolik yuz berdi.');
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
      <div className="flex items-start gap-4">
        <div className="flex h-28 w-21 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          {photoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoDataUrl} alt="3x4 rasm" className="h-full w-full object-cover" />
          ) : (
            <span className="text-center text-[11px] text-slate-400">3×4 rasm</span>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
            3×4 rasm (avtomatik qirqish)
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rasm avtomatik 3:4 nisbatga keltirilib, siqilgan holda saqlanadi.
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setSourceFile(f);
                setZoom(1);
                setOffsetY(0);
                void applyCrop(f, 1, 0);
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Upload className="h-3.5 w-3.5" /> Rasm yuklash
            </button>
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  setSourceFile(null);
                  onChange(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" /> O‘chirish
              </button>
            )}
          </div>

          {sourceFile && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="text-[11px] text-slate-600 dark:text-slate-300">
                Yaqinlashtirish: {zoom.toFixed(1)}x
                <input
                  type="range"
                  min={1}
                  max={2.4}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => {
                    const z = Number(e.target.value);
                    setZoom(z);
                    void applyCrop(sourceFile, z, offsetY);
                  }}
                  className="mt-1 w-full accent-blue-700"
                />
              </label>
              <label className="text-[11px] text-slate-600 dark:text-slate-300">
                Vertikal siljitish
                <input
                  type="range"
                  min={-100}
                  max={100}
                  step={5}
                  value={offsetY}
                  onChange={(e) => {
                    const y = Number(e.target.value);
                    setOffsetY(y);
                    void applyCrop(sourceFile, zoom, y);
                  }}
                  className="mt-1 w-full accent-blue-700"
                />
              </label>
            </div>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
