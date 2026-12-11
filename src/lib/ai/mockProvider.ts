import { transliterateText } from '../transliterate/uzbek.ts';
import type { AiPolishRequest, AiPolishResponse, AiTextService } from './types.ts';

/**
 * Deterministic mock AI provider for MVP v1.
 * Will be swapped with real LLM provider in Phase 9 without changing UI code.
 */
export class MockAiTextService implements AiTextService {
  async polish(req: AiPolishRequest): Promise<AiPolishResponse> {
    const trimmed = req.text.trim();
    let improvedLatn = '';

    if (req.fieldType === 'ariza-body') {
      improvedLatn = trimmed
        ? `${trimmed.replace(/\.+$/, '')}. Ushbu murojaatimni belgilangan tartibda ko‘rib chiqib, ijobiy hal etishingizni so‘rayman.`
        : 'Sizdan belgilangan tartibda murojaatimni ko‘rib chiqib, amaliy yordam ko‘rsatishingizni so‘rayman.';
    } else if (req.fieldType === 'cv-summary') {
      improvedLatn = trimmed
        ? `Natijaga yo‘naltirilgan mutaxassis. ${trimmed.replace(/\.+$/, '')}. Jamoada samarali ishlash, mas’uliyat va belgilangan muddatlarda sifatli natija berish ko‘nikmalariga ega.`
        : 'Mas’uliyatli va natijaga yo‘naltirilgan mutaxassis. Zamonaviy vositalar yordamida jarayonlarni optimallashtirish va jamoa bilan samarali hamkorlik qilish tajribasiga ega.';
    } else {
      improvedLatn = trimmed
        ? `• ${trimmed.replace(/\.+$/, '')}.\n• Ish jarayonlarini tizimlashtirish va sifat ko‘rsatkichlarini oshirishda faol qatnashdi.`
        : '• Asosiy vazifalarni o‘z vaqtida va sifatli bajardi.\n• Ichki hujjatlar hamda hisobotlar aniqligini ta’minladi.';
    }

    const polishedText =
      req.script === 'cyrl'
        ? transliterateText(improvedLatn, 'latn', 'cyrl')
        : improvedLatn;

    return {
      polishedText,
      provider: 'mock',
      note: 'MVP v1 Mock AI rejimi (haqiqiy LLM API keyingi bosqichda ulanadi).',
    };
  }
}

export const aiTextService: AiTextService = new MockAiTextService();
