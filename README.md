# Famous Jalyuzi: sayt + admin panel

Backend yo'q. Barcha ma'lumot bitta **`data.json`** faylida saqlanadi.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `index.html`, `style.css`, `app.js` | Sayt |
| `data.json` | Pardalar, toifalar, Instagram videolar, sozlamalar |
| `images/` | Admin yuklagan rasmlar |
| `admin/index.html` | Admin panel (`/admin` manzilida) |
| `start.bat` | Kompyuterda ishga tushirish |
| `eski/` | Eski dizayn (zaxira nusxa). Kerak bo'lmasa o'chirib tashlang |

## Ishga tushirish

`start.bat` ni ikki marta bosing. Brauzerda admin panel ochiladi:

- Sayt: http://localhost:8000
- Admin: http://localhost:8000/admin/

(`index.html` ni to'g'ridan-to'g'ri ikki marta bosib ochsangiz, brauzer `data.json` ni o'qishga ruxsat bermaydi. Shuning uchun `start.bat` kerak. Hostingda bu muammo yo'q.)

## Admin panel

Manzil: **https://famous-jalyuzi.vercel.app/admin** (istalgan qurilmadan, telefondan ham).

**Bir martalik sozlash** (birinchi kirishda o'zi so'raydi):
1. «GitHub'da kalit yaratish» tugmasini bosing.
2. *Repository access → Only select repositories → famous-jalyuzi* ni tanlab, **Generate token** ni bosing.
3. Kalitni admin panelga qo'ying va parol o'ylab toping.

Shundan keyin har safar **faqat parol** bilan kirasiz.

**Ishlash tartibi:** pardalarni, rasmlarni, videolarni va matnlarni o'zgartirasiz. Pastda «Saqlanmagan o'zgarishlar bor» paneli chiqadi, **💾 Saytga chiqarish** ni bosasiz (yoki Ctrl+S). Sayt taxminan 1 daqiqada o'zi yangilanadi. Admin panel «Saytda yangilandi ✓» deb xabar beradi.

- Parolni unutsangiz: kirish oynasida «Parolni unutdim / qaytadan sozlash».
- Zaxira nusxa: *Sozlamalar va rasmlar* bo'limining pastida «⬇ data.json yuklab olish».
- Ma'lumotlar `data.json` faylida, rasmlar `images/` papkasida saqlanadi. Har bir saqlash GitHub'da bitta commit bo'ladi.

## Buyurtmalar (arizalar)

- Sozlamalarda *Ariza yuboriladigan manzil* (masalan Formspree) bo'lsa, ariza shu yerga yuboriladi.
- Bo'sh bo'lsa, mijozda sizning Telegram'ingiz tayyor xabar bilan ochiladi.
- Telegram ham bo'lmasa, telefon raqamingizga qo'ng'iroq ochiladi.

## AI sinov («Jalyuzini o'z derazangizda ko'ring»)

Mijoz derazasini suratga oladi, mahsulotni tanlaydi, AI jalyuzi o'rnatilgan rasmni yaratadi.
Rasm `api/ai-try.js` (Vercel server funksiyasi) orqali OpenRouter'ga yuboriladi. Kalit saytda ko'rinmaydi.

**Sozlash (bir marta):**
1. https://openrouter.ai/keys → **Create key**. Xavfsizlik uchun kalitga oylik **limit** qo'ying (masalan 10$).
2. Vercel → loyiha → **Settings → Environment Variables** → `OPENROUTER_API_KEY` = kalit → Save.
3. Vercel → **Deployments** → oxirgisini **Redeploy** qiling.

Ixtiyoriy sozlamalar (Environment Variables):
- `OPENROUTER_MODEL` — model (standart `google/gemini-3.1-flash-lite-image`).
- `AI_LIMIT_PER_HOUR` — bitta mijoz soatiga necha marta yarata oladi (standart 6).
