---
title: Shop Pro
emoji: 🛍️
colorFrom: indigo
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# Shop Pro — متجر إلكتروني كامل (عربي / إنجليزي)

متجر إلكتروني للأجهزة التقنية مبني بـ **Node.js + Express + SQLite** في الخلفية، وواجهة **HTML / CSS / JavaScript** بسيطة من غير أي build step. الواجهة عربية وإنجليزي مع زرار تبديل بيقلب الاتجاه من RTL لـ LTR، وكل نص في الموقع موجود في ملف ترجمة واحد.

- الواجهة: صفحة رئيسية، المتجر مع فلاتر، صفحة منتج (جاليري + ألوان + نسخ + كمية)، السلة، شيك أوت تجريبي، من إحنا، اتصل بنا.
- الخلفية: REST API للمنتجات والسلة والطلبات، قاعدة بيانات SQLite، ولوحة تحكم لإدارة الطلبات والمخزون.
- 12 منتج تجريبي بأسعار بالجنيه المصري، وكل صور المنتجات SVG مولّدة داخل المشروع (مفيش صور محمية بحقوق).

---

## 1) التشغيل المحلي

المطلوب: **Node.js 18 أو أحدث**.

```bash
npm install
npm start
```

بعدها افتح: <http://localhost:3000>

- الواجهة: `http://localhost:3000/`
- لوحة التحكم: `http://localhost:3000/admin`

قاعدة البيانات بتتعمل أول تشغيل في `data/shoppro.db` وبتتزرع تلقائياً من `public/data/products.json`.

### لوحة التحكم

- اسم المستخدم: `admin`
- كلمة المرور: `shoppro2026`

تغييرهم من غير تعديل الكود:

```bash
ADMIN_USER=myuser ADMIN_PASS=my-strong-pass npm start
```

اللي بتعمله اللوحة: إحصائيات (عدد الطلبات، الإيرادات، الطلبات الجديدة، عدد القطع في المخزن)، جدول الطلبات مع تغيير الحالة (new / processing / shipped / delivered / cancelled)، وجدول المنتجات مع تعديل السعر والمخزون.

---

## 2) تغيير المنتجات

المنتجات بتتزرع من **`public/data/products.json`** أول مرة بس. بعد كده قاعدة البيانات هي المصدر.

- **تعديل سعر أو مخزون:** من لوحة التحكم `/admin` (أسهل طريقة).
- **إضافة منتج جديد:** ضيفه في `public/data/products.json` بنفس الشكل، وبعدين امسح `data/shoppro.db` وشغّل `npm start` تاني عشان يتزرع من الأول (ده بيمسح الطلبات القديمة).
- **صورة المنتج:** حط ملف SVG أو JPG في `public/assets/img/` واكتب مساره في `images` جوه المنتج، مثال: `"images": ["assets/img/my-product-1.svg"]`.

كل منتج فيه: `name`, `tagline`, `description` (عربي `ar` وإنجليزي `en`)، `price` و`compareAt` (السعر القديم، اختياري)، `stock`, `badge`, `colors`, `variants` (بتزود على السعر بـ `delta`)، `specs`, `images`.

---

## 3) تغيير الاسم والألوان والنصوص

**الاسم:** الاسم مكتوب `Shop Pro` في `public/*.html` (الهيدر والفوتر) وفي `admin/index.html`. غيّره في مكان واحد في `tools/build-pages.py` (الثابت `Shop Pro`) وشغّل:

```bash
python3 tools/build-pages.py
```

ده بيعيد بناء الصفحات السبع كلها بنفس الهيدر والفوتر. والشعار الصغير في `public/assets/img/favicon.svg`.

**الألوان:** كلها متغيرات في أول `public/assets/css/styles.css`:

```css
:root {
  --bg: #070b18;        /* خلفية الموقع */
  --surface: #0e1424;   /* الكروت */
  --accent: #2f6bff;    /* الأزرق الأساسي */
  --ink: #f4f7ff;       /* لون العناوين */
}
```

**النصوص:** كل كلمة في الموقع في `public/assets/js/i18n.js` — عربي تحت `ar` وإنجليزي تحت `en`، بنفس المفاتيح. عدّل النص هناك وهيظهر في كل الصفحات.

**المنتجات:** النصوص العربية والإنجليزية لكل منتج جوه `products.json` نفسه.

---

## 4) الاستضافة: إيه اللي بيشتغل بره الجهاز

المشروع فيه جزئين:

| الجزء | الملفات | بيشتغل فين |
|---|---|---|
| الواجهة (كتالوج، صفحة منتج، سلة، شيك أوت تجريبي) | `public/` | أي استضافة ثابتة: Cloudflare Pages، Netlify، GitHub Pages، أي هوستنج عادي |
| API + حفظ الطلبات + لوحة التحكم | `server/` + `data/` | محلياً، أو أي استضافة بتشغّل Node.js (Render، Railway، VPS) |

الواجهة مصممة تشتغل لوحدها: لو مفيش سيرفر، `public/assets/js/store.js` بيقرأ المنتجات من `public/data/products.json` والسلة بتتخزن في `localStorage`، والشيك أوت بيعرض رسالة إن الطلب مش متسجل لأن مفيش سيرفر.

رفع الواجهة لوحدها (مثال Cloudflare Pages): ارفع محتوى مجلد `public/` كـ static site، وخلاص. لو رفعت المشروع كله على استضافة Node: `npm install && npm start` وخلاص.

---

## 5) ملاحظات مهمة

- **الشيك أوت تجريبي:** مفيش أي بوابة دفع، ولا أي مبلغ بيتسحب. لما تشتغل نسخة Node، الطلب بيتسجل في SQLite والمخزون بيقل، لكن الدفع نفسه مش حقيقي.
- **الأمان:** المشروع ديمو للعرض. كلمة سر اللوحة واحدة لكل الأدمن، والجلسة بتتم عن طريق cookie موقّع، لكن مفيش rate limiting ولا CSRF token ولا HTTPS — لازم تتضاف قبل أي استخدام حقيقي.
- **الصور:** كلها SVG مولّدة بـ `tools/gen-art.py` (تقدر تعدّل الألوان والأشكال وتعيد التوليد). الخط IBM Plex Sans Arabic برخصة SIL Open Font License ومضمّن في `public/assets/fonts/`، فمفيش أي طلب لخدمة خارجية.
- **اللغات:** الاختيار بيتحفظ في `localStorage` وبيتبعك بين الصفحات، وبيغيّر `dir` و`lang` على `<html>`.

---

## 6) هيكل المشروع

```
server/server.js      السيرفر: API + static + admin
server/db.js          قاعدة البيانات والزرع الأولي
admin/                لوحة التحكم (HTML/CSS/JS)
public/               الواجهة (اللي بتترفع على استضافة ثابتة)
public/data/products.json   بيانات المنتجات
public/assets/css/styles.css
public/assets/js/i18n.js     كل نصوص الموقع
public/assets/js/store.js    السلة والـ API والكروت
public/assets/js/pages.js    منطق كل صفحة
tools/build-pages.py  بناء صفحات HTML من هيدر/فوتر واحد
tools/gen-art.py      توليد صور المنتجات SVG
data/shoppro.db       قاعدة البيانات (بتتعمل تلقائياً)
```

---

## English quick start

```bash
npm install && npm start     # http://localhost:3000
```

Admin dashboard: `/admin` — user `admin`, password `shoppro2026` (override with `ADMIN_USER` / `ADMIN_PASS`). The storefront is bilingual (AR/EN with an RTL/LTR switch), products are seeded from `public/data/products.json`, all copy lives in `public/assets/js/i18n.js`, and colours are CSS variables at the top of `public/assets/css/styles.css`. Checkout is a demo: orders are recorded in SQLite and reduce stock, but no payment is ever taken.

## Product photos

The twelve products use real photographs from Pexels, cropped to 4:3 (1000x750) and saved as JPEG (quality 80, progressive) so the grid, gallery and product pages stay light. 36 files, 1913 KB in total. The hero illustration (`assets/img/hero.svg`) is unchanged.

All photos are used under the [Pexels License](https://www.pexels.com/license/): free to use, no attribution required, modification allowed; the licence does not cover selling unaltered copies of the photos themselves. The product names, prices and specs in `public/data/products.json` are illustrative demo content, and the photos are stand-ins for those products.

| Product | File | Source (Pexels photo) | Licence |
| --- | --- | --- | --- |
| iPhone 16 Pro 128GB | `public/assets/img/iphone-16-pro-1.jpg` | https://www.pexels.com/photo/10885666/ | Pexels License |
| iPhone 16 Pro 128GB | `public/assets/img/iphone-16-pro-2.jpg` | https://www.pexels.com/photo/6751554/ | Pexels License |
| iPhone 16 Pro 128GB | `public/assets/img/iphone-16-pro-3.jpg` | https://www.pexels.com/photo/36503100/ | Pexels License |
| Samsung Galaxy S25 256GB | `public/assets/img/galaxy-s25-1.jpg` | https://www.pexels.com/photo/63690/ | Pexels License |
| Samsung Galaxy S25 256GB | `public/assets/img/galaxy-s25-2.jpg` | https://www.pexels.com/photo/14121456/ | Pexels License |
| Samsung Galaxy S25 256GB | `public/assets/img/galaxy-s25-3.jpg` | https://www.pexels.com/photo/36136699/ | Pexels License |
| Xiaomi Redmi Note 14 Pro 5G | `public/assets/img/redmi-note-14-pro-1.jpg` | https://www.pexels.com/photo/37467616/ | Pexels License |
| Xiaomi Redmi Note 14 Pro 5G | `public/assets/img/redmi-note-14-pro-2.jpg` | https://www.pexels.com/photo/6373185/ | Pexels License |
| Xiaomi Redmi Note 14 Pro 5G | `public/assets/img/redmi-note-14-pro-3.jpg` | https://www.pexels.com/photo/13570142/ | Pexels License |
| MacBook Air 13" M3 — 8/256 | `public/assets/img/macbook-air-m3-1.jpg` | https://www.pexels.com/photo/34803994/ | Pexels License |
| MacBook Air 13" M3 — 8/256 | `public/assets/img/macbook-air-m3-2.jpg` | https://www.pexels.com/photo/14483025/ | Pexels License |
| MacBook Air 13" M3 — 8/256 | `public/assets/img/macbook-air-m3-3.jpg` | https://www.pexels.com/photo/10352379/ | Pexels License |
| Lenovo IdeaPad Slim 3 — i5 / 16 / 512 | `public/assets/img/ideapad-slim-3-1.jpg` | https://www.pexels.com/photo/12883029/ | Pexels License |
| Lenovo IdeaPad Slim 3 — i5 / 16 / 512 | `public/assets/img/ideapad-slim-3-2.jpg` | https://www.pexels.com/photo/13073603/ | Pexels License |
| Lenovo IdeaPad Slim 3 — i5 / 16 / 512 | `public/assets/img/ideapad-slim-3-3.jpg` | https://www.pexels.com/photo/986772/ | Pexels License |
| Apple Watch Series 10 — 46mm | `public/assets/img/watch-series-10-1.jpg` | https://www.pexels.com/photo/437037/ | Pexels License |
| Apple Watch Series 10 — 46mm | `public/assets/img/watch-series-10-2.jpg` | https://www.pexels.com/photo/9528216/ | Pexels License |
| Apple Watch Series 10 — 46mm | `public/assets/img/watch-series-10-3.jpg` | https://www.pexels.com/photo/11483998/ | Pexels License |
| Samsung Galaxy Watch 7 — 44mm | `public/assets/img/galaxy-watch7-1.jpg` | https://www.pexels.com/photo/18662969/ | Pexels License |
| Samsung Galaxy Watch 7 — 44mm | `public/assets/img/galaxy-watch7-2.jpg` | https://www.pexels.com/photo/35500156/ | Pexels License |
| Samsung Galaxy Watch 7 — 44mm | `public/assets/img/galaxy-watch7-3.jpg` | https://www.pexels.com/photo/6857199/ | Pexels License |
| AirPods Pro 2 — USB-C | `public/assets/img/airpods-pro-2-1.jpg` | https://www.pexels.com/photo/14694339/ | Pexels License |
| AirPods Pro 2 — USB-C | `public/assets/img/airpods-pro-2-2.jpg` | https://www.pexels.com/photo/17810098/ | Pexels License |
| AirPods Pro 2 — USB-C | `public/assets/img/airpods-pro-2-3.jpg` | https://www.pexels.com/photo/26550470/ | Pexels License |
| Sony WH-1000XM5 | `public/assets/img/sony-wh1000xm5-1.jpg` | https://www.pexels.com/photo/29377913/ | Pexels License |
| Sony WH-1000XM5 | `public/assets/img/sony-wh1000xm5-2.jpg` | https://www.pexels.com/photo/10695713/ | Pexels License |
| Sony WH-1000XM5 | `public/assets/img/sony-wh1000xm5-3.jpg` | https://www.pexels.com/photo/10292808/ | Pexels License |
| JBL Tune 770NC | `public/assets/img/jbl-tune-770nc-1.jpg` | https://www.pexels.com/photo/1649771/ | Pexels License |
| JBL Tune 770NC | `public/assets/img/jbl-tune-770nc-2.jpg` | https://www.pexels.com/photo/3945667/ | Pexels License |
| JBL Tune 770NC | `public/assets/img/jbl-tune-770nc-3.jpg` | https://www.pexels.com/photo/5269760/ | Pexels License |
| Anker 737 Power Bank 24000mAh — 140W | `public/assets/img/anker-737-1.jpg` | https://www.pexels.com/photo/38648941/ | Pexels License |
| Anker 737 Power Bank 24000mAh — 140W | `public/assets/img/anker-737-2.jpg` | https://www.pexels.com/photo/37475677/ | Pexels License |
| Anker 737 Power Bank 24000mAh — 140W | `public/assets/img/anker-737-3.jpg` | https://www.pexels.com/photo/10104284/ | Pexels License |
| Logitech MX Master 3S | `public/assets/img/mx-master-3s-1.jpg` | https://www.pexels.com/photo/19120448/ | Pexels License |
| Logitech MX Master 3S | `public/assets/img/mx-master-3s-2.jpg` | https://www.pexels.com/photo/13870516/ | Pexels License |
| Logitech MX Master 3S | `public/assets/img/mx-master-3s-3.jpg` | https://www.pexels.com/photo/7430755/ | Pexels License |
