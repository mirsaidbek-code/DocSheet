import { NextResponse } from 'next/server';
import { aiTextService } from '@/lib/ai/mockProvider';
import type { AiFieldType, AiPolishRequest } from '@/lib/ai/types';
import type { ScriptType } from '@/types/documents';

const ALLOWED_FIELDS: AiFieldType[] = ['cv-summary', 'work-description', 'ariza-body'];
const ALLOWED_SCRIPTS: ScriptType[] = ['latn', 'cyrl'];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AiPolishRequest>;
    const text = typeof body.text === 'string' ? body.text.slice(0, 2000) : '';
    const fieldType = ALLOWED_FIELDS.includes(body.fieldType as AiFieldType)
      ? (body.fieldType as AiFieldType)
      : 'ariza-body';
    const script = ALLOWED_SCRIPTS.includes(body.script as ScriptType)
      ? (body.script as ScriptType)
      : 'latn';

    const result = await aiTextService.polish({ text, fieldType, script });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: 'AI so‘rovini qayta ishlashda xatolik yuz berdi.' },
      { status: 400 },
    );
  }
}
