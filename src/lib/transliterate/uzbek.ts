import type { ScriptType } from '../../types/documents.ts';

const APOSTROPHES = /['’‘ʻʼ`]/g;

const PROTECTED_TOKEN_REGEX =
  /(?:https?:\/\/[^\s,;)"]+|www\.[^\s,;)"]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|@[a-zA-Z0-9_]{3,}|\b[a-zA-Z0-9-]+\.(?:uz|com|org|net|io|me|dev)(?:\/[^\s,;)"]*)?)/g;

const LATIN_SINGLE_MAP: Record<string, string> = {
  A: 'А', a: 'а',
  B: 'Б', b: 'б',
  D: 'Д', d: 'д',
  E: 'Е', e: 'е',
  F: 'Ф', f: 'ф',
  G: 'Г', g: 'г',
  H: 'Ҳ', h: 'ҳ',
  I: 'И', i: 'и',
  J: 'Ж', j: 'ж',
  K: 'К', k: 'к',
  L: 'Л', l: 'л',
  M: 'М', m: 'м',
  N: 'Н', n: 'н',
  O: 'О', o: 'о',
  P: 'П', p: 'п',
  Q: 'Қ', q: 'қ',
  R: 'Р', r: 'р',
  S: 'С', s: 'с',
  T: 'Т', t: 'т',
  U: 'У', u: 'у',
  V: 'В', v: 'в',
  X: 'Х', x: 'х',
  Y: 'Й', y: 'й',
  Z: 'З', z: 'з',
};

const CYRILLIC_SINGLE_MAP: Record<string, string> = {
  А: 'A', а: 'a',
  Б: 'B', б: 'b',
  В: 'V', в: 'v',
  Г: 'G', г: 'g',
  Д: 'D', д: 'd',
  Ж: 'J', ж: 'j',
  З: 'Z', з: 'z',
  И: 'I', и: 'i',
  Й: 'Y', й: 'y',
  К: 'K', к: 'k',
  Л: 'L', л: 'l',
  М: 'M', м: 'm',
  Н: 'N', н: 'n',
  О: 'O', о: 'o',
  П: 'P', п: 'p',
  Р: 'R', р: 'r',
  С: 'S', с: 's',
  Т: 'T', т: 't',
  У: 'U', у: 'u',
  Ф: 'F', ф: 'f',
  Х: 'X', х: 'x',
  Э: 'E', э: 'e',
  Ў: 'O‘', ў: 'o‘',
  Қ: 'Q', қ: 'q',
  Ғ: 'G‘', ғ: 'g‘',
  Ҳ: 'H', ҳ: 'h',
  Ъ: '’', ъ: '’',
  Ь: '', ь: '',
};

const CYRILLIC_DIGRAPH_MAP: Record<string, [string, string]> = {
  Ш: ['Sh', 'SH'], ш: ['sh', 'sh'],
  Ч: ['Ch', 'CH'], ч: ['ch', 'ch'],
  Я: ['Ya', 'YA'], я: ['ya', 'ya'],
  Ё: ['Yo', 'YO'], ё: ['yo', 'yo'],
  Ю: ['Yu', 'YU'], ю: ['yu', 'yu'],
  Ц: ['Ts', 'TS'], ц: ['ts', 'ts'],
};

const CYRILLIC_VOWELS_AND_SIGNS = new Set([
  'А', 'а', 'Е', 'е', 'Ё', 'ё', 'И', 'и', 'О', 'о',
  'У', 'у', 'Э', 'э', 'Ю', 'ю', 'Я', 'я', 'Ў', 'ў',
  'Ъ', 'ъ', 'Ь', 'ь',
]);

export interface TransliterateOptions {
  preserveTokens?: string[];
}

function isUpperCaseCyrillic(ch: string | undefined): boolean {
  if (!ch) return false;
  return ch !== ch.toLowerCase() && ch === ch.toUpperCase();
}

function convertLatinChunkToCyrillic(chunk: string): string {
  // Normalize all apostrophe variants to standard ASCII apostrophe for uniform matching
  let text = chunk.replace(APOSTROPHES, "'");

  // 1. Convert o' / g' BEFORE yo/ya/yu so words like "yo'q" become "йўқ" (not "ёъқ")
  text = text
    .replace(/O'/g, 'Ў')
    .replace(/o'/g, 'ў')
    .replace(/G'/g, 'Ғ')
    .replace(/g'/g, 'ғ');

  // 2. Digraphs (uppercase ALL-CAPS, Titlecase, lowercase)
  text = text
    .replace(/SH/g, 'Ш')
    .replace(/Sh/g, 'Ш')
    .replace(/sh/g, 'ш')
    .replace(/CH/g, 'Ч')
    .replace(/Ch/g, 'Ч')
    .replace(/ch/g, 'ч')
    .replace(/YA/g, 'Я')
    .replace(/Ya/g, 'Я')
    .replace(/ya/g, 'я')
    .replace(/YO/g, 'Ё')
    .replace(/Yo/g, 'Ё')
    .replace(/yo/g, 'ё')
    .replace(/YU/g, 'Ю')
    .replace(/Yu/g, 'Ю')
    .replace(/yu/g, 'ю')
    .replace(/YE/g, 'Е')
    .replace(/Ye/g, 'Е')
    .replace(/ye/g, 'е')
    .replace(/TS/g, 'Ц')
    .replace(/Ts/g, 'Ц')
    .replace(/ts/g, 'ц');

  // 3. Word-initial E/e -> Э/э
  text = text.replace(/(^|[^A-Za-zА-Яа-яЎўҚқҒғҲҳ])E/g, '$1Э');
  text = text.replace(/(^|[^A-Za-zА-Яа-яЎўҚқҒғҲҳ])e/g, '$1э');

  // 4. Remaining apostrophe between letters -> ъ / Ъ
  text = text.replace(/([A-ZА-ЯЎҚҒҲ])'([A-ZА-ЯЎҚҒҲ])/g, '$1Ъ$2');
  text = text.replace(/([A-Za-zА-Яа-яЎўҚқҒғҲҳ])'([A-Za-zА-Яа-яЎўҚқҒғҲҳ])/g, '$1ъ$2');

  // 5. Single Latin letters
  let result = '';
  for (const ch of text) {
    result += LATIN_SINGLE_MAP[ch] ?? ch;
  }
  return result;
}

function convertCyrillicChunkToLatin(chunk: string): string {
  let result = '';
  for (let i = 0; i < chunk.length; i++) {
    const ch = chunk[i];
    const prev = i > 0 ? chunk[i - 1] : undefined;
    const next = i + 1 < chunk.length ? chunk[i + 1] : undefined;

    if (ch === 'Е' || ch === 'е') {
      const isStartOrAfterVowel =
        !prev ||
        !/[А-Яа-яЎўҚқҒғҲҳЁё]/.test(prev) ||
        CYRILLIC_VOWELS_AND_SIGNS.has(prev);

      if (isStartOrAfterVowel) {
        if (ch === 'Е') {
          result += isUpperCaseCyrillic(next) ? 'YE' : 'Ye';
        } else {
          result += 'ye';
        }
      } else {
        result += ch === 'Е' ? 'E' : 'e';
      }
      continue;
    }

    const digraph = CYRILLIC_DIGRAPH_MAP[ch];
    if (digraph) {
      const allCaps = isUpperCaseCyrillic(ch) && (isUpperCaseCyrillic(next) || isUpperCaseCyrillic(prev));
      result += allCaps ? digraph[1] : digraph[0];
      continue;
    }

    result += CYRILLIC_SINGLE_MAP[ch] ?? ch;
  }
  return result;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function applyWithProtection(
  input: string,
  converter: (chunk: string) => string,
  options?: TransliterateOptions,
): string {
  if (!input) return input;

  const preserveList = (options?.preserveTokens ?? [])
    .map((t) => t.trim())
    .filter(Boolean);

  const combinedParts = [PROTECTED_TOKEN_REGEX.source];
  if (preserveList.length > 0) {
    const escaped = preserveList.map(escapeRegExp).join('|');
    combinedParts.push(`\\b(?:${escaped})\\b`);
  }

  const splitter = new RegExp(`(${combinedParts.join('|')})`, 'g');
  const segments = input.split(splitter);

  return segments
    .map((segment, index) => {
      // Odd indices are matched protected tokens from the capturing group
      if (index % 2 === 1) return segment;
      return converter(segment);
    })
    .join('');
}

export function latinToCyrillic(input: string, options?: TransliterateOptions): string {
  return applyWithProtection(input, convertLatinChunkToCyrillic, options);
}

export function cyrillicToLatin(input: string, options?: TransliterateOptions): string {
  return applyWithProtection(input, convertCyrillicChunkToLatin, options);
}

export function transliterateText(
  input: string,
  sourceScript: ScriptType,
  targetScript: ScriptType,
  options?: TransliterateOptions,
): string {
  if (!input || sourceScript === targetScript) return input;
  return targetScript === 'cyrl'
    ? latinToCyrillic(input, options)
    : cyrillicToLatin(input, options);
}
