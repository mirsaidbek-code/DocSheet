# 1-BOSQICH: Dastlabki Texnik Topshiriq (TZ v1.0)

## 1. Loyiha haqida umumiy ma’lumot
- **Loyiha nomi (ishchi):** HujjatUz / SmartDoc Builder
- **Maqsad:** O‘zbekiston bozori uchun obyektivka (ma’lumotnoma), rezyume/CV va rasmiy arizalarni ro‘yxatdan o‘tmasdan tez yaratish, real vaqtda ko‘rish hamda PDF, Word (`.docx`) va Excel/CSV formatlarida yuklab olish imkonini beruvchi mobile-first veb-ilova.
- **Maqsadli auditoriya:**
  - *MVP (B2C):* Ish izlovchilar, talabalar, xodimlar, nusxa ko‘chirish va kompyuter xizmatlari shoxobchalari.
  - *Kelajakda (B2B):* HR va kadrlar bo‘limlari.
- **Monetizatsiya:** Freemium (MVP’da barcha asosiy shablonlar va eksport bepul, watermark’siz; keyinchalik kengaytirilgan shablonlar, obuna va B2B tariflar).

---

## 2. Funksional talablar (MVP)

### 2.1. Hujjat turlari
1. **Obyektivka (Ma’lumotnoma):**
   - 3×4 rasm yuklash va qirqish (crop).
   - Shaxsiy/biografik ma’lumotlar (F.I.O., tug‘ilgan sana va joyi, millati, partiyaviyligi, ma’lumoti, tamomlagan OTM, mutaxassisligi, ilmiy darajasi, chet tillari, davlat mukofotlari, deputatligi).
   - Mehnat faoliyati jadvali (yillar va lavozim/tashkilot).
   - Yaqin qarindoshlar jadvali (qarindoshligi, F.I.O., tug‘ilgan yili va joyi, ish joyi va lavozimi, turar joyi).
2. **Rezyume / CV:**
   - 2–3 ta shablon: *Klassik (rasmiy)*, *Zamonaviy (toza ikki ustunli)*, *Minimalistik (ATS-friendly)*.
   - Bo‘limlar: Aloqa, Qisqacha ma’lumot (Summary), Ish tajribasi, Ta’lim, Ko‘nikmalar (Skills), Tillar, Sertifikatlar/Loyihalar.
3. **Ariza:**
   - Tayyor shablonlar: *Ishga kirish*, *Ishdan bo‘shash*, *Mehnat ta’tili*, *Moddiy yordam*, *Erkin matnli ariza*.
   - Maydonlar: Kimga (tashkilot, rahbar lavozimi va F.I.O.), Kimdan (ariza beruvchi F.I.O., lavozim/manzil/telefon), Ariza matni, Sana.

### 2.2. Umumiy funksiyalar
- **Mehmon rejimi:** Ro‘yxatdan o‘tishsiz darhol ishlash.
- **Ma’lumotlarni qayta ishlatish:** Profil ma’lumotlari (F.I.O., aloqa, manzil, ta’lim, ish tajribasi) barcha hujjatlar o‘rtasida avtomatik ulashiladi.
- **Lotin ↔ Kirill transliteratsiyasi:** Bir tugma bilan hujjat matnini o‘zbek lotinidan kirillga va aksincha o‘girish.
- **Nusxalash (Duplicate):** Mavjud hujjat qoralamasidan nusxa olish.
- **Ixtiyoriy AI yordamchi:** Matnni rasmiy uslubga keltirish, imlo/uslubni sayqallash va bo‘sh maydonlarni to‘ldirishga ko‘maklashish.
- **Bir bosishda tozalash (Reset):** Qurilmada saqlangan barcha qoralama va shaxsiy ma’lumotlarni o‘chirish.

---

## 3. UI/UX talablari
- **Yondashuv:** Mobile-first, oq-ko‘k rasmiy rang palitrasi, minimalistik va tezkor interfeys (FlowCV / Resume.io darajasidagi tartib), Dark/Light rejim.
- **Desktop:** Chapda forma, o‘ngda A4 real vaqtda ko‘rinish (*Live Preview*).
- **Mobil:** Bosqichma-bosqich forma (*Stepper/Wizard*) + pastki/yuqori panelda «Ko‘rish» (*Preview*) tugmasi.
- **Til:** MVP’da O‘zbekcha lotin (interfeys va shablonlar); kelajakda O‘zbekcha kirill va Ruscha.

---

## 4. Ma’lumotlar oqimi va saqlash
- **Saqlash:** Brauzerda `localStorage` orqali qoralamalar va foydalanuvchi profilini saqlash.
- **Maxfiylik:** Ma’lumotlar qurilmadan tashqariga chiqmaydi (serverda saqlanmaydi), foydalanuvchi «Tozalash» tugmasi bilan barchasini o‘chira oladi.
- **Kelajak integratsiyalar:** Shaxsiy kabinet + bulutli baza, Telegram Bot / Mini App, Click / Payme, QR-kod / ulashish havolasi.

---

## 5. Eksport mantiqi
- **PDF:** A4 formatda, aniq sahifalangan yuklab olish.
- **Word (`.docx`):** Microsoft Word’da tahrirlanadigan matn, paragraflar va jadvallar; obyektivkada rasmiy A4 va Times New Roman uslubi.
- **Excel (`.xlsx`) va CSV:** Ma’lumotlar/jadvallarni eksport qilish.
- **Fayl nomlash:** `Familiya_HujjatTuri.pdf` / `.docx` / `.xlsx` (masalan, `Karimov_Obyektivka.docx`). Watermark yo‘q.

---
---

# 2-BOSQICH: Tanqidiy Muhandislik va Foydalanuvchi Tahlili (Audit)

Quyida TZ v1.0 mustaqil **Senior Full-Stack/Frontend muhandis** hamda **real foydalanuvchi (ish izlovchi va nusxa ko‘chirish shoxobchasi operatori)** nuqtayi nazaridan tanqidiy tahlil qilindi.

> [!WARNING]
> TZ v1.0 umumiy g‘oya sifatida to‘g‘ri, ammo to‘g‘ridan-to‘g‘ri dasturlashga berilsa, ishlab chiqish jarayonida **9 ta jiddiy arxitektura, UX va eksport muammosiga** olib keladi.

---

### 1. `localStorage` kvota cheklovi va rasm tufayli ma’lumot yo‘qolishi (Kritik — Muhandislik)
- **Muammo:** TZ v1.0 barcha qoralamalar va 3×4 rasmlarni `localStorage`’da saqlashni ko‘zda tutadi. `localStorage` chegarasi ko‘pchilik brauzerlarda atigi **5 MB**. Telefondan yuklangan bitta rasm (2–4 MB) base64 formatida +33% kattalashadi. Foydalanuvchi 2–3 ta hujjatni `Duplicate` qilsa, `QuotaExceededError` yuz beradi va qoralama saqlanmay qoladi.
- **Yechim:** Qoralamalar va rasmlar uchun **IndexedDB** ishlatish, 3×4 rasmni saqlashdan oldin mijoz tomonida `354×472 px` (300 DPI, ~80–180 KB JPEG/WebP) gacha siqish, `localStorage`’da esa faqat yengil sozlamalarni (Dark/Light, til) saqlash.

### 2. «Profil avtomatik ko‘chadi» mantiqi va nusxa ko‘chirish shoxobchasi konflikti (Kritik — Foydalanuvchi)
- **Muammo:** Auditoriyada **nusxa ko‘chirish xizmatlari** bor. Agar bitta hujjatdagi tahrir umumiy profilni avtomatik o‘zgartirsa, kuniga 20 ta mijozga hujjat qiladigan operator A mijozning qarindoshlari yoki manzilini B mijozning hujjatiga aralashtirib yuboradi. Oddiy foydalanuvchi ham 2 xil vakansiyaga 2 xil CV tayyorlaganda bittasini o‘zgartirib ikkinchisini buzib qo‘yishi mumkin.
- **Yechim:** **Asosiy profil (Master Profile)** va **Hujjat nusxasi (Document Snapshot)** tushunchalarini ajratish. Yangi hujjat ochilganda 2 ta tanlov bo‘ladi: *«Mening profilimdan to‘ldirish»* yoki *«Bo‘sh hujjat (yangi shaxs uchun)»*. Hujjat ichidagi tahrir faqat shu hujjatga ta’sir qiladi; profilni yangilash esa alohida *«Profilga saqlash»* tugmasi bilan bajariladi.

### 3. PDF eksportida rastr (`html2canvas`) xavfi va ATS buzilishi (Kritik — Eksport)
- **Muammo:** TZ v1.0’da PDF qanday generatsiya qilinishi ochiq qolgan. Ko‘p dasturchilar eng oson yo‘l sifatida `html2canvas + jsPDF` tanlaydi. Natija: matn rasmga aylanib qoladi (nusxalab bo‘lmaydi, HR/ATS tizimlari o‘qiy olmaydi), sifat xiralashadi va Obyektivkadagi qarindoshlar jadvali sahifa chegarasida yarmidan qirqilib ketadi.
- **Yechim:** Rastrli PDF’ni qat’iyan taqiqlash. **Vektorli, matni tanlanadigan (selectable) PDF** generatsiyasini belgilash (masalan, `@react-pdf/renderer` yoki shriftlari biriktirilgan vektorli PDF dvigateli + desktopda zaxira `Print-to-PDF`), jadvallar uchun satr bo‘linmasligi (`wrap={false}` / `cantSplit`) va sahifa o‘tganda jadval sarlavhasi takrorlanishi shartini qo‘shish.

### 4. Mobil brauzerlar va Telegram WebView’da fayl yuklab olish xavfi (Yuqori — Mobil/Eksport)
- **Muammo:** iOS Safari va Telegram ichki brauzerida (O‘zbekistonda mobil trafikning katta qismi havolani Telegram’dan ochadi!) oddiy `<a download>` orqali `Blob` yuklab olish ko‘pincha ishlamaydi yoki nomsiz fayl ochib yuboradi.
- **Yechim:** Mobil muhitni (ayniqsa In-App WebView) aniqlash: iloji bo‘lsa Web Share API (`navigator.share({ files })`) orqali «Saqlash / Telegramga yuborish» imkonini berish, aks holda foydalanuvchiga aniq tushunarli zaxira tugma (*«Brauzerda ochish»*) ko‘rsatish.

### 5. Lotin ↔ Kirill transliteratsiyasidagi buzilishlar (Yuqori — Til/Mantiq)
- **Muammo:** Oddiy harfma-harf almashtirish quyidagilarni buzadi:
  - Har xil apostrof belgilari (`'`, `’`, `‘`, `ʻ`, `` ` ``) — `o'`, `g'` noto‘g‘ri o‘giriladi.
  - Digraflar va kontekst: `sh`, `ch`, `ya`, `yo`, `yu`, so‘z boshidagi `e` → `э` vs o‘rtadagi `e` → `е`, `ts` → `ц`.
  - **Eng katta xato:** Email (`ali@gmail.com`), havolalar (`github.com/...`), texnologiyalar (`React`, `Excel`, `AutoCAD`) kirillga aylanib ketadi (`Реакт`, `али@гмаил.ком`).
  - Lotin → Kirill → Lotin qayta bosilganda ma’lumot degradatsiyasi (round-trip drift).
- **Yechim:** Maydon darajasidagi transliteratsiya qoidasi (*transliterate* vs *preserve* — email/URL/raqamlar hech qachon o‘girilmaydi; ko‘nikmalar ixtiyoriy) + **asl manba matnni saqlash** (transliteratsiya alohida ko‘rinish/eksport qatlami sifatida yoki «Asliga qaytarish» bilan ishlaydi).

### 6. Word (`.docx`) va PDF o‘rtasidagi vizual nomuvofiqlik (Yuqori — Eksport)
- **Muammo:** `.docx` fayl HTML’dan to‘g‘ridan-to‘g‘ri konvertatsiya qilinsa, Word’da jadvallar siljib ketadi, 3×4 rasm ustiga matn chiqib qoladi.
- **Yechim:** `.docx`’ni `docx` (OOXML) kutubxonasi orqali **aniq struktura bilan** yaratish: A4 sahifa o‘lchami, aniq hoshiyalar (chap 25–30 mm, o‘ng 15 mm, yuqori/pastki 20 mm), Times New Roman 12/14 pt (Obyektivka va Ariza uchun), ustun kengliklari foiz/DXA’da qat’iy belgilangan, 3×4 rasm ko‘rinmas 2 ustunli jadvalning o‘ng katakchasida qotirilgan.

### 7. Excel (`.xlsx`) va CSV’ning aniq ssenariysi yo‘qligi (O‘rta — Mahsulot/Eksport)
- **Muammo:** Bitta ariza yoki obyektivka ichida ichma-ich ro‘yxatlar (ish joylari, qarindoshlar) bor. Ularni bitta tekis CSV jadvalga tashlash tushunarsiz ustunlar hosil qiladi. Bundan tashqari, Windows Microsoft Excel UTF-8 BOM’siz CSV’dagi o‘zbek/kirill harflarini buzuq belgilarda (`ÐžÐ±`) ochadi.
- **Yechim:** Excel/CSV eksportini **2 ta aniq rejimga** bo‘lish:
  1. *Bitta hujjatning tuzilgan eksporti (`.xlsx` ko‘p varaqali):* 1-varaq: Shaxsiy ma’lumotlar, 2-varaq: Mehnat faoliyati, 3-varaq: Ta’lim, 4-varaq: Yaqin qarindoshlar.
  2. *Qoralamalar ro‘yxati eksporti (`.xlsx` / `.csv` UTF-8 BOM bilan):* Saqlangan barcha hujjatlar/mijozlar reyestri (F.I.O., telefon, hujjat turi, lavozim, sana) — nusxa ko‘chirish shoxobchalari va kelajakdagi HR uchun darhol foydali.

### 8. AI funksiyasi va «ma’lumot qurilmadan chiqmaydi» va’dasi o‘rtasidagi ziddiyat (Yuqori — Xavfsizlik/Biznes)
- **Muammo:** Agar MVP’da AI matn sayqallash bo‘lsa, matn baribir server/LLM API’ga yuboriladi. Bu maxfiylik bayonotiga zid bo‘lib qolishi mumkin. Qolaversa, ro‘yxatdan o‘tishsiz bepul AI endpoint botlar tomonidan tezda suiiste’mol qilinadi (API xarajati nazoratsiz oshadi).
- **Yechim:**
  - AI’ni qat’iy **opt-in** qilish va faqat foydalanuvchi tanlagan bitta matn blokini (masalan, «Ish majburiyatlari» yoki «Ariza matni») yuborish — pasport, qarindoshlar, telefon va rasm hech qachon AI’ga yuborilmaydi.
  - Foydalanuvchiga bir martalik aniq ogohlantirish ko‘rsatish.
  - Backend proxy orqali qat’iy rate-limit (masalan, IP/sessiya bo‘yicha kuniga 5–10 ta so‘rov) va AI kalitini brauzerda aslo saqlamaslik.

### 9. Mobilda keng jadvallar va A4 Preview ergonomikasi (O‘rta — UX)
- **Muammo:** Obyektivkadagi «Yaqin qarindoshlar» jadvali 5–6 ustunli; 360px telefon ekranida jadval ichida yozish juda noqulay. A4 varaq (794px) telefonda kichraytirilganda matn o‘qilmaydi.
- **Yechim:** Mobilda jadval qatorlarini **ochiladigan kartochkalar (Accordion Cards)** shaklida tahrirlash (yuqoriga/pastga surish va o‘chirish tugmalari bilan). Preview oynasida esa «Ekranga moslash» + barmoq bilan kattalashtirish (pinch-to-zoom) qo‘llash.

---

> **Keyingi qadam:** Ushbu barcha 9 ta kamchilik to‘liq bartaraf etilgan **Yakuniy Texnik Topshiriq (TZ v2.0)** alohida toza hujjatda — [tz_yakuniy_v2.md](file:///C:/Users/user/.gemini/antigravity/brain/6c454604-948b-46c2-bfba-48e84e4945c1/tz_yakuniy_v2.md) faylida tayyorlandi.
