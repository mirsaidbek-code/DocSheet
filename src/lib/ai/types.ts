import type { ScriptType } from '../../types/documents.ts';

export type AiFieldType = 'cv-summary' | 'work-description' | 'ariza-body';

export interface AiPolishRequest {
  text: string;
  fieldType: AiFieldType;
  script: ScriptType;
}

export interface AiPolishResponse {
  polishedText: string;
  provider: 'mock' | 'llm';
  note: string;
}

export interface AiTextService {
  polish(req: AiPolishRequest): Promise<AiPolishResponse>;
}
