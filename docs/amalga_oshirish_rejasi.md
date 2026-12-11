# DocSheet — Loyihani Amalga Oshirish Rejasi (Bosqichma-bosqich)

- **Rasmiy loyiha nomi:** DocSheet
- **GitHub repozitoriya:** https://github.com/mirsaidbek-code/DocSheet

> [!IMPORTANT]
> Ushbu reja [tz_yakuniy_v2.md](file:///C:/Users/user/.gemini/antigravity/brain/6c454604-948b-46c2-bfba-48e84e4945c1/tz_yakuniy_v2.md) hamda tasdiqlangan texnik qarorlar (**Next.js App Router** va MVP v1’da **AI UI + abstraksiya/mock qatlami**) asosida tuzildi. Har bir bosqich mustaqil ravishda tekshiriladigan natija beradi.

---

## Umumiy bosqichlar xaritasi

```mermaid
flowchart LR
    P1["1. Skelet va UI"] --> P2["2. Model va IndexedDB"]
    P2 --> P3["3. Transliteratsiya va 3x4"]
    P3 --> P4["4. Editor Shell va Ariza"]
    P4 --> P5["5. Obyektivka"]
    P5 --> P6["6. Rezyume / CV"]
    P6 --> P7["7. PDF, Word, Excel/CSV"]
    P7 --> P8["8. AI Mock + MVP QA"]
    P8 --> P9["9. Haqiqiy LLM API"]
```

---

## 1-bosqich: Loyiha skeleti, dizayn tizimi va asosiy navigatsiya
**Maqsad:** Next.js (App Router) loyihasini ishga tushirish, oq-ko‘k rasmiy dizayn tizimi, Dark/Light rejim va mobile-first bosh sahifani yaratish.

### Nima qilinadi
- Next.js (App Router, TypeScript, Tailwind CSS) va asosiy paketlarni sozlash.
- Oq-ko‘k rasmiy rang o‘zgaruvchilari, tipografika (`Inter` interfeys uchun, `Liberation Serif` / `Times New Roman` hujjat preview uchun) va Dark/Light rejim almashuvini sozlash (`localStorage`’da saqlanadi).
- Asosiy UI komponentlar to‘plamini (Button, Input, Textarea, Select, Card, Modal, Switch, Tabs, Toast) yaratish.
- Bosh sahifa: 3 ta hujjat turi kartochkalari (`Obyektivka`, `Rezyume / CV`, `Ariza`), «Mening hujjatlarim» bo‘limi skeleti va header (tema + «Tozalash» tugmasi).

### Yaratiladigan fayllar / modullar
- `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/globals.css`
- `src/app/layout.tsx`, `src/app/page.tsx`
- `src/components/layout/Header.tsx`, `src/components/layout/ThemeProvider.tsx`
- `src/components/ui/` (`Button.tsx`, `Input.tsx`, `Select.tsx`, `Card.tsx`, `Modal.tsx`, `Tabs.tsx`, `Toast.tsx`)

### Qanday tekshiriladi
- `npm run dev` va `npm run build` xatosiz ishlaydi.
- Dark/Light rejim almashadi va sahifa yangilanganda saqlanib qoladi.
- 360px (mobil) va 1280px (desktop) ekranlarda layout buzilmaydi va gorizontal skroll yo‘q.

---

## 2-bosqich: Ma’lumotlar modeli, IndexedDB va Master Profile ↔ Document Snapshot
**Maqsad:** Local-first saqlash qatlamini, profilni hujjatlardan izolyatsiya qilish mexanizmini, nusxalash (Duplicate), JSON zaxira va bir bosishda tozalashni (Reset) qurish.

### Nima qilinadi
- Barcha hujjat turlari (`Obyektivka`, `CV`, `Ariza`) va umumiy `MasterProfile` uchun TypeScript tiplar hamda Zod validatsiya sxemalarini yozish.
- `dexie` orqali IndexedDB (`profile`, `docs`, `assets` jadvallari) qatlamini yaratish.
- Zustand store’lari: avtosaqlash (500 ms debounce), «Mening profilimdan to‘ldirish» vs «Bo‘sh hujjat (yangi shaxs uchun)», «Profilga saqlash», `Duplicate`, nomini o‘zgartirish, o‘chirish.
- Barcha qoralamalarni `.json` ko‘rinishida zaxira qilish/qayta yuklash hamda «Barcha ma’lumotlarni tozalash (Reset)» tasdiqlash oynasi.

### Yaratiladigan fayllar / modullar
- `src/types/documents.ts`, `src/types/profile.ts`
- `src/lib/validation/schemas.ts`
- `src/lib/db/indexedDb.ts`, `src/lib/db/backup.ts`
- `src/store/useProfileStore.ts`, `src/store/useDocumentStore.ts`
- `src/components/dashboard/DraftList.tsx`, `src/components/dashboard/NewDocumentModal.tsx`
- `src/components/common/ResetDataModal.tsx`

### Qanday tekshiriladi
- Yangi qoralama yaratish, `Duplicate` qilish va brauzerni qayta yuklashda ma’lumotlar IndexedDB’dan to‘liq tiklanadi.
- «Bo‘sh hujjat (yangi shaxs)» ichidagi tahrir `MasterProfile`’ni o‘zgartirmaydi.
- JSON backup faylni yuklab olib, Reset qilingandan keyin qayta import qilganda barcha qoralamalar qaytadi.
- «Tozalash (Reset)» bosilganda IndexedDB jadvallari to‘liq bo‘shaydi.

---

## 3-bosqich: Aqlli Lotin ↔ Kirill transliteratsiyasi va 3×4 rasm muharriri
**Maqsad:** Hujjatlar uchun imlo buzilmaydigan transliteratsiya dvigateli hamda 3×4 rasmni qirqish va siqish modulini tayyorlash.

### Nima qilinadi
- O‘zbek Lotin ↔ Kirill qoidalar dvigateli: barcha apostrof variantlarini (`'`, `’`, `‘`, `ʻ`, `` ` ``) normalizatsiya qilish, `o‘/g‘/sh/ch/ya/yo/yu/ye/ts`, so‘z boshi `e` → `э` qoidalari.
- Maydon darajasidagi filtr: `email`, `URL`, `telefon`, `sana/raqam` o‘girilmaydi; ko‘nikmalar (Skills) uchun «asl holicha qoldirish» bayrog‘i.
- Asl manba (`sourceScript`) asosida lossless almashtirish.
- `react-easy-crop` asosida 3:4 nisbatli rasm muharriri + Canvas orqali `354×472 px` (≤ 200 KB JPEG/WebP) ga siqib IndexedDB `assets` jadvaliga `Blob` sifatida saqlash.

### Yaratiladigan fayllar / modullar
- `src/lib/transliterate/uzbek.ts`, `src/lib/transliterate/applyToDocument.ts`
- `src/lib/transliterate/__tests__/uzbek.test.ts`
- `src/lib/media/imageCompress.ts`
- `src/components/media/PhotoCropperModal.tsx`

### Qanday tekshiriladi
- Avtomatlashtirilgan unit testlar (`o‘zbek`, `g‘alaba`, `eshik`, `toshkent`, `ali@gmail.com`, `https://t.me/user`, `React / Excel` hamda Lotin → Kirill → Lotin barqarorligi) 100% o‘tadi.
- 3–5 MB telefon rasmi yuklanib 3×4 qirqilganda IndexedDB’da ≤ 200 KB `Blob` saqlanadi va qayta ochilganda sifatli ko‘rinadi.

---

## 4-bosqich: Umumiy muharrir qobig‘i (EditorShell) va Ariza moduli
**Maqsad:** Desktop Split-View + Mobile Stepper qobig‘ini qurish va birinchi to‘liq ishlaydigan hujjat turi — **Ariza**ni yakunlash.

### Nima qilinadi
- `EditorShell`: Desktopda chapda forma / o‘ngda A4 Live Preview (zoom: Moslash, 75%, 100%); mobilda bosqichma-bosqich Stepper + pastki sticky panelda `Ko‘rish (Preview)` modal oynasi (pinch/scale).
- Hujjat yuqori panelida: «Saqlandi» indikatori, `Lotin / Kirill` almashtirgich, «Profilga saqlash» va «Eksport» tugmasi (hozircha Print/tayyor slot).
- **Ariza moduli:** 5 ta tayyor shablon (*Ishga kirish*, *Ishdan bo‘shash*, *Mehnat ta’tili*, *Moddiy yordam*, *Erkin matn*), o‘ng burchakdagi «Kimga / Kimdan» bloki, xatboshili asosiy matn, sana va imzo joyi.

### Yaratiladigan fayllar / modullar
- `src/app/editor/[id]/page.tsx`
- `src/components/editor/EditorShell.tsx`, `src/components/editor/EditorToolbar.tsx`
- `src/components/editor/A4PreviewCanvas.tsx`, `src/components/editor/MobilePreviewModal.tsx`
- `src/features/ariza/presets.ts`, `src/features/ariza/ArizaForm.tsx`, `src/features/ariza/ArizaPreview.tsx`

### Qanday tekshiriladi
- 5 ta ariza shablonidan istalganini tanlab to‘ldirish, real vaqtda A4 ko‘rinishida tekshirish.
- Lotin ↔ Kirill tugmasi bosilganda sarlavha va matn to‘g‘ri o‘giriladi, telefon va sana o‘zgarmaydi.
- Mobilda (360px) bosqichlar bo‘ylab yurish va Preview modalni ochib kattalashtirish silliq ishlaydi.

---

## 5-bosqich: Obyektivka (Ma’lumotnoma) konstruktori
**Maqsad:** O‘zbekiston amaliyotiga mos rasmiy Obyektivka formasi va A4 Live Preview’ni yaratish.

### Nima qilinadi
- 4 bosqichli Obyektivka formasi:
  1. Shaxsiy ma’lumotlar + 3×4 rasm yuklash/qirqish;
  2. Ta’lim, tillar, mukofotlar va qo‘shimcha biografik maydonlar;
  3. Mehnat faoliyati (dinamik qo‘shish, o‘chirish, ↑/↓ tartiblash, «hozirgi vaqtgacha» belgilagichi);
  4. Yaqin qarindoshlar jadvali (desktopda qulay qatorlar, mobilda **Accordion Cards** — gorizontal skrollsiz).
- O‘zbekiston standarti bo‘yicha A4 Live Preview (markazda `MA’LUMOTNOMA`, o‘ng burchakda 3×4 rasm, 2 ustunli biografik blok, mehnat faoliyati va 5 ustunli qarindoshlar jadvali).
- «Namuna bilan to‘ldirish» funksiyasi.

### Yaratiladigan fayllar / modullar
- `src/features/obyektivka/sampleData.ts`
- `src/features/obyektivka/ObyektivkaForm.tsx`
- `src/features/obyektivka/WorkHistorySection.tsx`
- `src/features/obyektivka/RelativesSection.tsx`
- `src/features/obyektivka/ObyektivkaPreview.tsx`

### Qanday tekshiriladi
- «Namuna bilan to‘ldirish» bosilganda to‘liq Obyektivka shakllanadi.
- 3×4 rasm A4 preview’da o‘ng yuqori burchakda matnni qoplamasdan chiqadi.
- 6–8 ta qarindosh va 5+ ta ish joyi qo‘shilganda mobilda kartochkalar orqali qulay tahrirlanadi, desktop preview’da tartib buzilmaydi.

---

## 6-bosqich: Rezyume / CV konstruktori (3 ta shablon)
**Maqsad:** Profil ma’lumotlari bilan uyg‘un ishlaydigan, 3 xil dizayn shabloniga ega CV konstruktorini yaratish.

### Nima qilinadi
- CV formasi: aloqa va havolalar, Summary, ish tajribasi (bullet-list), ta’lim, ko‘nikmalar (tag/chip kiritish + transliteratsiyadan himoya bayrog‘i), tillar (daraja bilan), sertifikatlar/loyihalar va bo‘limlarni yoqish/o‘chirish.
- 3 ta A4 shablon:
  1. **Klassik** (rasmiy bir ustunli),
  2. **Zamonaviy** (2 ustunli oq-ko‘k yon panel),
  3. **Minimalistik (ATS-Friendly)** (toza tipografika).
- Shablonni bir bosishda almashtirish (ma’lumot yo‘qolmaydi).

### Yaratiladigan fayllar / modullar
- `src/features/cv/sampleData.ts`, `src/features/cv/CvForm.tsx`, `src/features/cv/CvPreview.tsx`
- `src/features/cv/templates/ClassicTemplate.tsx`
- `src/features/cv/templates/ModernTemplate.tsx`
- `src/features/cv/templates/MinimalAtsTemplate.tsx`

### Qanday tekshiriladi
- Obyektivkada saqlangan `MasterProfile` asosida CV ochilganda F.I.O., aloqa, ta’lim va ish tajribasi avtomatik to‘ldiriladi.
- 3 ta shablon o‘rtasida almashish real vaqtda ishlaydi.
- Lotin ↔ Kirill o‘girilganda ko‘nikmalar (`React`, `Excel`) va email/havolalar buzilmaydi.

---

## 7-bosqich: Eksport dvigateli — PDF (vektorli), Word (`.docx`) va Excel/CSV
**Maqsad:** Barcha 3 hujjat uchun yuqori sifatli, tahrirlanadigan va mobil/desktopda barqaror ishlaydigan eksport tizimini qurish.

### Nima qilinadi
- **Vektorli PDF (`@react-pdf/renderer`):** Kirill va lotin harflarini to‘liq qo‘llaydigan shriftlarni (`public/fonts/`) ulash; `Obyektivka`, `CV` (3 ta shablon) va `Ariza` uchun A4 PDF hujjatlar (matn tanlanadigan/ATS-friendly, jadvallarda satr bo‘linmaydi).
- **Word (`.docx` — `docx` kutubxonasi):** Haqiqiy tahrirlanadigan OOXML — A4 o‘lcham, rasmiy hoshiyalar, Times New Roman 12/14 pt, 3×4 rasm (30×40 mm) qotirilgan jadval katagida, `cantSplit` qatorlar va sahifa o‘tganda jadval sarlavhasi takrori.
- **Excel (`.xlsx` — `exceljs`):**
  - *Bitta hujjat eksporti:* ko‘p varaqali (Shaxsiy, Mehnat faoliyati, Ta’lim, Qarindoshlar).
  - *Qoralamalar reyestri:* barcha saqlangan hujjatlar bitta umumiy jadvalda (bosh sahifadan eksport).
- **CSV (UTF-8 BOM `\uFEFF`):** Windows Excel’da o‘zbek/kirill harflari buzilmasdan ochiladigan jadval va reyestr eksporti.
- **Yuklab olish yordamchisi:** Fayl nomlash (`Familiya_HujjatTuri.ext`), Chop etish (`Print`), hamda mobil/Telegram WebView uchun `Web Share API` / yangi oyna fallback.

### Yaratiladigan fayllar / modullar
- `public/fonts/` (Liberation Serif / Inter TTF shriftlari)
- `src/lib/export/filename.ts`, `src/lib/export/downloadHelper.ts`, `src/lib/export/fonts.ts`
- `src/lib/export/pdf/` (`ObyektivkaPdf.tsx`, `CvPdf.tsx`, `ArizaPdf.tsx`, `index.ts`)
- `src/lib/export/docx/` (`obyektivkaDocx.ts`, `cvDocx.ts`, `arizaDocx.ts`, `index.ts`)
- `src/lib/export/excel/` (`exportExcel.ts`, `exportCsv.ts`)
- `src/components/export/ExportMenu.tsx`

### Qanday tekshiriladi
- **PDF:** Obyektivka, CV va Ariza PDF’lari yuklab olinadi; matn kursorda belgilanadi va nusxalanadi (rasm emas); ko‘p sahifali Obyektivkada qarindoshlar qatori yarmidan qirqilmaydi.
- **Word (`.docx`):** Microsoft Word / LibreOffice Writer’da ochilib, matn va jadvallar tahrirlanadi, 3×4 rasm joyida turadi.
- **Excel / CSV:** `.xlsx` ko‘p varaqali ochiladi; `.csv` Windows Excel’da o‘zbek/kirill harflari buzilmasdan ko‘rinadi.
- **Fayl nomlari:** `Karimov_Obyektivka.docx`, `Karimov_Rezyume.pdf` kabi aniq shakllanadi, watermark yo‘q.

---

## 8-bosqich: AI matn sayqallash (UI + Abstraksiya/Mock) va MVP yakuniy QA
**Maqsad:** Haqiqiy LLM ulashga 100% tayyor AI interfeysi va mock qatlamini qo‘shish hamda butun MVP’ni yakuniy sifat tekshiruvidan o‘tkazish.

### Nima qilinadi
- `AiTextService` interfeysi va `mockProvider` (CV Summary, ish majburiyatlari va Ariza matnini rasmiy/professional uslubda yaxshilab qaytaradigan deterministik mock).
- Next.js API Route skeleti (`/api/ai/polish`) — kiruvchi payload’ni Zod bilan qat’iy tekshiradi (faqat `text`, `fieldType`, `script`; shaxsiy identifikatorlar qabul qilinmaydi).
- UI: matn maydonlarida «AI bilan sayqallash» tugmasi, bir martalik maxfiylik ogohlantirishi, «Eski vs Yangi» taqqoslash va «Qo‘llash / Bekor qilish».
- Yakuniy QA: `npm run lint`, `npm run build`, unit testlar, mobil (360px) va desktop bo‘yicha TZ v2.0 qabul qilish mezonlarini birma-bir tekshirish.

### Yaratiladigan fayllar / modullar
- `src/lib/ai/types.ts`, `src/lib/ai/mockProvider.ts`, `src/lib/ai/client.ts`
- `src/app/api/ai/polish/route.ts`
- `src/components/ai/AiPolishButton.tsx`, `src/components/ai/AiPrivacyNoticeModal.tsx`

### Qanday tekshiriladi
- CV Summary, Ish majburiyatlari va Ariza matnida AI tugmasi mock taklif beradi va «Qo‘llash» bosilganda matn yangilanadi.
- Network tab’da `/api/ai/polish` so‘rovida F.I.O., telefon, qarindoshlar va rasm yuborilmasligi tasdiqlanadi.
- `npm run lint`, testlar va `npm run build` 0 ta xato bilan o‘tadi.

---

## 9-bosqich (MVP barqarorlashgach): Haqiqiy LLM API ulash
**Maqsad:** UI va qolgan modullarga tegmasdan, faqat server provayderini haqiqiy LLM API’ga almashtirish.

### Nima qilinadi
- `.env.local` orqali LLM API kaliti (`LLM_API_KEY`, `LLM_MODEL`) va `src/lib/ai/llmProvider.ts` yozish.
- `/api/ai/polish` ichida `mockProvider` o‘rniga `llmProvider`’ni yoqish + IP/sessiya bo‘yicha kunlik rate-limit va timeout/fallback himoyasi.

### Yaratiladigan fayllar / modullar
- `src/lib/ai/llmProvider.ts`, `src/lib/ai/rateLimit.ts`, `.env.example`

### Qanday tekshiriladi
- Real matn yuborilganda o‘zbek tilida (lotin/kirillga mos) tabiiy va rasmiy tahrir qaytadi.
- Limitdan oshganda aniq xabar qaytadi, API o‘chirilganda esa asosiy ilova va eksportlar uzluksiz ishlayveradi.
