/* Shop Pro — static admin dashboard.
   Runs entirely in the browser: orders and product edits live in localStorage
   for this visitor only. Nothing here talks to a server. The real build keeps
   the same screens and writes to SQLite through server/server.js. */
(function () {
  'use strict';

  var STATE_KEY = 'shoppro.admin.v1';
  var LANG_KEY = 'shoppro.lang';
  var DEMO_USER = 'admin';
  var DEMO_PASS = 'shoppro2026';
  var STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

  var COPY = {
    ar: {
      'meta.title': 'Shop Pro — لوحة التحكم',
      'demo.note': 'نسخة تجريبية: كل البيانات هنا محفوظة في المتصفح (localStorage) ومش بتوصل لأي سيرفر. النسخة الحقيقية بتسجّل الطلبات في SQLite لما سيرفر Node يشتغل.',
      'demo.line': 'الطلبات والمنتجات تحت من نسخة تجريبية محفوظة في المتصفح ده. تغييراتك بتتحفظ ليك بس، وأي زائر تاني بيشوف البيانات الأصلية.',
      'login.title': 'Shop Pro — لوحة التحكم',
      'login.sub': 'سجّل الدخول لإدارة الطلبات والمخزون.',
      'login.user': 'اسم المستخدم',
      'login.pass': 'كلمة السر',
      'login.submit': 'دخول',
      'login.hint': 'بيانات الدخول للتجربة: admin / shoppro2026 — ده باسورد تجريبي، أي حد يقدر يقراه في كود الصفحة، فمتستخدمهوش في أي حاجة حقيقية.',
      'wa.send': 'أرسل على واتساب',
      'wa.sent': 'تم الإرسال',
      'wa.notSent': 'لم يُرسل',
      'login.bad': 'اسم المستخدم أو كلمة السر غلط.',
      'dash.title': 'Shop Pro — لوحة التحكم',
      'dash.store': 'المتجر',
      'dash.logout': 'خروج',
      'dash.signedIn': 'داخل باسم',
      'stat.orders': 'الطلبات',
      'stat.revenue': 'الإيراد (ج.م)',
      'stat.new': 'طلبات جديدة',
      'stat.units': 'وحدات في المخزون',
      'orders.title': 'الطلبات',
      'orders.total': 'طلب',
      'orders.empty': 'مفيش طلبات لسه. اعمل طلب من المتجر وهو هيظهر هنا.',
      'products.title': 'المنتجات والمخزون',
      'products.hint': 'عدّل السعر أو المخزون ثم اضغط حفظ',
      'col.order': 'الطلب',
      'col.customer': 'العميل',
      'col.items': 'المنتجات',
      'col.total': 'الإجمالي',
      'col.payment': 'الدفع',
      'col.placed': 'التاريخ',
      'col.status': 'الحالة',
      'col.product': 'المنتج',
      'col.category': 'القسم',
      'col.price': 'السعر (ج.م)',
      'col.stock': 'المخزون',
      'pay.cod': 'دفع عند الاستلام',
      'pay.card': 'بطاقة (تجريبي)',
      'status.new': 'جديد',
      'status.confirmed': 'مؤكد',
      'status.shipped': 'تم الشحن',
      'status.delivered': 'تم التوصيل',
      'status.cancelled': 'ملغي',
      'btn.save': 'حفظ',
      'toast.order': 'تم تحديث حالة الطلب',
      'toast.saved': 'تم حفظ المنتج',
      'toast.reset': 'تمت استعادة البيانات التجريبية',
      'money.prefix': 'ج.م ',
      'reset': 'استعادة البيانات التجريبية'
    },
    en: {
      'meta.title': 'Shop Pro — Admin',
      'demo.note': 'Demo build: all data lives in this browser (localStorage) and never reaches a server. The real build records orders in SQLite when the Node server runs.',
      'demo.line': 'The orders and products below come from a demo copy stored in this browser. Your edits are saved for you only; every other visitor sees the original data.',
      'login.title': 'Shop Pro — Admin',
      'login.sub': 'Sign in to manage orders and stock.',
      'login.user': 'Username',
      'login.pass': 'Password',
      'login.submit': 'Sign in',
      'login.hint': 'Demo credentials: admin / shoppro2026 — a demo password anyone can read in this page source, so do not reuse it anywhere real.',
      'wa.send': 'Send on WhatsApp',
      'wa.sent': 'Sent',
      'wa.notSent': 'Not sent yet',
      'login.bad': 'Wrong username or password.',
      'dash.title': 'Shop Pro — Admin',
      'dash.store': 'View store',
      'dash.logout': 'Sign out',
      'dash.signedIn': 'Signed in as',
      'stat.orders': 'Orders',
      'stat.revenue': 'Revenue (EGP)',
      'stat.new': 'New orders',
      'stat.units': 'Units in stock',
      'orders.title': 'Orders',
      'orders.total': 'total',
      'orders.empty': 'No orders yet. Place one from the storefront and it appears here.',
      'products.title': 'Products & stock',
      'products.hint': 'Edit price or stock, then Save',
      'col.order': 'Order',
      'col.customer': 'Customer',
      'col.items': 'Items',
      'col.total': 'Total',
      'col.payment': 'Payment',
      'col.placed': 'Placed',
      'col.status': 'Status',
      'col.product': 'Product',
      'col.category': 'Category',
      'col.price': 'Price (EGP)',
      'col.stock': 'Stock',
      'pay.cod': 'Cash on delivery',
      'pay.card': 'Card (demo)',
      'status.new': 'new',
      'status.confirmed': 'confirmed',
      'status.shipped': 'shipped',
      'status.delivered': 'delivered',
      'status.cancelled': 'cancelled',
      'btn.save': 'Save',
      'toast.order': 'Order status updated',
      'toast.saved': 'Product saved',
      'toast.reset': 'Demo data restored',
      'money.prefix': 'EGP ',
      'reset': 'Reset demo data'
    }
  };

  var lang = 'ar';
  var state = { session: null, orders: null, products: null };
  var catalog = null;

  function t(key) {
    return (COPY[lang] && COPY[lang][key]) || (COPY.en[key] || key);
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return t('money.prefix') + Number(n || 0).toLocaleString('en-US'); }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function saveState() { writeJSON(STATE_KEY, state); }

  /* ------------------------------------------------------------------ toast */
  var toastTimer;
  function toast(message) {
    var el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ------------------------------------------------------------------- i18n */
  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('meta.title');
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      el.textContent = t(el.getAttribute('data-t'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-switch]'), function (btn) {
      btn.textContent = lang === 'ar' ? 'English' : 'العربية';
    });
    if (state.session) renderDashboard();
  }

  /* ---------------------------------------------------------------- catalogue */
  function loadCatalog() {
    return fetch('../data/products.json')
      .then(function (res) { return res.json(); })
      .then(function (data) { catalog = data; return data; })
      .catch(function () { catalog = { categories: [], products: [] }; return catalog; });
  }

  function categoryName(id) {
    var found = (catalog.categories || []).filter(function (c) { return c.id === id; })[0];
    return found ? found.name[lang] || found.name.en : id;
  }

  function productName(id) {
    var p = (catalog.products || []).filter(function (x) { return x.id === id; })[0];
    return p ? (p.name[lang] || p.name.en) : id;
  }

  /* --------------------------------------------------------------- demo seed */
  function seedOrders() {
    var base = [
      { ref: 'SP-K7M2QP41', name: 'Ahmed Samir', phone: '0100 555 1122', city: 'Cairo', payment: 'cod', status: 'new', days: 0, items: [['iphone-16-pro', 1], ['anker-737', 1]] },
      { ref: 'SP-K7M3RD22', name: 'Mona Adel', phone: '0111 220 4477', city: 'Giza', payment: 'card', status: 'confirmed', days: 1, items: [['sony-wh1000xm5', 1]] },
      { ref: 'SP-K7M4TB83', name: 'Karim Fouad', phone: '0122 909 3345', city: 'Alexandria', payment: 'cod', status: 'shipped', days: 3, items: [['macbook-air-m3', 1], ['mx-master-3s', 1]] },
      { ref: 'SP-K7M5VC54', name: 'Sara Ibrahim', phone: '0106 771 8890', city: 'Mansoura', payment: 'cod', status: 'delivered', days: 6, items: [['watch-series-10', 1], ['airpods-pro-2', 1]] },
      { ref: 'SP-K7M6XD95', name: 'Youssef Tarek', phone: '0155 330 2211', city: 'Cairo', payment: 'cod', status: 'cancelled', days: 9, items: [['galaxy-s25', 1]] }
    ];
    return base.map(function (o, index) {
      var lines = o.items.map(function (pair) {
        var product = (catalog.products || []).filter(function (p) { return p.id === pair[0]; })[0] || {};
        return {
          product_id: pair[0],
          name_ar: product.name ? product.name.ar : pair[0],
          name_en: product.name ? product.name.en : pair[0],
          qty: pair[1],
          unit_price: product.price || 0
        };
      });
      var subtotal = lines.reduce(function (sum, l) { return sum + l.unit_price * l.qty; }, 0);
      var shipping = subtotal >= 5000 ? 0 : 50;
      var when = new Date(Date.now() - o.days * 86400000 - index * 3600000);
      return {
        id: index + 1,
        reference: o.ref,
        name: o.name,
        phone: o.phone,
        city: o.city,
        payment: o.payment,
        status: o.status,
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping,
        created_at: when.toISOString(),
        items: lines
      };
    });
  }

  function seedProducts() {
    var map = {};
    (catalog.products || []).forEach(function (p) {
      map[p.id] = { price: p.price, stock: p.stock };
    });
    return map;
  }

  function ensureData() {
    state = readJSON(STATE_KEY, { session: null, orders: null, products: null });
    var changed = false;
    if (!state.orders || !state.orders.length) { state.orders = seedOrders(); changed = true; }
    if (!state.products || !Object.keys(state.products).length) { state.products = seedProducts(); changed = true; }
    if (changed) saveState();
  }

  function effectiveProducts() {
    return (catalog.products || []).map(function (p) {
      var override = state.products[p.id] || {};
      return {
        id: p.id,
        category: p.category,
        brand: p.brand,
        name: p.name,
        price: override.price != null ? override.price : p.price,
        stock: override.stock != null ? override.stock : p.stock
      };
    });
  }

  /* ---------------------------------------------------------------- rendering */
  function renderStats() {
    var orders = state.orders || [];
    var revenue = orders.reduce(function (sum, o) {
      return o.status === 'cancelled' ? sum : sum + o.total;
    }, 0);
    var fresh = orders.filter(function (o) { return o.status === 'new'; }).length;
    var units = effectiveProducts().reduce(function (sum, p) { return sum + Number(p.stock || 0); }, 0);
    $('#stats').innerHTML =
      '<div class="stat accent"><span>' + esc(t('stat.orders')) + '</span><strong class="num">' + orders.length + '</strong></div>' +
      '<div class="stat"><span>' + esc(t('stat.revenue')) + '</span><strong class="num">' + Number(revenue).toLocaleString('en-US') + '</strong></div>' +
      '<div class="stat"><span>' + esc(t('stat.new')) + '</span><strong class="num">' + fresh + '</strong></div>' +
      '<div class="stat"><span>' + esc(t('stat.units')) + '</span><strong class="num">' + units.toLocaleString('en-US') + '</strong></div>';
  }

  function waLink(o) {
    var lines = ['طلب جديد من متجر Shop Pro'];
    lines.push('رقم الطلب: ' + (o.reference || ''));
    lines.push('الاسم: ' + (o.name || ''));
    lines.push('الموبايل: ' + (o.phone || ''));
    if (o.city) lines.push('المحافظة: ' + o.city);
    if (o.address) lines.push('العنوان: ' + o.address);
    if (o.items && o.items.length) {
      lines.push('المنتجات: ' + o.items.map(function (i) {
        return (i.name_ar || i.name_en || i.product_id) + ' × ' + i.qty;
      }).join('، '));
    }
    if (o.total != null) lines.push('الإجمالي: ' + Number(o.total).toLocaleString('en-US') + ' ج.م');
    lines.push('الدفع: ' + (o.payment === 'card' ? 'بطاقة' : 'الدفع عند الاستلام'));
    lines.push('الحالة: ' + t('status.' + o.status));
    return 'https://wa.me/201064543543?text=' + encodeURIComponent(lines.join('\n'));
  }

  function waCell(o) {
    var tag = o.wa_sent
      ? '<span class="wa-tag wa-tag--sent">' + esc(t('wa.sent')) + '</span>'
      : '<span class="wa-tag wa-tag--pending">' + esc(t('wa.notSent')) + '</span>';
    return '<div class="wa-row">' + tag +
      '<a class="wa-btn" data-wa="' + o.id + '" target="_blank" rel="noopener" href="' + waLink(o) + '">' + esc(t('wa.send')) + '</a></div>';
  }

  function renderOrders() {
    var orders = (state.orders || []).slice().sort(function (a, b) {
      return new Date(b.created_at) - new Date(a.created_at);
    });
    $('#orders-count').textContent = orders.length + ' ' + t('orders.total');
    var counts = STATUSES.map(function (s) {
      var n = orders.filter(function (o) { return o.status === s; }).length;
      return '<span class="status-chip' + (n ? ' has' : '') + '"><span class="pill ' + s + '">' + esc(t('status.' + s)) + '</span><b class="num">' + n + '</b></span>';
    }).join('');
    var chips = $('#status-counts');
    if (chips) chips.innerHTML = counts;
    var body = $('#orders-body');
    if (!orders.length) {
      body.innerHTML = '<tr class="empty-row"><td colspan="7">' + esc(t('orders.empty')) + '</td></tr>';
      return;
    }
    body.innerHTML = orders.map(function (o) {
      var items = o.items.map(function (i) {
        return esc((lang === 'ar' ? i.name_ar : i.name_en) || i.product_id) + ' × ' + i.qty;
      }).join('<br>');
      return '<tr>' +
        '<td class="strong num">' + esc(o.reference) + '</td>' +
        '<td><div class="strong">' + esc(o.name) + '</div><div class="muted num">' + esc(o.phone) + '</div>' +
          '<div class="muted">' + esc(o.city || '') + '</div></td>' +
        '<td class="items">' + items + '</td>' +
        '<td class="strong num">' + money(o.total) + '</td>' +
        '<td>' + esc(t(o.payment === 'card' ? 'pay.card' : 'pay.cod')) + '</td>' +
        '<td class="muted num">' + new Date(o.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) + '</td>' +
        '<td><span class="pill ' + esc(o.status) + '">' + esc(t('status.' + o.status)) + '</span><br>' +
          '<select data-order="' + o.id + '" aria-label="' + esc(t('col.status')) + '" style="margin-top:6px;width:130px;padding:5px 8px;font-size:12.5px">' +
            STATUSES.map(function (s) {
              return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + esc(t('status.' + s)) + '</option>';
            }).join('') +
          '</select>' + waCell(o) + '</td>' +
      '</tr>';
    }).join('');
  }

  function renderProducts() {
    $('#products-body').innerHTML = effectiveProducts().map(function (p) {
      var low = Number(p.stock) <= 5;
      return '<tr data-product="' + esc(p.id) + '">' +
        '<td class="strong">' + esc(p.name[lang] || p.name.en) +
          '<div class="muted" style="font-size:12px">' + esc(p.brand) + '</div></td>' +
        '<td class="muted">' + esc(categoryName(p.category)) + '</td>' +
        '<td><input class="row-input num" type="number" min="0" step="100" value="' + p.price + '" data-price aria-label="' + esc(t('col.price')) + '"></td>' +
        '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.stock + '" data-stock' +
          (low ? ' style="border-color:#ffc861"' : '') + ' aria-label="' + esc(t('col.stock')) + '"></td>' +
        '<td><button class="small" type="button" data-save>' + esc(t('btn.save')) + '</button></td>' +
      '</tr>';
    }).join('');
  }

  function renderDashboard() {
    renderStats();
    renderOrders();
    renderProducts();
  }

  function showDashboard(signedIn) {
    $('#login-screen').hidden = !!signedIn;
    $('#dashboard').hidden = !signedIn;
    if (signedIn) renderDashboard();
  }

  /* ---------------------------------------------------------------- listeners */
  $('#login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var error = $('#login-error');
    error.hidden = true;
    var user = $('#username').value.trim();
    var pass = $('#password').value;
    if (user === DEMO_USER && pass === DEMO_PASS) {
      state.session = { user: user, at: new Date().toISOString() };
      saveState();
      showDashboard(true);
    } else {
      error.textContent = t('login.bad');
      error.hidden = false;
    }
  });

  $('#logout').addEventListener('click', function () {
    state.session = null;
    saveState();
    showDashboard(false);
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-switch]'), function (btn) {
    btn.addEventListener('click', function () { applyLang(lang === 'ar' ? 'en' : 'ar'); });
  });

  document.addEventListener('change', function (event) {
    var select = event.target.closest('[data-order]');
    if (!select) return;
    var id = Number(select.getAttribute('data-order'));
    (state.orders || []).forEach(function (o) { if (o.id === id) o.status = select.value; });
    saveState();
    toast(t('toast.order'));
    renderStats();
    renderOrders();
  });

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-save]');
    if (!btn) return;
    var row = btn.closest('[data-product]');
    var id = row.getAttribute('data-product');
    var price = Number(row.querySelector('[data-price]').value);
    var stock = Number(row.querySelector('[data-stock]').value);
    if (!(price >= 0) || !(stock >= 0)) { return; }
    state.products[id] = { price: Math.round(price), stock: Math.round(stock) };
    saveState();
    toast(t('toast.saved'));
    renderStats();
    renderProducts();
  });

  document.addEventListener('click', function (event) {
    var link = event.target.closest('[data-wa]');
    if (!link) return;
    var id = Number(link.getAttribute('data-wa'));
    var changed = false;
    (state.orders || []).forEach(function (o) {
      if (o.id === id && !o.wa_sent) { o.wa_sent = true; changed = true; }
    });
    if (changed) {
      saveState();
      setTimeout(function () { renderOrders(); }, 500);
    }
  });

  /* --------------------------------------------------------------------- boot */
  var savedLang = null;
  try { savedLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  lang = savedLang === 'en' ? 'en' : 'ar';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('meta.title');
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    el.textContent = t(el.getAttribute('data-t'));
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-switch]'), function (btn) {
    btn.textContent = lang === 'ar' ? 'English' : 'العربية';
  });

  loadCatalog().then(function () {
    ensureData();
    showDashboard(!!state.session);
  });
})();
