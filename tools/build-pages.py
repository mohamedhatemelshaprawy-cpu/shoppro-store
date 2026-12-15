# Generates the seven static pages from one shared shell so the header, footer
# and language attributes stay identical everywhere. Run: python3 tools/build-pages.py
import os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')

HEAD = '''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta name="theme-color" content="#070b18">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/plex-ar-400-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/plex-ar-700-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/styles.css">
</head>
<body data-page="%(page)s" data-title="%(titleKey)s">
<a class="skip-link" href="#main">تخطي إلى المحتوى</a>

<div class="announce">
  <div class="wrap">
    <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-truck"></use></svg>
    <span data-i18n="announce">شحن مجاني للطلبات فوق 5,000 ج.م — ودفع عند الاستلام في كل المحافظات</span>
  </div>
</div>

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Shop Pro">
      <span class="brand__mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="assets/img/icons.svg#i-bolt"></use></svg></span>
      <span class="brand__text">
        <span class="brand__name">Shop Pro</span>
        <span class="brand__tag" data-i18n="brand.tag">Shop Smart</span>
      </span>
    </a>
    <nav class="nav" aria-label="Main">
      <a href="index.html" data-nav="home" data-i18n="nav.home">الرئيسية</a>
      <a href="shop.html" data-nav="shop" data-i18n="nav.shop">المتجر</a>
      <a href="about.html" data-nav="about" data-i18n="nav.about">من إحنا</a>
      <a href="contact.html" data-nav="contact" data-i18n="nav.contact">اتصل بنا</a>
    </nav>
    <div class="header-actions">
      <button class="lang-switch" type="button" data-lang-switch data-i18n-aria="lang.aria" aria-label="التبديل إلى الإنجليزية">
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-globe"></use></svg>
        <span data-lang-label>English</span>
      </button>
      <a class="cart-btn" href="cart.html">
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-cart"></use></svg>
        <span class="cart-label" data-i18n="nav.cart">السلة</span>
        <span class="cart-count" data-cart-count data-empty="true">0</span>
      </a>
      <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav">
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-menu"></use></svg>
        <span class="sr-only" data-i18n="nav.menu">القائمة</span>
      </button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" data-mobile-nav hidden aria-label="Mobile">
    <a href="index.html" data-nav="home" data-i18n="nav.home">الرئيسية</a>
    <a href="shop.html" data-nav="shop" data-i18n="nav.shop">المتجر</a>
    <a href="about.html" data-nav="about" data-i18n="nav.about">من إحنا</a>
    <a href="contact.html" data-nav="contact" data-i18n="nav.contact">اتصل بنا</a>
    <a href="cart.html" data-i18n="nav.cart">السلة</a>
  </nav>
</header>
'''

FOOTER = '''
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="brand" href="index.html" aria-label="Shop Pro">
          <span class="brand__mark"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="assets/img/icons.svg#i-bolt"></use></svg></span>
          <span class="brand__text">
            <span class="brand__name">Shop Pro</span>
            <span class="brand__tag" data-i18n="brand.tag">Shop Smart</span>
          </span>
        </a>
        <p data-i18n="footer.about">متجر إلكتروني تجريبي مبني بـ Node.js و Express و SQLite.</p>
      </div>
      <div>
        <h3 data-i18n="footer.links">روابط</h3>
        <ul>
          <li><a href="index.html" data-i18n="nav.home">الرئيسية</a></li>
          <li><a href="shop.html" data-i18n="nav.shop">المتجر</a></li>
          <li><a href="about.html" data-i18n="nav.about">من إحنا</a></li>
          <li><a href="contact.html" data-i18n="nav.contact">اتصل بنا</a></li>
        </ul>
      </div>
      <div>
        <h3 data-i18n="footer.help">المساعدة</h3>
        <ul>
          <li><a href="contact.html#faq" data-i18n="footer.faq">الأسئلة الشائعة</a></li>
          <li><a href="contact.html" data-i18n="footer.shipping">الشحن والتوصيل</a></li>
          <li><a href="contact.html" data-i18n="footer.returns">سياسة الإرجاع</a></li>
          <li><a href="admin/" data-i18n="footer.admin">لوحة التحكم</a></li>
        </ul>
      </div>
      <div>
        <h3 data-i18n="footer.contact">تواصل</h3>
        <ul class="footer-contact">
          <li><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-phone"></use></svg><span class="num" dir="ltr">010 1234 5678</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-mail"></use></svg><span dir="ltr">hello@shoppro.example</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-pin"></use></svg><span data-i18n="contact.address">القاهرة، مصر</span></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Shop Pro — <span data-i18n="footer.rights">كل الحقوق محفوظة</span></span>
      <span class="demo-flag">
        <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-info"></use></svg>
        <span data-i18n="footer.demo">متجر تجريبي — مفيش مدفوعات حقيقية</span>
      </span>
    </div>
  </div>
</footer>

<script src="assets/js/i18n.js" defer></script>
<script src="assets/js/store.js" defer></script>
<script src="assets/js/pages.js" defer></script>
</body>
</html>
'''

PAGES = {}

# ---------------------------------------------------------------- home
PAGES['index'] = dict(
    title='Shop Pro — متجر إلكتروني للأجهزة التقنية',
    desc='Shop Pro — متجر إلكتروني للموبايلات واللابتوبات والسماعات والساعات الذكية بأسعار مصرية وضمان محلي.',
    titleKey='meta.title.home',
    body='''
<main id="main">
  <section class="hero">
    <div class="wrap hero__inner">
      <div class="hero__copy">
        <span class="eyebrow" data-i18n="hero.eyebrow">متجر إلكتروني مصري</span>
        <h1><span data-i18n="hero.title">منتجات مميزة لحياة أفضل</span></h1>
        <p class="hero__sub" data-i18n="hero.sub">أحدث الموبايلات واللابتوبات والسماعات والساعات الذكية.</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" href="shop.html">
            <span data-i18n="hero.cta">تسوّق الآن</span>
            <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-arrow"></use></svg>
          </a>
          <a class="btn btn--ghost btn--lg" href="#categories" data-i18n="hero.cta2">تصفّح الأقسام</a>
        </div>
        <div class="hero__proof">
          <div><strong class="num" data-i18n="hero.p1v">100%</strong><span data-i18n="hero.p1">منتجات أصلية</span></div>
          <div><strong class="num" data-i18n="hero.p2v">+12 ألف</strong><span data-i18n="hero.p2">عميل سعيد</span></div>
          <div><strong data-i18n="hero.p3v">9ص – 10م</strong><span data-i18n="hero.p3">دعم كل يوم</span></div>
        </div>
      </div>
      <div class="hero__art">
        <div class="hero__stage">
          <img src="assets/img/hero.svg" alt="سماعات وموبايل وساعة ذكية وسماعات أذن على منصة مضيئة" width="1200" height="780" fetchpriority="high">
        </div>
        <span class="hero__chip hero__chip--a">
          <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-shield"></use></svg>
          <span data-i18n="trust.warranty">ضمان رسمي</span>
        </span>
        <span class="hero__chip hero__chip--b">
          <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-cash"></use></svg>
          <span data-i18n="trust.cod">دفع عند الاستلام</span>
        </span>
      </div>
    </div>
  </section>

  <section class="trust">
    <div class="wrap">
      <div class="trust__grid">
        <div class="trust__item">
          <span class="trust__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-truck"></use></svg></span>
          <div><strong data-i18n="trust.ship">شحن سريع</strong><span data-i18n="trust.shipSub">توصيل 2–4 أيام</span></div>
        </div>
        <div class="trust__item">
          <span class="trust__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-shield"></use></svg></span>
          <div><strong data-i18n="trust.warranty">ضمان رسمي</strong><span data-i18n="trust.warrantySub">سنة ضمان الوكيل</span></div>
        </div>
        <div class="trust__item">
          <span class="trust__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-return"></use></svg></span>
          <div><strong data-i18n="trust.returns">إرجاع 14 يوم</strong><span data-i18n="trust.returnsSub">استرجاع مجاني</span></div>
        </div>
        <div class="trust__item">
          <span class="trust__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-cash"></use></svg></span>
          <div><strong data-i18n="trust.cod">دفع عند الاستلام</strong><span data-i18n="trust.codSub">أو بالبطاقة</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="categories">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow" data-i18n="nav.shop">المتجر</span>
          <h2 data-i18n="cats.title">تسوّق حسب القسم</h2>
          <p data-i18n="cats.sub">خمسة أقسام تغطي احتياجاتك التقنية اليومية.</p>
        </div>
        <a class="link-arrow" href="shop.html">
          <span data-i18n="viewAll">عرض الكل</span>
          <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        </a>
      </div>
      <div class="cat-grid" id="cat-grid"></div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow" data-i18n="featured.eyebrow">مختار ليك</span>
          <h2 data-i18n="featured.title">الأكثر مبيعاً</h2>
          <p data-i18n="featured.sub">المنتجات اللي العملاء بيرجعوا ليها تاني.</p>
        </div>
        <a class="link-arrow" href="shop.html?sort=rating">
          <span data-i18n="viewAll">عرض الكل</span>
          <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        </a>
      </div>
      <div class="product-grid" id="featured-grid"></div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="promo">
        <div>
          <span class="promo__badge">
            <svg class="icon" style="width:14px;height:14px" aria-hidden="true"><use href="assets/img/icons.svg#i-bolt"></use></svg>
            <span data-i18n="promo.badge">عرض الأسبوع</span>
          </span>
          <h2 data-i18n="promo.title">خصم حتى 15% على السماعات</h2>
          <p data-i18n="promo.sub">عزل ضوضاء وصوت نقي وبطارية تكفي اليوم كله.</p>
          <div class="promo__actions">
            <a class="btn btn--light" href="shop.html?cat=audio" data-i18n="promo.cta">شوف السماعات</a>
          </div>
        </div>
        <div class="promo__art">
          <img src="assets/img/sony-wh1000xm5-1.svg" alt="" width="800" height="600" loading="lazy">
        </div>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow" data-i18n="new.eyebrow">أحدث الإصدارات</span>
          <h2 data-i18n="new.title">وصل حديثاً</h2>
          <p data-i18n="new.sub">أحدث الإصدارات اللي نزلت المتجر الشهر ده.</p>
        </div>
        <a class="link-arrow" href="shop.html">
          <span data-i18n="viewAll">عرض الكل</span>
          <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        </a>
      </div>
      <div class="product-grid" id="new-grid"></div>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- shop
PAGES['shop'] = dict(
    title='المتجر — Shop Pro',
    desc='كل منتجات Shop Pro: موبايلات، لابتوبات، ساعات ذكية، سماعات وإكسسوارات بأسعار مصرية.',
    titleKey='meta.title.shop',
    body='''
<main id="main">
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumbs">
        <a href="index.html" data-i18n="pdp.home">الرئيسية</a>
        <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        <span data-i18n="nav.shop">المتجر</span>
      </nav>
      <h1 data-i18n="shop.title">كل المنتجات</h1>
      <p data-i18n="shop.sub">اثنا عشر منتج مختارين من أفضل الماركات.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap shop-layout">
      <aside class="filters" id="filters" data-collapsed="false">
        <div class="filters__head">
          <h2 data-i18n="shop.filters">الفلاتر</h2>
          <button class="filters__clear" type="button" data-clear-filters data-i18n="shop.clear">مسح الفلاتر</button>
        </div>
        <div class="filters__body">
          <div class="filters__group">
            <h3 data-i18n="shop.category">القسم</h3>
            <div class="chip-list" id="filter-cats"></div>
          </div>
          <div class="filters__group">
            <h3 data-i18n="shop.brand">الماركة</h3>
            <div class="chip-list" id="filter-brands"></div>
          </div>
          <div class="filters__group">
            <h3 data-i18n="shop.price">السعر (ج.م)</h3>
            <div class="price-range">
              <input id="filter-min" type="number" inputmode="numeric" min="0" step="500" data-i18n-ph="shop.min" placeholder="من" aria-label="Min price">
              <span>—</span>
              <input id="filter-max" type="number" inputmode="numeric" min="0" step="500" data-i18n-ph="shop.max" placeholder="إلى" aria-label="Max price">
            </div>
          </div>
        </div>
      </aside>

      <div>
        <div class="shop-toolbar">
          <button class="btn btn--ghost btn--sm filters-toggle" type="button" data-filters-toggle aria-expanded="true" aria-controls="filters">
            <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-grid"></use></svg>
            <span data-i18n="shop.showFilters">الفلاتر</span>
          </button>
          <div class="search-field">
            <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-search"></use></svg>
            <input id="shop-search" type="search" data-i18n-ph="shop.search" placeholder="ابحث عن منتج..." aria-label="Search products">
          </div>
          <div class="select-wrap">
            <select id="shop-sort" aria-label="Sort products">
              <option value="featured" data-i18n="sort.featured">المميزة</option>
              <option value="priceAsc" data-i18n="sort.priceAsc">الأقل سعراً</option>
              <option value="priceDesc" data-i18n="sort.priceDesc">الأعلى سعراً</option>
              <option value="rating" data-i18n="sort.rating">الأعلى تقييماً</option>
            </select>
            <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron-down"></use></svg>
          </div>
        </div>
        <p class="result-count" id="result-count"></p>
        <div class="product-grid product-grid--3" id="shop-grid"></div>
      </div>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- product
PAGES['product'] = dict(
    title='المنتج — Shop Pro',
    desc='تفاصيل المنتج والمواصفات والألوان والسعر في متجر Shop Pro.',
    titleKey='meta.title.product',
    body='''
<main id="main">
  <section class="section">
    <div class="wrap">
      <div class="pdp" id="pdp"></div>
      <div class="specs" id="pdp-specs"></div>
    </div>
  </section>
  <section class="section section--flush">
    <div class="wrap">
      <div class="section-head">
        <div>
          <h2 data-i18n="pdp.related">منتجات مشابهة</h2>
        </div>
      </div>
      <div class="product-grid" id="pdp-related"></div>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- cart
PAGES['cart'] = dict(
    title='السلة — Shop Pro',
    desc='سلة المشتريات في Shop Pro.',
    titleKey='meta.title.cart',
    body='''
<main id="main">
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumbs">
        <a href="index.html" data-i18n="pdp.home">الرئيسية</a>
        <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        <span data-i18n="cart.title">سلة المشتريات</span>
      </nav>
      <h1 data-i18n="cart.title">سلة المشتريات</h1>
    </div>
  </section>

  <section class="section">
    <div class="wrap cart-layout">
      <div id="cart-root"></div>
      <aside class="summary" id="cart-summary" hidden>
        <h2 data-i18n="cart.summary">ملخص الطلب</h2>
        <span class="summary__count" id="summary-items"></span>
        <div id="summary-body"></div>
        <div class="coupon">
          <input id="coupon-input" type="text" placeholder="SHOP10" aria-label="Coupon code" dir="ltr">
          <button type="button" id="coupon-apply" data-i18n="cart.apply">تطبيق</button>
        </div>
        <p class="coupon-msg" id="coupon-msg" hidden></p>
        <a class="btn btn--primary btn--block" href="checkout.html" data-i18n="cart.checkout">إتمام الشراء</a>
        <p class="summary__note">
          <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-lock"></use></svg>
          <span data-i18n="cart.secure">دفع آمن — متجر تجريبي</span>
        </p>
        <p class="summary__note" style="margin-top:6px" data-i18n="cart.shippingNote">الشحن مجاني فوق 5,000 ج.م</p>
      </aside>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- checkout
PAGES['checkout'] = dict(
    title='إتمام الطلب — Shop Pro',
    desc='إتمام الطلب في Shop Pro — متجر تجريبي لا يسحب أي مبلغ.',
    titleKey='meta.title.checkout',
    body='''
<main id="main">
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumbs">
        <a href="cart.html" data-i18n="cart.title">سلة المشتريات</a>
        <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        <span data-i18n="co.title">إتمام الطلب</span>
      </nav>
      <h1 data-i18n="co.title">إتمام الطلب</h1>
    </div>
  </section>

  <section class="section">
    <div class="wrap cart-layout">
      <div id="checkout-root">
        <div class="demo-note">
          <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-info"></use></svg>
          <span data-i18n="co.demo">ده متجر تجريبي: الخطوة دي بتسجل الطلب في قاعدة البيانات فقط، ومفيش أي مبلغ حقيقي بيتسحب.</span>
        </div>
        <form id="checkout-form" novalidate>
          <div class="form-card">
            <h2><span class="step">1</span><span data-i18n="co.contact">بيانات التوصيل</span></h2>
            <div class="field-grid">
              <div class="field" data-field="name">
                <label for="co-name"><span data-i18n="co.name">الاسم بالكامل</span> <span class="req">*</span></label>
                <input id="co-name" name="name" type="text" autocomplete="name" required>
                <span class="field__error" data-i18n="co.errName">اكتب الاسم بالكامل</span>
              </div>
              <div class="field" data-field="phone">
                <label for="co-phone"><span data-i18n="co.phone">رقم الموبايل</span> <span class="req">*</span></label>
                <input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01012345678" required>
                <span class="field__error" data-i18n="co.errPhone">رقم مصري صحيح</span>
              </div>
              <div class="field" data-field="email">
                <label for="co-email" data-i18n="co.email">البريد الإلكتروني (اختياري)</label>
                <input id="co-email" name="email" type="email" autocomplete="email" dir="ltr">
                <span class="field__error" data-i18n="co.errEmail">بريد إلكتروني غير صحيح</span>
              </div>
              <div class="field" data-field="city">
                <label for="co-city"><span data-i18n="co.city">المحافظة</span> <span class="req">*</span></label>
                <select id="co-city" name="city" required></select>
                <span class="field__error" data-i18n="co.errCity">اختر المحافظة</span>
              </div>
              <div class="field field--full" data-field="address">
                <label for="co-address"><span data-i18n="co.address">العنوان بالتفصيل</span> <span class="req">*</span></label>
                <input id="co-address" name="address" type="text" autocomplete="street-address" required>
                <span class="field__error" data-i18n="co.errAddress">اكتب العنوان بالتفصيل</span>
              </div>
              <div class="field field--full">
                <label for="co-notes" data-i18n="co.notes">ملاحظات على الطلب (اختياري)</label>
                <textarea id="co-notes" name="notes" rows="3"></textarea>
              </div>
            </div>
          </div>

          <div class="form-card">
            <h2><span class="step">2</span><span data-i18n="co.payment">طريقة الدفع</span></h2>
            <div class="radio-cards">
              <label class="radio-card">
                <input type="radio" name="payment" value="cod" checked>
                <span class="radio-card__text">
                  <strong data-i18n="co.cod">الدفع عند الاستلام</strong>
                  <span data-i18n="co.codSub">تدفع للمندوب لما الطلب يوصل</span>
                </span>
              </label>
              <label class="radio-card">
                <input type="radio" name="payment" value="card">
                <span class="radio-card__text">
                  <strong data-i18n="co.card">بطاقة بنكية (تجريبي)</strong>
                  <span data-i18n="co.cardSub">لن يتم سحب أي مبلغ — متجر تجريبي</span>
                </span>
              </label>
            </div>
          </div>
        </form>
      </div>

      <aside class="summary" id="checkout-aside">
        <h2 data-i18n="co.summary">ملخص الطلب</h2>
        <div class="order-lines" id="co-lines"></div>
        <div id="co-totals"></div>
        <button class="btn btn--primary btn--block" type="submit" form="checkout-form" id="co-submit" data-i18n="co.place">تأكيد الطلب</button>
        <a class="btn btn--ghost btn--block" href="cart.html" style="margin-top:10px" data-i18n="co.back">رجوع للسلة</a>
        <p class="summary__note">
          <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-lock"></use></svg>
          <span data-i18n="cart.secure">دفع آمن — متجر تجريبي</span>
        </p>
      </aside>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- about
PAGES['about'] = dict(
    title='من إحنا — Shop Pro',
    desc='قصة متجر Shop Pro وطريقة عمله.',
    titleKey='meta.title.about',
    body='''
<main id="main">
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumbs">
        <a href="index.html" data-i18n="pdp.home">الرئيسية</a>
        <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        <span data-i18n="about.title">من إحنا</span>
      </nav>
      <h1 data-i18n="about.title">من إحنا</h1>
      <p data-i18n="about.lead">Shop Pro متجر إلكتروني مصري بيبيع أجهزة تقنية أصلية.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap split">
      <div>
        <span class="eyebrow">Shop Pro</span>
        <h2 data-i18n="about.v.title" style="font-size:clamp(1.4rem,2.4vw,1.9rem);margin-bottom:16px">بنشتغل إزاي</h2>
        <p style="margin-bottom:14px" data-i18n="about.p1">بدأنا سنة 2023 من مستودع صغير في القاهرة.</p>
        <p data-i18n="about.p2">الموقع ده نسخة كاملة من المتجر.</p>
      </div>
      <div class="media-card">
        <img src="assets/img/hero.svg" alt="" width="1200" height="780" loading="lazy">
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="stat-grid">
        <div class="stat"><strong class="num" data-i18n="about.s1v">12,400+</strong><span data-i18n="about.s1">طلب اتشحن</span></div>
        <div class="stat"><strong class="num" data-i18n="about.s2v">27</strong><span data-i18n="about.s2">محافظة بنوصلها</span></div>
        <div class="stat"><strong class="num" data-i18n="about.s3v">4.7 / 5</strong><span data-i18n="about.s3">تقييم العملاء</span></div>
      </div>
    </div>
  </section>

  <section class="section section--flush">
    <div class="wrap">
      <div class="section-head">
        <div>
          <h2 data-i18n="about.v.title">بنشتغل إزاي</h2>
        </div>
      </div>
      <div class="value-grid">
        <div class="value-card">
          <span class="value-card__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-shield"></use></svg></span>
          <h3 data-i18n="about.v1">منتج أصلي</h3>
          <p data-i18n="about.v1d">كل جهاز بييجي من الموزع الرسمي.</p>
        </div>
        <div class="value-card">
          <span class="value-card__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-cash"></use></svg></span>
          <h3 data-i18n="about.v2">سعر واضح</h3>
          <p data-i18n="about.v2d">السعر اللي بتشوفه هو اللي بتدفعه.</p>
        </div>
        <div class="value-card">
          <span class="value-card__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-phone"></use></svg></span>
          <h3 data-i18n="about.v3">دعم حقيقي</h3>
          <p data-i18n="about.v3d">فريق على الواتساب والتليفون.</p>
        </div>
      </div>
    </div>
  </section>
</main>
''')

# ---------------------------------------------------------------- contact
PAGES['contact'] = dict(
    title='اتصل بنا — Shop Pro',
    desc='تواصل مع Shop Pro: تليفون، بريد إلكتروني، وأسئلة متكررة.',
    titleKey='meta.title.contact',
    body='''
<main id="main">
  <section class="page-head">
    <div class="wrap">
      <nav class="breadcrumbs">
        <a href="index.html" data-i18n="pdp.home">الرئيسية</a>
        <svg class="icon icon--flip" aria-hidden="true"><use href="assets/img/icons.svg#i-chevron"></use></svg>
        <span data-i18n="contact.title">اتصل بنا</span>
      </nav>
      <h1 data-i18n="contact.title">اتصل بنا</h1>
      <p data-i18n="contact.sub">عندك سؤال عن منتج أو طلب؟ ابعتلنا.</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap split split--top">
      <div class="form-card">
        <form id="contact-form" novalidate>
          <div class="field-grid">
            <div class="field" data-field="c-name">
              <label for="ct-name"><span data-i18n="contact.name">الاسم</span> <span class="req">*</span></label>
              <input id="ct-name" name="name" type="text" autocomplete="name" required>
              <span class="field__error" data-i18n="co.errName">اكتب الاسم</span>
            </div>
            <div class="field" data-field="c-email">
              <label for="ct-email"><span data-i18n="contact.email">البريد الإلكتروني</span> <span class="req">*</span></label>
              <input id="ct-email" name="email" type="email" autocomplete="email" dir="ltr" required>
              <span class="field__error" data-i18n="co.errEmail">بريد إلكتروني غير صحيح</span>
            </div>
            <div class="field field--full">
              <label for="ct-subject" data-i18n="contact.subject">الموضوع</label>
              <input id="ct-subject" name="subject" type="text">
            </div>
            <div class="field field--full" data-field="c-message">
              <label for="ct-message"><span data-i18n="contact.message">رسالتك</span> <span class="req">*</span></label>
              <textarea id="ct-message" name="message" rows="5" required></textarea>
              <span class="field__error">10</span>
            </div>
          </div>
          <button class="btn btn--primary" type="submit" style="margin-top:18px">
            <svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-send"></use></svg>
            <span data-i18n="contact.send">إرسال الرسالة</span>
          </button>
          <span class="form-status" id="contact-status" hidden></span>
        </form>
      </div>

      <div>
        <div class="contact-list">
          <div class="contact-row">
            <span class="contact-row__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-pin"></use></svg></span>
            <div><strong data-i18n="contact.info">بيانات المتجر</strong><span data-i18n="contact.address">القاهرة، مصر</span></div>
          </div>
          <div class="contact-row">
            <span class="contact-row__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-phone"></use></svg></span>
            <div><strong data-i18n="contact.phone">010 1234 5678</strong><span class="num" dir="ltr">010 1234 5678</span></div>
          </div>
          <div class="contact-row">
            <span class="contact-row__icon"><svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-mail"></use></svg></span>
            <div><strong data-i18n="contact.mail">hello@shoppro.example</strong><span data-i18n="contact.hours">من 9 صباحاً لـ 10 مساءً</span></div>
          </div>
        </div>

        <div class="faq" id="faq" style="margin-top:22px">
          <h2 style="font-size:16px;margin-bottom:12px" data-i18n="contact.faq">أسئلة متكررة</h2>
          <details open>
            <summary data-i18n="contact.q1">التوصيل بياخد قد إيه؟</summary>
            <p data-i18n="contact.a1">من 2 لـ 4 أيام عمل.</p>
          </details>
          <details>
            <summary data-i18n="contact.q2">أقدر أدفع عند الاستلام؟</summary>
            <p data-i18n="contact.a2">أيوه، متاح في كل المحافظات.</p>
          </details>
          <details>
            <summary data-i18n="contact.q3">الضمان بيغطي إيه؟</summary>
            <p data-i18n="contact.a3">سنة كاملة على عيوب الصناعة.</p>
          </details>
        </div>
      </div>
    </div>
  </section>
</main>
''')

TITLES = {
    'meta.title.home': 'Shop Pro — متجر إلكتروني للأجهزة التقنية',
    'meta.title.shop': 'كل المنتجات — Shop Pro',
    'meta.title.product': 'المنتج — Shop Pro',
    'meta.title.cart': 'سلة المشتريات — Shop Pro',
    'meta.title.checkout': 'إتمام الطلب — Shop Pro',
    'meta.title.about': 'من إحنا — Shop Pro',
    'meta.title.contact': 'اتصل بنا — Shop Pro',
}

PAGE_IDS = {'index': 'home'}

for name, cfg in PAGES.items():
    html = HEAD % dict(title=cfg['title'], desc=cfg['desc'], page=PAGE_IDS.get(name, name), titleKey=cfg['titleKey'])
    html += cfg['body'] + FOOTER
    path = os.path.join(OUT, name + '.html')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(html)
    print('wrote', path, len(html), 'bytes')

favicon = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<rect width="32" height="32" rx="9" fill="#ffffff"/>
<path d="M18.6 4 9 17.4h6.1L13.4 28 24 14.2h-6.4z" fill="#2f6bff"/>
</svg>
'''
with open(os.path.join(OUT, 'assets', 'img', 'favicon.svg'), 'w', encoding='utf-8') as fh:
    fh.write(favicon)
print('wrote favicon')
