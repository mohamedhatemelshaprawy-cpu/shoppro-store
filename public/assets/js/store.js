/* Shop Pro — shared runtime: language, catalogue, cart, API and card rendering.
   Plain ES5-ish JavaScript, no build step, no dependencies. */
(function () {
  'use strict';

  var COPY = window.SP_COPY || { ar: {}, en: {} };
  var LANG_KEY = 'shoppro.lang';
  var CART_KEY = 'shoppro.cart.v1';
  var CART_EVENT = 'shoppro:cart';

  /* ---------------------------------------------------------------- language */
  function readLang() {
    var fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl === 'ar' || fromUrl === 'en') return fromUrl;
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    return saved === 'en' || saved === 'ar' ? saved : 'ar';
  }

  var lang = readLang();

  function t(key, vars) {
    var table = COPY[lang] || COPY.en || {};
    var out = table[key];
    if (out === undefined) out = (COPY.en || {})[key];
    if (out === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        out = out.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return out;
  }

  function money(value) {
    var n = Math.round(Number(value) || 0);
    var grouped = n.toLocaleString('en-US');
    return lang === 'ar' ? grouped + ' ج.م' : 'EGP ' + grouped;
  }

  function applyI18n(root) {
    var scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    scope.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    var page = document.body && document.body.getAttribute('data-page');
    var titleKey = document.body && document.body.getAttribute('data-title');
    if (titleKey) document.title = t(titleKey);
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var isCurrent = a.getAttribute('data-nav') === page;
      if (isCurrent) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-lang-switch]').forEach(function (btn) {
      btn.setAttribute('aria-label', t('lang.aria'));
      var label = btn.querySelector('[data-lang-label]');
      if (label) label.textContent = t('lang.switch');
    });
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    applyI18n();
    document.dispatchEvent(new CustomEvent('shoppro:lang', { detail: { lang: lang } }));
  }

  /* ---------------------------------------------------------------- catalogue */
  var catalogPromise = null;

  function loadCatalog() {
    if (catalogPromise) return catalogPromise;
    catalogPromise = fetch('api/catalog', { headers: { accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('api'); return r.json(); })
      .then(function (data) {
        data.source = 'api';
        return data;
      })
      .catch(function () {
        return fetch('data/products.json')
          .then(function (r) { return r.json(); })
          .then(function (data) {
            data.source = 'static';
            return data;
          });
      });
    return catalogPromise;
  }

  function productById(catalog, id) {
    return (catalog.products || []).filter(function (p) { return p.id === id; })[0] || null;
  }

  function categoryById(catalog, id) {
    return (catalog.categories || []).filter(function (c) { return c.id === id; })[0] || null;
  }

  function unitPrice(product, variantId) {
    var extra = 0;
    (product.variants || []).forEach(function (v) { if (v.id === variantId) extra = v.delta || 0; });
    return product.price + extra;
  }

  /* --------------------------------------------------------------------- cart */
  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function writeCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {}
    document.dispatchEvent(new CustomEvent(CART_EVENT));
  }

  function lineKey(item) { return item.id + '|' + (item.color || '') + '|' + (item.variant || ''); }

  var cart = {
    items: readCart,
    count: function () {
      return readCart().reduce(function (sum, i) { return sum + (i.qty || 0); }, 0);
    },
    add: function (id, opts) {
      opts = opts || {};
      var items = readCart();
      var entry = {
        id: id,
        color: opts.color || '',
        variant: opts.variant || '',
        qty: Math.max(1, parseInt(opts.qty, 10) || 1)
      };
      var existing = null;
      items.forEach(function (i) { if (lineKey(i) === lineKey(entry)) existing = i; });
      if (existing) existing.qty = Math.min(99, existing.qty + entry.qty);
      else items.push(entry);
      writeCart(items);
      return items;
    },
    setQty: function (key, qty) {
      var items = readCart().map(function (i) {
        if (lineKey(i) === key) i.qty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
        return i;
      });
      writeCart(items);
    },
    remove: function (key) {
      writeCart(readCart().filter(function (i) { return lineKey(i) !== key; }));
    },
    clear: function () { writeCart([]); },
    key: lineKey,
    /** joins cart lines with catalogue data, drops unknown ids */
    detailed: function (catalog) {
      return readCart().map(function (item) {
        var product = productById(catalog, item.id);
        if (!product) return null;
        var variant = (product.variants || []).filter(function (v) { return v.id === item.variant; })[0] || null;
        var color = (product.colors || []).filter(function (c) { return c.id === item.color; })[0] || null;
        return {
          key: lineKey(item),
          item: item,
          product: product,
          variant: variant,
          color: color,
          unit: unitPrice(product, item.variant),
          line: unitPrice(product, item.variant) * item.qty
        };
      }).filter(Boolean);
    },
    totals: function (lines, discountRate) {
      var subtotal = lines.reduce(function (s, l) { return s + l.line; }, 0);
      var discount = Math.round(subtotal * (discountRate || 0));
      var afterDiscount = subtotal - discount;
      var shipping = afterDiscount >= 5000 || afterDiscount === 0 ? 0 : 75;
      return {
        subtotal: subtotal,
        discount: discount,
        shipping: shipping,
        total: afterDiscount + shipping
      };
    }
  };

  /* ---------------------------------------------------------------------- api */
  var api = {
    catalog: loadCatalog,
    createOrder: function (payload) {
      return fetch('api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().then(function (body) {
          if (!r.ok) throw new Error((body && body.error) || 'order failed');
          return body;
        });
      });
    },
    quote: function (items) {
      return fetch('api/cart/quote', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items: items })
      }).then(function (r) { return r.json(); });
    }
  };

  /* ------------------------------------------------------------------- render */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stars(rating) {
    var full = Math.round(rating);
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += '<svg class="icon" aria-hidden="true" style="opacity:' + (i < full ? 1 : 0.28) + '"><use href="assets/img/icons.svg#i-star"></use></svg>';
    }
    return '<span class="rating" aria-hidden="true">' + out + '<b>' + rating.toFixed(1) + '</b></span>';
  }

  function badgeHtml(product) {
    if (!product.badge) return '';
    var cls = product.badge.type === 'sale' ? 'badge--sale' : product.badge.type === 'new' ? 'badge--new' : '';
    return '<span class="badge ' + cls + '">' + esc(product.badge[lang] || product.badge.en) + '</span>';
  }

  function productCard(product, catalog) {
    var cat = categoryById(catalog, product.category);
    var soldOut = product.stock <= 0;
    var was = product.compareAt && product.compareAt > product.price
      ? '<span class="price__was num">' + money(product.compareAt) + '</span>' : '';
    return '' +
      '<article class="product-card">' +
        '<a class="product-card__media" href="product.html?id=' + encodeURIComponent(product.id) + '" aria-label="' + esc(product.name[lang]) + '">' +
          '<img src="' + esc(product.images[0]) + '" alt="' + esc(product.name[lang]) + '" loading="lazy" width="800" height="600">' +
          badgeHtml(product) +
        '</a>' +
        '<div class="product-card__body">' +
          '<span class="product-card__cat">' + esc(cat ? cat.name[lang] : '') + '</span>' +
          '<h3 class="product-card__name"><a href="product.html?id=' + encodeURIComponent(product.id) + '">' + esc(product.name[lang]) + '</a></h3>' +
          '<div class="product-card__meta">' + stars(product.rating) + '<span>(' + product.reviews + ')</span></div>' +
          '<div class="product-card__foot">' +
            '<div class="price"><span class="price__now num">' + money(product.price) + '</span>' + was + '</div>' +
            '<button class="add-btn" type="button" data-add="' + esc(product.id) + '"' + (soldOut ? ' disabled' : '') +
              ' aria-label="' + t('p.add') + ' — ' + esc(product.name[lang]) + '">' +
              '<svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#' + (soldOut ? 'i-close' : 'i-cart') + '"></use></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  /* -------------------------------------------------------------------- toast */
  var toastEl = null;
  var toastTimer = null;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-check"></use></svg>' +
      '<span>' + esc(message) + '</span>' +
      '<a href="cart.html">' + t('toast.viewCart') + '</a>';
    toastEl.setAttribute('data-open', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.setAttribute('data-open', 'false'); }, 4200);
  }

  /* ------------------------------------------------------------------- header */
  function paintCartCount() {
    var n = cart.count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.setAttribute('data-empty', n === 0 ? 'true' : 'false');
    });
  }

  function initHeader() {
    paintCartCount();
    document.addEventListener(CART_EVENT, paintCartCount);

    document.querySelectorAll('[data-lang-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setLang(lang === 'ar' ? 'en' : 'ar');
        document.dispatchEvent(new CustomEvent('shoppro:rerender'));
      });
    });

    var toggle = document.querySelector('[data-nav-toggle]');
    var mobile = document.querySelector('[data-mobile-nav]');
    if (toggle && mobile) {
      toggle.addEventListener('click', function () {
        var open = mobile.hasAttribute('hidden');
        if (open) mobile.removeAttribute('hidden');
        else mobile.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // add-to-cart delegation for any card on any page
    document.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-add]');
      if (!btn) return;
      var id = btn.getAttribute('data-add');
      var color = btn.getAttribute('data-color') || '';
      var variant = btn.getAttribute('data-variant') || '';
      var qty = btn.getAttribute('data-qty') || 1;
      cart.add(id, { color: color, variant: variant, qty: qty });
      btn.setAttribute('data-added', 'true');
      setTimeout(function () { btn.removeAttribute('data-added'); }, 1400);
      toast(t('toast.added'));
    });

    // keep <html lang/dir> right even before the first paint of copy
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }

  window.SP = {
    get lang() { return lang; },
    t: t,
    money: money,
    applyI18n: applyI18n,
    setLang: setLang,
    catalog: loadCatalog,
    productById: productById,
    categoryById: categoryById,
    unitPrice: unitPrice,
    cart: cart,
    api: api,
    productCard: productCard,
    stars: stars,
    toast: toast,
    esc: esc,
    initHeader: initHeader,
    paintCartCount: paintCartCount
  };
})();
