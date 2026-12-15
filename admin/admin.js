/* Shop Pro admin dashboard — talks to the JSON API in server/server.js.
   Arabic-first with an English switch; the choice is remembered in this browser. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var OPEN = ['new', 'confirmed', 'shipped'];
  var FINISHED = ['delivered', 'cancelled'];
  var LANG_KEY = 'shoppro.admin.lang';

  var COPY = {
    ar: {
      'login.title': 'Shop Pro — لوحة التحكم',
      'login.sub': 'اكتب باسورد الأدمن عشان تدير الطلبات والمخزون.',
      'login.password': 'الباسورد',
      'login.signin': 'دخول',
      'login.hint': 'الباسورد بيتأكد على السيرفر ومش محفوظ في الصفحة دي.',
      'app.viewstore': 'المتجر',
      'app.signout': 'خروج',
      'app.signedin': 'مسجل دخول',
      'app.switch': 'English',

      'stats.open': 'طلبات مفتوحة',
      'stats.all': 'كل الطلبات',
      'stats.revenue': 'الإيراد (ج.م)',
      'stats.units': 'قطع في المخزون',

      'add.title': 'إضافة منتج',
      'add.note': 'بيظهر في المتجر أول ما تحفظه',
      'add.nameEn': 'الاسم بالإنجليزي *',
      'add.nameAr': 'الاسم بالعربي',
      'add.brand': 'الماركة *',
      'add.category': 'القسم *',
      'add.price': 'السعر (ج.م) *',
      'add.stock': 'المخزون *',
      'add.taglineEn': 'سطر قصير بالإنجليزي',
      'add.taglineAr': 'سطر قصير بالعربي',
      'add.descEn': 'الوصف بالإنجليزي',
      'add.descAr': 'الوصف بالعربي',
      'add.photo': 'صورة المنتج * — PNG أو JPEG أو WebP أو GIF، لحد 3 ميجا',
      'add.submit': 'إضافة المنتج',
      'add.saving': 'بنحفظ…',
      'add.chooseCategory': 'اختر القسم',
      'add.errNoPhoto': 'اختار صورة للمنتج الأول.',
      'add.errTooBig': 'الصورة {mb} ميجا. اختار واحدة أقل من 3 ميجا.',

      'prod.title': 'المنتجات والمخزون',
      'prod.note': 'عدّل السعر أو المخزون وبعدها Save',
      'prod.count': '{n} منتج',
      'prod.photo': 'الصورة',

      'orders.open.title': 'الطلبات المفتوحة',
      'orders.open.note': 'جديد، مؤكد، واتشحن — لسه محتاج منك',
      'orders.finished.title': 'الطلبات المنتهية',
      'orders.finished.note': 'اتسلمت أو اترفضت',
      'orders.emptyOpen': 'مفيش طلبات مفتوحة. أي طلب جديد هيظهر هنا.',
      'orders.emptyFinished': 'لسه مفيش طلبات منتهية. اللي يتسلم أو يترفض هييجي هنا.',

      'th.product': 'المنتج',
      'th.category': 'القسم',
      'th.price': 'السعر (ج.م)',
      'th.stock': 'المخزون',
      'th.actions': 'إجراءات',
      'th.order': 'الطلب',
      'th.customer': 'العميل',
      'th.items': 'المنتجات',
      'th.total': 'الإجمالي',
      'th.payment': 'الدفع',
      'th.placed': 'التاريخ',
      'th.status': 'الحالة',

      'btn.save': 'حفظ',
      'btn.delete': 'حذف',
      'btn.reject': 'رفض',
      'btn.whatsapp': 'واتساب',

      'payment.cod': 'الدفع عند الاستلام',
      'payment.card': 'بطاقة',
      'wa.sent': 'اتبعت',
      'wa.pending': 'لسه ما اتبعتش',

      'status.new': 'جديد',
      'status.confirmed': 'مؤكد',
      'status.shipped': 'اتشحن',
      'status.delivered': 'اتسلم',
      'status.cancelled': 'مرفوض',

      'confirm.reject': 'ترفض الطلب ده؟ هينتقل للطلبات المنتهية والمخزون هيرجع للمخزن.',
      'confirm.deleteOrder': 'تحذف الطلب {ref} خالص؟ مفيش رجوع. المخزون بيرجع بس لو الطلب لسه مفتوح.',
      'confirm.deleteProduct': 'تحذف "{name}" من المتجر؟ مفيش رجوع.',

      'toast.added': 'تمت إضافة {name}',
      'toast.status': 'حالة الطلب: {status}',
      'toast.rejected': 'تم رفض الطلب ورجع المخزون',
      'toast.deletedOrder': 'تم حذف الطلب {ref}',
      'toast.deletedOrderStock': 'تم حذف الطلب {ref} ورجع المخزون',
      'toast.deletedProduct': 'تم حذف {name}',
      'toast.saved': 'تم الحفظ: {name}'
    },
    en: {
      'login.title': 'Shop Pro — Admin',
      'login.sub': 'Enter the admin password to manage orders and stock.',
      'login.password': 'Password',
      'login.signin': 'Sign in',
      'login.hint': 'The password is checked on the server and is never stored in this page.',
      'app.viewstore': 'View store',
      'app.signout': 'Sign out',
      'app.signedin': 'Signed in',
      'app.switch': 'العربية',

      'stats.open': 'Open orders',
      'stats.all': 'All orders',
      'stats.revenue': 'Revenue (EGP)',
      'stats.units': 'Units in stock',

      'add.title': 'Add a product',
      'add.note': 'It appears in the store the moment you save it',
      'add.nameEn': 'Name (English) *',
      'add.nameAr': 'Name (Arabic)',
      'add.brand': 'Brand *',
      'add.category': 'Category *',
      'add.price': 'Price (EGP) *',
      'add.stock': 'Stock *',
      'add.taglineEn': 'Short line (English)',
      'add.taglineAr': 'Short line (Arabic)',
      'add.descEn': 'Description (English)',
      'add.descAr': 'Description (Arabic)',
      'add.photo': 'Photo * — PNG, JPEG, WebP or GIF, up to 3 MB',
      'add.submit': 'Add product',
      'add.saving': 'Saving…',
      'add.chooseCategory': 'Choose a category',
      'add.errNoPhoto': 'Choose a photo for the product first.',
      'add.errTooBig': 'That photo is {mb} MB. Pick one under 3 MB.',

      'prod.title': 'Products & stock',
      'prod.note': 'Edit stock or price, then Save',
      'prod.count': '{n} products',
      'prod.photo': 'Photo',

      'orders.open.title': 'Open orders',
      'orders.open.note': 'new, confirmed and shipped — still needs you',
      'orders.finished.title': 'Finished orders',
      'orders.finished.note': 'delivered and cancelled',
      'orders.emptyOpen': 'No open orders. New orders land here.',
      'orders.emptyFinished': 'Nothing finished yet. Delivered and cancelled orders move here.',

      'th.product': 'Product',
      'th.category': 'Category',
      'th.price': 'Price (EGP)',
      'th.stock': 'Stock',
      'th.actions': 'Actions',
      'th.order': 'Order',
      'th.customer': 'Customer',
      'th.items': 'Items',
      'th.total': 'Total',
      'th.payment': 'Payment',
      'th.placed': 'Placed',
      'th.status': 'Status',

      'btn.save': 'Save',
      'btn.delete': 'Delete',
      'btn.reject': 'Reject',
      'btn.whatsapp': 'WhatsApp',

      'payment.cod': 'Cash on delivery',
      'payment.card': 'Card',
      'wa.sent': 'Sent',
      'wa.pending': 'Not sent yet',

      'status.new': 'new',
      'status.confirmed': 'confirmed',
      'status.shipped': 'shipped',
      'status.delivered': 'delivered',
      'status.cancelled': 'cancelled',

      'confirm.reject': 'Reject this order? It moves to finished orders and the stock goes back to the shelf.',
      'confirm.deleteOrder': 'Delete order {ref} for good? This cannot be undone. Stock is returned only if the order was still open.',
      'confirm.deleteProduct': 'Delete "{name}" from the store? This cannot be undone.',

      'toast.added': 'Added {name}',
      'toast.status': 'Order updated to {status}',
      'toast.rejected': 'Order rejected — stock returned',
      'toast.deletedOrder': 'Order {ref} deleted',
      'toast.deletedOrderStock': 'Order {ref} deleted — stock returned',
      'toast.deletedProduct': 'Deleted {name}',
      'toast.saved': 'Saved {name}'
    }
  };

  var lang = (function () {
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  })();

  function t(key, vars) {
    var table = COPY[lang] || COPY.ar;
    var out = table[key];
    if (out === undefined) out = COPY.ar[key] !== undefined ? COPY.ar[key] : key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return out;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      if (el.tagName === 'TITLE') { document.title = t(key); return; }
      el.textContent = t(key);
    });
    ['#lang-switch', '#lang-switch-login'].forEach(function (sel) {
      var btn = $(sel);
      if (btn) btn.textContent = t('app.switch');
    });
    var who = $('#who');
    if (who) who.textContent = t('app.signedin');
    var submit = $('#add-submit');
    if (submit && !submit.disabled) submit.textContent = t('add.submit');
    var count = $('#products-count');
    if (count && count.getAttribute('data-n')) count.textContent = t('prod.count', { n: count.getAttribute('data-n') });
    var select = $('#category-select');
    if (select && select.options.length) {
      var first = select.options[0];
      if (!first.value) first.textContent = t('add.chooseCategory');
    }
    if ($('#dashboard') && !$('#dashboard').hidden) {
      loadStats();
      loadOrders();
      loadProducts();
      loadCategories();
    }
  }

  function setLang(next) {
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyLang();
  }

  function api(path, options) {
    var opts = options || {};
    var headers = opts.body ? { 'content-type': 'application/json' } : { accept: 'application/json' };
    return fetch(path, Object.assign({}, opts, { headers: headers }))
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok) throw new Error(body.error || ('Request failed (' + res.status + ')'));
          return body;
        });
      });
  }

  var toastTimer;
  function toast(message) {
    var el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3000);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    return (lang === 'ar' ? '' : 'EGP ') + Number(n).toLocaleString('en-US') + (lang === 'ar' ? ' ج.م' : '');
  }

  function imageSrc(product) {
    var src = (product.images && product.images[0]) || '';
    if (!src) return '../assets/img/hero.svg';
    return /^(https?:|data:|\/)/.test(src) ? src : '../' + src;
  }

  function showDashboard(signedIn) {
    $('#login-screen').hidden = signedIn;
    $('#dashboard').hidden = !signedIn;
    if (!signedIn) return;
    $('#who').textContent = t('app.signedin');
    loadAll();
  }

  function loadAll() {
    loadStats();
    loadOrders();
    loadProducts();
    loadCategories();
  }

  function loadStats() {
    api('/api/admin/stats').then(function (s) {
      $('#stats').innerHTML =
        '<div class="stat accent"><span>' + t('stats.open') + '</span><strong class="num">' + s.newOrders + '</strong></div>' +
        '<div class="stat"><span>' + t('stats.all') + '</span><strong class="num">' + s.orders + '</strong></div>' +
        '<div class="stat"><span>' + t('stats.revenue') + '</span><strong class="num">' + Number(s.revenue).toLocaleString('en-US') + '</strong></div>' +
        '<div class="stat"><span>' + t('stats.units') + '</span><strong class="num">' + s.units + '</strong></div>';
    }).catch(function (err) { toast(err.message); });
  }

  function loadCategories() {
    api('/api/catalog').then(function (data) {
      var select = $('#category-select');
      var current = select.value;
      select.innerHTML = '<option value="">' + t('add.chooseCategory') + '</option>' +
        data.categories.map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(lang === 'ar' ? c.name.ar : c.name.en) + '</option>';
        }).join('');
      if (current) select.value = current;
    }).catch(function () { /* the storefront reads the same data */ });
  }

  function waLink(o) {
    var lines = ['طلب جديد من متجر Shop Pro'];
    lines.push('رقم الطلب: ' + o.reference);
    lines.push('الاسم: ' + o.name);
    lines.push('الموبايل: ' + o.phone);
    if (o.city) lines.push('المحافظة: ' + o.city);
    if (o.address) lines.push('العنوان: ' + o.address);
    if (o.items && o.items.length) {
      lines.push('المنتجات: ' + o.items.map(function (i) { return (i.name_ar || i.name_en || i.product_id) + ' × ' + i.qty; }).join('، '));
    }
    lines.push('الإجمالي: ' + Number(o.total).toLocaleString('en-US') + ' ج.م');
    lines.push('الدفع: ' + (o.payment === 'card' ? 'بطاقة' : 'الدفع عند الاستلام'));
    return 'https://wa.me/201064543543?text=' + encodeURIComponent(lines.join('\n'));
  }

  function orderRow(o) {
    var items = (o.items || []).map(function (i) {
      return esc((lang === 'ar' ? (i.name_ar || i.name_en) : (i.name_en || i.name_ar)) || i.product_id) + ' × ' + i.qty;
    }).join('<br>');
    var waTag = o.wa_sent
      ? '<span class="wa-tag wa-tag--sent">' + t('wa.sent') + '</span>'
      : '<span class="wa-tag wa-tag--pending">' + t('wa.pending') + '</span>';
    var cancelBtn = OPEN.indexOf(o.status) !== -1
      ? '<button class="small danger" type="button" data-cancel="' + o.id + '">' + t('btn.reject') + '</button>'
      : '';
    var placed = new Date(o.created_at).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
    return '<tr>' +
      '<td class="strong num">' + esc(o.reference) + '</td>' +
      '<td><div class="strong">' + esc(o.name) + '</div><div class="muted num">' + esc(o.phone) + '</div>' +
        '<div class="muted">' + esc(o.city || '') + '</div></td>' +
      '<td class="items">' + items + '</td>' +
      '<td class="strong num">' + money(o.total) + '</td>' +
      '<td>' + (o.payment === 'card' ? t('payment.card') : t('payment.cod')) + '</td>' +
      '<td class="muted">' + esc(placed) + '</td>' +
      '<td><span class="pill ' + esc(o.status) + '">' + t('status.' + o.status) + '</span>' +
        '<select data-order="' + o.id + '" class="status-select">' +
          ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(function (s) {
            return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + t('status.' + s) + '</option>';
          }).join('') +
        '</select></td>' +
      '<td><div class="row-actions">' + cancelBtn +
        '<a class="wa-btn" data-wa="' + o.id + '" target="_blank" rel="noopener" href="' + waLink(o) + '">' + t('btn.whatsapp') + '</a>' +
        '<button class="small ghost danger-text" type="button" data-delete-order="' + o.id + '" data-ref="' + esc(o.reference) + '">' + t('btn.delete') + '</button>' +
        '</div><div class="wa-row">' + waTag + '</div></td>' +
    '</tr>';
  }

  function loadOrders() {
    api('/api/admin/orders').then(function (data) {
      var open = data.orders.filter(function (o) { return OPEN.indexOf(o.status) !== -1; });
      var done = data.orders.filter(function (o) { return FINISHED.indexOf(o.status) !== -1; });

      $('#open-orders-body').innerHTML = open.length
        ? open.map(orderRow).join('')
        : '<tr class="empty-row"><td colspan="8">' + t('orders.emptyOpen') + '</td></tr>';

      $('#finished-orders-body').innerHTML = done.length
        ? done.map(orderRow).join('')
        : '<tr class="empty-row"><td colspan="8">' + t('orders.emptyFinished') + '</td></tr>';
    }).catch(function (err) { toast(err.message); });
  }

  function loadProducts() {
    api('/api/admin/products').then(function (data) {
      var count = $('#products-count');
      count.setAttribute('data-n', data.products.length);
      count.textContent = t('prod.count', { n: data.products.length });
      $('#products-body').innerHTML = data.products.map(function (p) {
        var low = p.stock <= 5;
        var name = lang === 'ar' ? (p.name.ar || p.name.en) : p.name.en;
        return '<tr data-product="' + esc(p.id) + '">' +
          '<td class="thumb-cell"><img class="thumb" src="' + imageSrc(p) + '" alt="" loading="lazy"></td>' +
          '<td class="strong">' + esc(name) + '<div class="muted" style="font-size:12px">' + esc(p.brand) + '</div></td>' +
          '<td class="muted">' + esc(p.category) + '</td>' +
          '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.price + '" data-price></td>' +
          '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.stock + '" data-stock' +
            (low ? ' style="border-color:#ffc861"' : '') + '></td>' +
          '<td><div class="row-actions"><button class="small" type="button" data-save>' + t('btn.save') + '</button>' +
            '<button class="small ghost danger-text" type="button" data-delete-product="' + esc(p.id) + '" data-name="' + esc(name) + '">' + t('btn.delete') + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
    }).catch(function (err) { toast(err.message); });
  }

  /* ------------------------------------------------------------ add product */
  var previewData = null;

  function showAddError(message) {
    var el = $('#add-error');
    el.textContent = message || '';
    el.hidden = !message;
  }

  $('#add-product').elements.image.addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    var box = $('#image-preview');
    previewData = null;
    if (!file) { box.hidden = true; box.innerHTML = ''; return; }
    if (file.size > 3 * 1024 * 1024) {
      showAddError(t('add.errTooBig', { mb: Math.round(file.size / 1024 / 1024) }));
      event.target.value = '';
      box.hidden = true;
      return;
    }
    showAddError('');
    var reader = new FileReader();
    reader.onload = function () {
      previewData = String(reader.result);
      box.innerHTML = '<img src="' + previewData + '" alt="">';
      box.hidden = false;
    };
    reader.readAsDataURL(file);
  });

  $('#add-product').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.target;
    var btn = $('#add-submit');
    showAddError('');
    if (!previewData) { showAddError(t('add.errNoPhoto')); return; }
    var payload = {
      name_en: form.elements.name_en.value.trim(),
      name_ar: form.elements.name_ar.value.trim(),
      brand: form.elements.brand.value.trim(),
      category: form.elements.category.value,
      price: form.elements.price.value,
      stock: form.elements.stock.value,
      tagline_en: form.elements.tagline_en.value.trim(),
      tagline_ar: form.elements.tagline_ar.value.trim(),
      desc_en: form.elements.desc_en.value.trim(),
      desc_ar: form.elements.desc_ar.value.trim(),
      image: previewData
    };
    btn.disabled = true;
    btn.textContent = t('add.saving');
    api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) })
      .then(function (res) {
        toast(t('toast.added', { name: lang === 'ar' ? (res.product.name.ar || res.product.name.en) : res.product.name.en }));
        form.reset();
        previewData = null;
        $('#image-preview').hidden = true;
        $('#image-preview').innerHTML = '';
        loadProducts();
        loadStats();
        loadCategories();
      })
      .catch(function (err) { showAddError(err.message); })
      .then(function () { btn.disabled = false; btn.textContent = t('add.submit'); });
  });

  /* -------------------------------------------------------------- listeners */
  $('#lang-switch').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });
  $('#lang-switch-login').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });

  $('#login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var error = $('#login-error');
    error.hidden = true;
    api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password: $('#password').value })
    }).then(function () {
      showDashboard(true);
    }).catch(function (err) {
      error.textContent = err.message;
      error.hidden = false;
    });
  });

  $('#logout').addEventListener('click', function () {
    api('/api/admin/logout', { method: 'POST' }).then(function () { showDashboard(false); });
  });

  document.addEventListener('change', function (event) {
    var select = event.target.closest('[data-order]');
    if (!select) return;
    var status = select.value;
    var id = select.getAttribute('data-order');
    if (status === 'cancelled' && !window.confirm(t('confirm.reject'))) {
      loadOrders();
      return;
    }
    api('/api/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status: status }) })
      .then(function (res) {
        toast(res.stockRestored ? t('toast.rejected') : t('toast.status', { status: t('status.' + status) }));
        loadOrders();
        loadStats();
        loadProducts();
      }).catch(function (err) { toast(err.message); loadOrders(); });
  });

  document.addEventListener('click', function (event) {
    var cancel = event.target.closest('[data-cancel]');
    if (cancel) {
      var id = cancel.getAttribute('data-cancel');
      if (!window.confirm(t('confirm.reject'))) return;
      cancel.disabled = true;
      api('/api/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled' }) })
        .then(function () { toast(t('toast.rejected')); loadOrders(); loadStats(); loadProducts(); })
        .catch(function (err) { toast(err.message); cancel.disabled = false; });
      return;
    }

    var delOrder = event.target.closest('[data-delete-order]');
    if (delOrder) {
      var orderId = delOrder.getAttribute('data-delete-order');
      var ref = delOrder.getAttribute('data-ref');
      if (!window.confirm(t('confirm.deleteOrder', { ref: ref }))) return;
      delOrder.disabled = true;
      api('/api/admin/orders/' + orderId, { method: 'DELETE' })
        .then(function (res) {
          toast(res.stockRestored ? t('toast.deletedOrderStock', { ref: ref }) : t('toast.deletedOrder', { ref: ref }));
          loadOrders(); loadStats(); loadProducts();
        })
        .catch(function (err) { toast(err.message); delOrder.disabled = false; });
      return;
    }

    var delProduct = event.target.closest('[data-delete-product]');
    if (delProduct) {
      var pid = delProduct.getAttribute('data-delete-product');
      var pname = delProduct.getAttribute('data-name');
      if (!window.confirm(t('confirm.deleteProduct', { name: pname }))) return;
      delProduct.disabled = true;
      api('/api/admin/products/' + pid, { method: 'DELETE' })
        .then(function () { toast(t('toast.deletedProduct', { name: pname })); loadProducts(); loadStats(); })
        .catch(function (err) { toast(err.message); delProduct.disabled = false; });
      return;
    }

    var save = event.target.closest('[data-save]');
    if (save) {
      var row = save.closest('[data-product]');
      var productId = row.getAttribute('data-product');
      var payload = {
        price: row.querySelector('[data-price]').value,
        stock: row.querySelector('[data-stock]').value
      };
      save.disabled = true;
      api('/api/admin/products/' + productId, { method: 'PATCH', body: JSON.stringify(payload) })
        .then(function (res) {
          toast(t('toast.saved', { name: lang === 'ar' ? (res.product.name.ar || res.product.name.en) : res.product.name.en }));
          save.disabled = false; loadProducts(); loadStats();
        })
        .catch(function (err) { toast(err.message); save.disabled = false; });
      return;
    }

    var wa = event.target.closest('[data-wa]');
    if (wa) {
      api('/api/admin/orders/' + wa.getAttribute('data-wa'), { method: 'PATCH', body: JSON.stringify({ wa_sent: true }) })
        .then(function () { setTimeout(loadOrders, 400); })
        .catch(function () { /* the link still opens WhatsApp */ });
    }
  });

  applyLang();
  api('/api/admin/session').then(function (res) {
    showDashboard(!!res.signedIn);
  }).catch(function () {
    showDashboard(false);
  });
})();
