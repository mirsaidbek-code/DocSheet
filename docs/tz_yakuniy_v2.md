# 3-BOSQICH: Yakuniy Texnik Topshiriq (TZ v2.0 — Final)

> [!NOTE]
> Ushbu hujjat **DocSheet** loyihasi uchun dastlabki talablar hamda mustaqil muhandislik va UX auditi natijalari asosida qayta ishlangan yakuniy spetsifikatsiyadir. MVP bosqichida dasturlash, dizayn va testlash uchun yagona manba (Single Source of Truth) sifatida foydalaniladi.

---

## 1. Loyiha pasporti va biznes maqsadlari

| Ko‘rsatkich | Tavsif |
|---|---|
| **Loyiha nomi** | **DocSheet** |
| **GitHub repozitoriya** | https://github.com/mirsaidbek-code/DocSheet |
| **Mahsulot turi** | Mobile-first veb-ilova (PWA-tayyor) — rasmiy va karyera hujjatlari konstruktori |
| **Asosiy hujjatlar** | Obyektivka (Ma’lumotnoma), Rezyume / CV, Rasmiy Ariza |
| **Eksport formatlari** | PDF (vektorli, matni tanlanadigan), Word (`.docx` — tahrirlanadigan), Excel (`.xlsx`), CSV (UTF-8 BOM) |
| **Auditoriya (MVP)** | B2C: ish izlovchilar, talabalar, xodimlar, nusxa ko‘chirish/kompyuter xizmatlari operatorlari |
| **Auditoriya (V2+)** | B2B: HR bo‘limlari, tashkilotlar, Telegram Mini App foydalanuvchilari |
| **Monetizatsiya** | Freemium: MVP’da asosiy shablonlar va watermark’siz eksport bepul; V2+ da premium shablonlar, bulutli sinxronizatsiya, kengaytirilgan AI va B2B obuna |
| **Tillar va alifbo** | MVP: O‘zbekcha lotin (interfeys va shablonlar) + **Lotin ↔ Kirill** aqlli transliteratsiya. V2+: O‘zbekcha kirill va Ruscha to‘liq interfeys |

### MVP muvaffaqiyat mezonlari (KPI)
- Yangi foydalanuvchi ro‘yxatdan o‘tmasdan **3–5 daqiqa ichida** tayyor Ariza yoki Obyektivkani yuklab ola olishi.
- Eksport qilingan `.docx` fayl Microsoft Word / LibreOffice’da formati buzilmasdan ochilishi va tahrirlanishi.
- Mobil qurilmalarda (360px+) barcha formalar gorizontal skrollsiz ishlashi.

---

## 2. Foydalanuvchi rollari va asosiy ssenariylar

### 2.1. Rollar (MVP)
1. **Oddiy foydalanuvchi (Mehmon):** O‘zi uchun 1 yoki bir nechta hujjat (masalan, Obyektivka + CV + Ariza) yaratadi, profilini saqlaydi, kerak bo‘lganda tahrirlaydi va yuklab oladi.
2. **Tezkor operator (Nusxa ko‘chirish xizmati):** Kuniga bir nechta turli mijozlar uchun tezda «Bo‘sh hujjat (yangi shaxs)» yaratadi, 3×4 rasm qirqadi, `.docx`/PDF yuklaydi yoki to‘g‘ridan-to‘g‘ri chop etadi, keyin qoralamalarni reyestr sifatida ko‘radi yoki tozalaydi.

### 2.2. Asosiy foydalanuvchi oqimlari (User Flows)
1. **Hujjat yaratish oqimi:**
   - Bosh sahifa → Hujjat turini tanlash (`Obyektivka` / `Rezyume` / `Ariza`) → Boshlang‘ich holatni tanlash:
     - *«Mening profilimdan to‘ldirish»* (agar profil mavjud bo‘lsa),
     - *«Bo‘sh hujjat (yangi shaxs uchun)»*,
     - *«Namuna bilan boshlash»* (yangi foydalanuvchi tushunishi uchun).
   - Forma to‘ldirish → Real vaqtda ko‘rish (Desktop) / «Ko‘rish» tugmasi (Mobil) → Lotin/Kirill tanlash → Eksport (`PDF`, `.docx`, `.xlsx`, `.csv`, `Chop etish`).
2. **Nusxalash (Duplicate) va tahrirlash:**
   - «Mening hujjatlarim» ro‘yxatida har bir qoralamada: *Tahrirlash*, *Nusxa olish (Duplicate)*, *Nomini o‘zgartirish*, *O‘chirish*.
3. **Tezkor tozalash (Privacy Reset):**
   - Har doim ko‘rinadigan sozlamalar/header menyusida *«Barcha ma’lumotlarni tozalash»* (tasdiqlash oynasi bilan) → IndexedDB va `localStorage`’dagi barcha foydalanuvchi ma’lumotlari butunlay o‘chiriladi.

---

## 3. Hujjatlar bo‘yicha batafsil funksional spetsifikatsiya

### 3.1. Obyektivka (O‘zbekiston davlat standarti asosida)
- **Sarlavha bloki:** Markazda **MA’LUMOTNOMA**, ostida **F.I.O.** (qalin shriftda).
- **Yuqori biografik blok (2 ustunli setka + o‘ng burchakda 3×4 rasm):**
  - 3×4 rasm (30×40 mm nisbat, brauzerda crop + zoom + aylantirish).
  - *Boshlanish sanasi va hozirgi lavozimi* (masalan: `2022-yil 10-yanvardan: «...» MChJ bosh mutaxassisi`).
  - Tug‘ilgan yili (`YYYY-yil DD-oy`), Tug‘ilgan joyi, Millati, Partiyaviyligi (standart: `yo‘q`).
  - Ma’lumoti (`Oliy` / `O‘rta maxsus` / `O‘rta`), Tamomlagan (qachon va qaysi muassasa).
  - Ma’lumoti bo‘yicha mutaxassisligi, Ilmiy darajasi (`yo‘q`), Ilmiy unvoni (`yo‘q`).
  - Qaysi chet tillarini biladi, Davlat mukofotlari bilan taqdirlanganmi (`yo‘q`), Xalq deputatlari/saylanadigan organlar a’zosimi (`yo‘q`).
- **Mehnat faoliyati (dinamik ro‘yxat):**
  - Har bir qator: `Boshlanish yili`, `Tugash yili` (yoki `hozirgi vaqtgacha` belgilagichi), `Tashkilot va lavozim`.
  - Qatorlarni qo‘shish, o‘chirish va tartibini o‘zgartirish (↑/↓).
- **Yaqin qarindoshlari haqida ma’lumot (5 ustunli jadval, odatda yangi sahifadan yoki mantiqiy ajratish bilan):**
  - Ustunlar: `Qarindoshligi` (tanlov ro‘yxati: Otasi, Onasi, Turmush o‘rtog‘i, Akasi, Ukasi, Opasi, Singlisi, O‘g‘li, Qizi + erkin kiritish), `Familiyasi, ismi va otasining ismi`, `Tug‘ilgan yili va joyi`, `Ish joyi va lavozimi` (vafot etgan bo‘lsa — yili), `Turar joyi`.
- **Tipografika qoidasi:** A4, Times New Roman (yoki unga metrik jihatdan teng Liberation Serif / Tinos), 12 pt asosiy matn, 10–11 pt jadval matni.

### 3.2. Rezyume / CV
- **MVP shablonlari (3 ta):**
  1. **Klassik (Rasmiy):** Bir ustunli, an’anaviy chiziqlar bilan, korporativ va davlat tashkilotlari uchun.
  2. **Zamonaviy (Clean 2-Column):** Chapda yengil ko‘k/kulrang yon panel (rasm, aloqa, ko‘nikmalar, tillar), o‘ngda tajriba va ta’lim.
  3. **Minimalistik (ATS-Friendly):** Rasmsiz yoki ixtiyoriy rasmli, faqat toza tipografika, xalqaro va IT kompaniyalar uchun.
- **Bo‘limlar (yoqish/o‘chirish mumkin):**
  - Shaxsiy ma’lumotlar va aloqa (F.I.O., maqsadli lavozim, telefon, email, shahar, Telegram/LinkedIn/Portfolio havolalari, ixtiyoriy rasm).
  - Qisqacha o‘zi haqida (Summary).
  - Ish tajribasi (lavozim, kompaniya, davr, asosiy yutuqlar/vazifalar — bullet list).
  - Ta’lim (muassasa, yo‘nalish, daraja, yillar).
  - Ko‘nikmalar (tag/chip shaklida), Tillar (darajasi bilan: A1–C2 / Ona tili), Qo‘shimcha bo‘lim (Sertifikatlar / Loyihalar).

### 3.3. Rasmiy Ariza
- **Tayyor shablonlar (5 ta):**
  1. Ishga qabul qilish haqida
  2. O‘z xohishiga ko‘ra ishdan bo‘shash haqida
  3. Navbatdagi / o‘z hisobidan mehnat ta’tili haqida
  4. Moddiy yordam ajratish haqida
  5. Erkin matnli ariza
- **Tuzilmasi (O‘zbekiston ish yuritish standarti):**
  - Yuqori o‘ng burchak (sahifa kengligining ~45–50% qismi): *Kimga* (Tashkilot nomi, rahbar lavozimi va F.I.O. jo‘nalish kelishigida), *Kimdan* (Ariza beruvchi lavozimi/manzili, F.I.O. chiqish kelishigida, telefon).
  - Markazda: **A R I Z A** (yoki **ARIZA**).
  - Asosiy matn: xatboshi (1.25 cm chekinish), ikki chetdan tekislangan (justify), avtomatik shablon matni + tahrirlash imkoniyati.
  - Pastki qism: Chapda sana (`DD.MM.YYYY`), o‘rtada/o‘ngda imzo joyi va F.I.O.

---

## 4. Lotin ↔ Kirill transliteratsiyasi va AI yordamchi qoidalari

### 4.1. Aqlli transliteratsiya (Lossless)
- **Asl manba saqlanishi:** Hujjat ma’lumotlari foydalanuvchi kiritgan asl holatda (`sourceScript: 'latn' | 'cyrl'`) saqlanadi; alifbo almashtirilganda asl matndan qayta hisoblanadi (qayta-qayta bosilganda imlo buzilmaydi).
- **Apostrof normalizatsiyasi:** `'`, `’`, `‘`, `ʻ`, `` ` `` belgilari yagona ichki qoidaga keltirilib, `o‘` ↔ `ў`, `g‘` ↔ `ғ`, tutuq belgisi `’` ↔ `ъ` to‘g‘ri o‘giriladi.
- **Kontekst qoidalari:** `sh` ↔ `ш`, `ch` ↔ `ч`, `ya/yo/yu/ye` ↔ `я/ё/ю/е`, so‘z boshidagi `e` ↔ `э`, `ts` ↔ `ц` qoidalari qo‘llanadi.
- **O‘girilmaydigan maydonlar (Whitelist/Skip):** Email, URL/havolalar, telefon raqamlari, sanalar va raqamlar hech qachon transliteratsiya qilinmaydi. Ko‘nikmalar (Skills) va kompaniya nomlari uchun *«Asl yozuvda qoldirish»* sozlamasi bo‘ladi.

### 4.2. Ixtiyoriy AI matn sayqallash (MVP v1’da abstraksiya/mock → keyin haqiqiy LLM)
- **Qo‘llash joylari:** Faqat matnli bloklar — CV Summary, Ish majburiyatlari, Ariza asosiy matni.
- **Bosqichli joriy etish:** MVP’ning birinchi ishchi versiyasida to‘liq UI («AI bilan sayqallash» tugmasi, maxfiylik ogohlantirishi, taklifni qabul qilish/bekor qilish) hamda almashtiriladigan `AiTextService` abstraksiya qatlami (mock provayder + tayyor `/api/ai/polish` route skeleti) yaratiladi. Asosiy hujjatlar, Lotin ↔ Kirill va barcha eksportlar barqaror ishlagach, faqat provayder almashtirilib haqiqiy LLM API kaliti ulanadi.
- **Maxfiylik kafolati:** AI tugmasi bosilganda **faqat shu bitta matn maydoni** va kontekst (lavozim/ariza turi) server proxy’ga yuboriladi. F.I.O., telefon, manzil, qarindoshlar jadvali va rasm AI’ga **aslo yuborilmaydi**. Birinchi marta ishlatganda qisqa ogohlantirish chiqadi.
- **Himoya va barqarorlik:** Next.js Route Handler proxy (API kaliti faqat serverda), IP/sessiya bo‘yicha kunlik limit (masalan, 10 so‘rov/kun). AI xizmati vaqtincha ishlamasa, ilovaning qolgan barcha funksiyalari to‘liq oflayn/uzluksiz ishlashda davom etadi.

---

## 5. UI/UX arxitekturasi va mobil ergonomika

- **Dizayn tizimi:** Oq-ko‘k rasmiy palitra (Primary: chuqur ko‘k `#1D4ED8` / `#2563EB`, neytral kulrang fonlar), yuqori kontrastli Dark va Light rejimlar, toza tipografika (Inter / Plus Jakarta Sans interfeys uchun; Times New Roman / Liberation Serif rasmiy hujjatlar uchun).
- **Desktop (>= 1024px):**
  - Split-screen: Chapda forma (~48–52%), o‘ngda real vaqtda yangilanadigan A4 sahifa ko‘rinishi (~48–52%) + zoom (75%, 100%, Moslash) va sahifa indikatorlari.
  - Klaviatura bilan tez yurish (`Tab` tartibi, `Ctrl+S` saqlash indikatori, `Ctrl+P` chop etish).
- **Mobil (< 1024px, Mobile-first):**
  - Bosqichma-bosqich forma (Stepper) — yuqorida progress-bar va bo‘limlar ro‘yxati.
  - Jadval ma’lumotlari (Mehnat faoliyati, Yaqin qarindoshlar) **ochiladigan kartochkalar (Accordion Cards)** sifatida ko‘rsatiladi — gorizontal skroll yo‘q.
  - Pastki qotirilgan panelda (Sticky Footer): `Oldingi` / `Keyingi` hamda doimiy **`Ko‘rish (Preview)`** va **`Yuklab olish`** tugmalari.
  - Preview modal oynasida A4 sahifa ekranga moslanadi + pinch-to-zoom ishlaydi.
- **3×4 rasm muharriri:** Brauzerning o‘zida 3:4 nisbatdagi ramka, masshtablash, aylantirish, siqish (`354×472 px`, ≤ 200 KB) va oldindan ko‘rish.

---

## 6. Ma’lumotlar oqimi, saqlash va xavfsizlik arxitekturasi

```mermaid
flowchart TD
    UI["Veb-ilova UI (Mobile Stepper / Desktop Split-View)"]
    Profile["Master Profile (Asosiy profil)"]
    Draft["Document Snapshot (Hujjat nusxasi)"]
    IDB["IndexedDB (Qoralamalar + Siqilgan 3x4 rasmlar)"]
    LS["localStorage (Tema, til, UI sozlamalari)"]
    Trans["Lotin <-> Kirill Dvigateli (Lossless)"]
    Export["Eksport Moduli (Client-side)"]
    AIProxy["Ixtiyoriy AI Proxy (Rate-limited, faqat matn bloki)"]

    UI -->|"Profilga saqlash / Profildan olish"| Profile
    UI -->|"Tahrirlash (izolyatsiyalangan)"| Draft
    Profile <--> IDB
    Draft <--> IDB
    UI <--> LS
    Draft --> Trans
    Trans -->|"Live A4 Preview"| UI
    Trans --> Export
    Export --> PDF["PDF (Vektorli, ATS-friendly)"]
    Export --> DOCX["Word (.docx, tahrirlanadigan OOXML)"]
    Export --> XLS["Excel (.xlsx) & CSV (UTF-8 BOM)"]
    UI -.->|"Faqat opt-in matn bloki"| AIProxy
```

### 6.1. Saqlash qoidalari (Local-First)
- **IndexedDB (`docs`, `profile`, `assets` jadvallari):**
  - `profile`: Foydalanuvchining umumiy ma’lumotlari (F.I.O., aloqa, manzil, ta’lim, ish tajribasi, 3×4 rasm ID).
  - `docs`: Har bir hujjat mustaqil `id`, `type` (`obyektivka | cv | ariza`), `title`, `templateId`, `script` (`latn | cyrl`), `updatedAt`, `data` (to‘liq JSON snapshot) bilan saqlanadi.
  - `assets`: Siqilgan `Blob` ko‘rinishidagi rasmlar (base64 shishishini oldini oladi).
- **Avtosaqlash:** Har bir o‘zgarish 400–600 ms debounce bilan IndexedDB’ga yoziladi; yuqorida «Saqlandi» indikatori ko‘rinadi.
- **Zaxira nusxa (JSON Backup):** Foydalanuvchi xohlasa barcha qoralamalarini `.json` fayl qilib saqlab olishi va boshqa qurilmada qayta yuklashi (Import) mumkin — bulutli kabinet qo‘shilgunga qadar juda foydali ko‘prik.

### 6.2. Ma’lumotlar modeli (qisqacha sxema)
- `BasePersonInfo`: `fullName`, `birthDate`, `birthPlace`, `phone`, `email`, `address`, `photoAssetId`, `links[]`
- `WorkExperienceItem`: `id`, `startDate`, `endDate`, `isCurrent`, `organization`, `position`, `description`
- `EducationItem`: `id`, `startYear`, `endYear`, `institution`, `degree`, `specialty`
- `RelativeItem`: `id`, `relation`, `fullName`, `birthYearAndPlace`, `workplaceAndPosition`, `residence`
- `ArizaPayload`: `presetType`, `recipientOrg`, `recipientTitle`, `recipientName`, `senderTitle`, `senderName`, `senderPhone`, `body`, `date`

---

## 7. Eksport mantiqi va texnik standartlar

| Format | Generatsiya usuli | Sifat va struktura talablari | Fayl nomi qoidasi |
|---|---|---|---|
| **PDF** | Vektorli client-side PDF (`@react-pdf/renderer` yoki shriftli vektor dvigateli) + `Print` tugmasi | Matn to‘liq tanlanadigan va qidiriladigan (ATS-friendly), A4 (210×297 mm), ichiga kirill/lotin qo‘llaydigan shriftlar (Noto Serif / Liberation Serif / Inter) biriktirilgan. Jadvallarda satr sahifa o‘rtasida bo‘linmaydi. | `{Familiya}_{HujjatTuri}.pdf` |
| **Word (`.docx`)** | `docx` (OOXML) kutubxonasi orqali strukturaviy generatsiya | Haqiqiy tahrirlanadigan paragraflar va jadvallar (rasm emas). Obyektivka/Arizada A4, hoshiyalar (chap 25–30mm, o‘ng 15mm, yuqori/pastki 20mm), Times New Roman 12/14 pt, 3×4 rasm (30×40mm) qotirilgan, jadval qatorlarida `cantSplit` va sarlavha takrori. | `{Familiya}_{HujjatTuri}.docx` |
| **Excel (`.xlsx`)** | `exceljs` / `xlsx` kutubxonasi | **2 rejim:** (1) *Bitta hujjat eksporti* — ko‘p varaqali (Shaxsiy, Mehnat faoliyati, Ta’lim, Qarindoshlar); (2) *Hujjatlar reyestri* — barcha saqlangan qoralamalar bitta umumiy jadvalda (avtomatik ustun kengligi + filtr). | `{Familiya}_{HujjatTuri}.xlsx` yoki `Hujjatlar_Royxati_YYYYMMDD.xlsx` |
| **CSV** | UTF-8 **with BOM** (`\uFEFF`) | Windows Excel’da o‘zbek/kirill harflari buzilmasdan ochilishi kafolatlanadi; vergul/qo‘shtirnoqlar RFC 4180 bo‘yicha ekranlanadi. Asosan jadvallar (mehnat faoliyati, qarindoshlar) va qoralamalar reyestri uchun. | `{Familiya}_{Bolim}.csv` / `Hujjatlar_Royxati.csv` |

### Mobil va In-App WebView (Telegram) yuklab olish kafolati
- Standart brauzerlarda: to‘g‘ridan-to‘g‘ri fayl yuklab olish (`Blob` + tozalangan ASCII/Unicode xavfsiz fayl nomi).
- Mobil/iOS/Telegram WebView muhitida: imkon bo‘lsa `navigator.share({ files })` orqali «Saqlash / Ulashish» oynasini ochish; aks holda faylni yangi oynada ochish + foydalanuvchiga qisqa yo‘riqnoma ko‘rsatish.

---

## 8. Tasdiqlangan texnologik stek

- **Frontend va Server Routes:** **Next.js (App Router)**, TypeScript (qat’iy tiplar), Tailwind CSS.
- **Forma va validatsiya:** React Hook Form + Zod (qadam-baqadam validatsiya).
- **Holat va saqlash:** Zustand + IndexedDB (`dexie`).
- **Rasm qirqish:** `react-easy-crop` + Canvas orqali JPEG/WebP siqish.
- **Eksport kutubxonalari:**
  - PDF: `@react-pdf/renderer` (vektorli, biriktirilgan shriftlar bilan).
  - Word: `docx` (to‘liq OOXML nazorati).
  - Excel/CSV: `exceljs` + maxsus UTF-8 BOM CSV generator.
- **AI qatlami:** Next.js Route Handler (`/api/ai/polish`) + `AiTextService` abstraksiyasi (MVP v1’da mock provayder; eksportlar barqarorlashgach haqiqiy LLM API kaliti va rate-limit ulanadi).

---

## 9. Bosqichma-bosqich amalga oshirish rejasi (Roadmap)

### 1-bosqich: MVP (Asosiy ishga tushirish)
1. Loyiha skeleti, Dark/Light dizayn tizimi, IndexedDB saqlash va Master Profile ↔ Document Snapshot mexanizmi.
2. **Obyektivka** konstruktori (3×4 crop, jadvallar, mobile accordion, desktop live preview) + PDF/`.docx` eksport.
3. **Ariza** (5 ta shablon + erkin matn) va **Rezyume/CV** (3 ta shablon) konstruktorlari + PDF/`.docx` eksport.
4. **Lotin ↔ Kirill** aqlli transliteratsiya dvigateli va **Excel/CSV** (hujjat + reyestr) eksporti.
5. **Nusxalash (Duplicate)**, **Bir bosishda tozalash (Reset)**, **JSON zaxira**, hamda ixtiyoriy **AI matn sayqallash** (rate-limited proxy).
6. Mobil brauzerlar (iOS Safari, Android Chrome, Telegram WebView) va Microsoft Word / LibreOffice’da eksport sifati bo‘yicha QA testlash.

### 2-bosqich: Kengaytirish (V2 — Monetizatsiya va ekotizim)
- O‘zbekcha kirill va Ruscha to‘liq interfeys.
- Shaxsiy kabinet (Telegram / Google orqali kirish) va bulutli sinxronizatsiya.
- Freemium tariflar + Click / Payme integratsiyasi, premium CV shablonlari.
- Telegram Mini App (WebApp) va QR-kod / onlayn havola orqali CV ulashish.
- B2B / HR rejimi: xodimlar bazasi, ommaviy Excel import/eksport va ZIP paketli yuklab olish.

---

## 10. Qabul qilish mezonlari (Acceptance Criteria — MVP)
- [ ] Ro‘yxatdan o‘tmasdan Obyektivka, CV va Ariza yaratib, PDF, `.docx`, `.xlsx` va `.csv` formatlarda yuklab olish ishlaydi.
- [ ] 3×4 rasm yuklanganda 3:4 nisbatda qirqiladi, 200 KB dan oshmaydi va PDF hamda `.docx`’da siljimasdan chiqadi.
- [ ] Obyektivka `.docx` fayli Microsoft Word’da tahrirlanadi, Times New Roman shrifti va A4 tartibi saqlanadi.
- [ ] PDF matni tanlanadi va nusxalanadi (rasm emas); 2+ sahifali Obyektivkada jadval qatorlari yarmidan qirqilmaydi.
- [ ] Lotin ↔ Kirill o‘girishda `o‘`, `g‘`, `sh`, `ch` to‘g‘ri ishlaydi, email va URL’lar buzilmaydi.
- [ ] CSV fayl Windows Microsoft Excel’da o‘zbek/kirill harflari buzilmasdan ochiladi.
- [ ] «Yangi shaxs uchun bo‘sh hujjat» profilni buzmaydi; «Barcha ma’lumotlarni tozalash» IndexedDB’ni to‘liq bo‘shatadi.
- [ ] 360px mobil ekranda gorizontal skrollsiz to‘liq foydalanish mumkin.
