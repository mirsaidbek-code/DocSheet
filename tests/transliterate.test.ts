import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  cyrillicToLatin,
  latinToCyrillic,
  transliterateText,
} from '../src/lib/transliterate/uzbek.ts';

describe('Lotin <-> Kirill transliteratsiya dvigateli', () => {
  it('turli apostrof belgilarini normalizatsiya qiladi (o‘, g‘, tutuq belgisi)', () => {
    assert.equal(latinToCyrillic("O'zbekiston"), 'Ўзбекистон');
    assert.equal(latinToCyrillic('O‘zbekiston'), 'Ўзбекистон');
    assert.equal(latinToCyrillic("g'alaba"), 'ғалаба');
    assert.equal(latinToCyrillic('gʻalaba'), 'ғалаба');
    assert.equal(latinToCyrillic("ma'lumot"), 'маълумот');
    assert.equal(latinToCyrillic("MA'LUMOTNOMA"), 'МАЪЛУМОТНОМА');
  });

  it("yo'q / yo'l kabi so'zlarni digrafdan oldin to'g'ri o'giradi", () => {
    assert.equal(latinToCyrillic("yo'q"), 'йўқ');
    assert.equal(latinToCyrillic("yo'nalish"), 'йўналиш');
    assert.equal(latinToCyrillic('yoqimli'), 'ёқимли');
  });

  it('digraflar va so‘z boshidagi e harfini to‘g‘ri o‘giradi', () => {
    assert.equal(latinToCyrillic('Toshkent shahri'), 'Тошкент шаҳри');
    assert.equal(latinToCyrillic('Chilonzor'), 'Чилонзор');
    assert.equal(latinToCyrillic('eshik'), 'эшик');
    assert.equal(latinToCyrillic('Erkin ariza'), 'Эркин ариза');
    assert.equal(latinToCyrillic('mehnat faoliyati'), 'меҳнат фаолияти');
    assert.equal(latinToCyrillic('Yangi yutuq'), 'Янги ютуқ');
  });

  it('email, URL, @handle va preserveTokens so‘zlarini buzmasdan saqlaydi', () => {
    const input =
      'Aloqa: ali.karimov@gmail.com, havola https://github.com/mirsaidbek-code/DocSheet, @mirsaidbek, React va Excel biladi.';
    const output = latinToCyrillic(input, { preserveTokens: ['React', 'Excel'] });

    assert.ok(output.includes('ali.karimov@gmail.com'));
    assert.ok(output.includes('https://github.com/mirsaidbek-code/DocSheet'));
    assert.ok(output.includes('@mirsaidbek'));
    assert.ok(output.includes('React'));
    assert.ok(output.includes('Excel'));
    assert.ok(output.includes('Алоқа:'));
    assert.ok(output.includes('билади.'));
  });

  it('Kirilldan Lotinga to‘g‘ri o‘giradi', () => {
    assert.equal(cyrillicToLatin('Ўзбекистон'), 'O‘zbekiston');
    assert.equal(cyrillicToLatin('Ғалаба'), 'G‘alaba');
    assert.equal(cyrillicToLatin('Йўқ'), 'Yo‘q');
    assert.equal(cyrillicToLatin('Эшик'), 'Eshik');
    assert.equal(cyrillicToLatin('Ер юзи'), 'Yer yuzi');
    assert.equal(cyrillicToLatin('Меҳнат'), 'Mehnat');
    assert.equal(cyrillicToLatin('МАЪЛУМОТ'), 'MA’LUMOT');
  });

  it('manba va maqsad alifbo bir xil bo‘lsa matnni o‘zgartirmaydi', () => {
    const text = "O'zbekiston — React, ali@mail.uz";
    assert.equal(transliterateText(text, 'latn', 'latn'), text);
    assert.equal(transliterateText('Ўзбекистон', 'cyrl', 'cyrl'), 'Ўзбекистон');
  });
});
