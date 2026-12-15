/* Shop Pro — page controllers. One file, dispatched by <body data-page="..."> */
(function () {
  'use strict';

  var SP = window.SP;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var GOVS = [
    ['cairo', 'القاهرة', 'Cairo'], ['giza', 'الجيزة', 'Giza'], ['alex', 'الإسكندرية', 'Alexandria'],
    ['qalyubia', 'القليوبية', 'Qalyubia'], ['portsaid', 'بورسعيد', 'Port Said'], ['suez', 'السويس', 'Suez'],
    ['ismailia', 'الإسماعيلية', 'Ismailia'], ['damietta', 'دمياط', 'Damietta'], ['dakahlia', 'الدقهلية', 'Dakahlia'],
    ['sharqia', 'الشرقية', 'Sharqia'], ['gharbia', 'الغربية', 'Gharbia'], ['monufia', 'المنوفية', 'Monufia'],
    ['beheira', 'البحيرة', 'Beheira'], ['kafrelsheikh', 'كفر الشيخ', 'Kafr El Sheikh'], ['fayoum', 'الفيوم', 'Fayoum'],
    ['benisuef', 'بني سويف', 'Beni Suef'], ['minya', 'المنيا', 'Minya'], ['assiut', 'أسيوط', 'Assiut'],
    ['sohag', 'سوهاج', 'Sohag'], ['qena', 'قنا', 'Qena'], ['luxor', 'الأقصر', 'Luxor'], ['aswan', 'أسوان', 'Aswan'],
    ['redsea', 'البحر الأحمر', 'Red Sea'], ['newvalley', 'الوادي الجديد', 'New Valley'], ['matrouh', 'مطروح', 'Matrouh'],
    ['northsinai', 'شمال سيناء', 'North Sinai'], ['southsinai', 'جنوب سيناء', 'South Sinai']
  ];

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="assets/img/icons.svg#' + name + '"></use></svg>';
  }

  function fmt(n) { return Number(n).toLocaleString('en-US'); }

  /* ------------------------------------------------------------------- home */
  function initHome(catalog) {
    var catsEl = $('#cat-grid');
    if (catsEl) {
      catsEl.innerHTML = catalog.categories.map(function (cat) {
        var count = catalog.products.filter(function (p) { return p.category === cat.id; }).length;
        return '' +
          '<a class="cat-card" href="shop.html?cat=' + cat.id + '">' +
            '<span class="cat-card__arrow">' + icon('i-chevron', 'icon--flip') + '</span>' +
            '<span class="cat-card__icon">' + icon(cat.icon) + '</span>' +
            '<strong>' + SP.esc(cat.name[SP.lang]) + '</strong>' +
            '<span>' + SP.t('cats.count', { n: count }) + '</span>' +
          '</a>';
      }).join('');
    }

    var featuredEl = $('#featured-grid');
    if (featuredEl) {
      var featured = catalog.products.slice().sort(function (a, b) {
        return (b.reviews * b.rating) - (a.reviews * a.rating);
      }).slice(0, 4);
      featuredEl.innerHTML = featured.map(function (p) { return SP.productCard(p, catalog); }).join('');
    }

    var newEl = $('#new-grid');
    if (newEl) {
      var fresh = catalog.products.filter(function (p) { return p.badge && p.badge.type === 'new'; });
      if (fresh.length < 4) {
        fresh = fresh.concat(catalog.products.filter(function (p) {
          return fresh.indexOf(p) === -1 && p.category === 'audio';
        }));
      }
      newEl.innerHTML = fresh.slice(0, 4).map(function (p) { return SP.productCard(p, catalog); }).join('');
    }
  }

  /* ------------------------------------------------------------------- shop */
  function initShop(catalog) {
    var grid = $('#shop-grid');
    if (!grid) return;

    var params = new URLSearchParams(location.search);
    var state = {
      cat: params.get('cat') || 'all',
      brand: params.get('brand') || 'all',
      q: params.get('q') || '',
      min: params.get('min') || '',
      max: params.get('max') || '',
      sort: params.get('sort') || 'featured'
    };

    var brands = [];
    catalog.products.forEach(function (p) { if (brands.indexOf(p.brand) === -1) brands.push(p.brand); });

    var catList = $('#filter-cats');
    if (catList) {
      catList.innerHTML = [{ id: 'all', name: { ar: 'كل الأقسام', en: 'All categories' } }].concat(catalog.categories).map(function (cat) {
        var count = cat.id === 'all' ? catalog.products.length : catalog.products.filter(function (p) { return p.category === cat.id; }).length;
        return '<button class="chip" type="button" data-cat="' + cat.id + '" aria-pressed="' + (state.cat === cat.id) + '">' +
          '<span>' + SP.esc(cat.name[SP.lang]) + '</span><small>' + count + '</small></button>';
      }).join('');
    }

    var brandList = $('#filter-brands');
    if (brandList) {
      brandList.innerHTML = [{ id: 'all', name: 'كل الماركات' }].concat(brands.map(function (b) { return { id: b, name: b }; })).map(function (b) {
        var label = b.id === 'all' ? SP.t('shop.allBrands') : b.name;
        return '<button class="chip" type="button" data-brand="' + b.id + '" aria-pressed="' + (state.brand === b.id) + '">' +
          '<span>' + SP.esc(label) + '</span></button>';
      }).join('');
    }

    var minInput = $('#filter-min');
    var maxInput = $('#filter-max');
    var searchInput = $('#shop-search');
    var sortSelect = $('#shop-sort');
    if (minInput) minInput.value = state.min;
    if (maxInput) maxInput.value = state.max;
    if (searchInput) searchInput.value = state.q;
    if (sortSelect) sortSelect.value = state.sort;

    function matches(p) {
      if (state.cat !== 'all' && p.category !== state.cat) return false;
      if (state.brand !== 'all' && p.brand !== state.brand) return false;
      if (state.min && p.price < Number(state.min)) return false;
      if (state.max && p.price > Number(state.max)) return false;
      if (state.q) {
        var hay = [p.name.ar, p.name.en, p.brand, p.tagline.ar, p.tagline.en].join(' ').toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
      }
      return true;
    }

    function sorted(list) {
      var out = list.slice();
      if (state.sort === 'priceAsc') out.sort(function (a, b) { return a.price - b.price; });
      else if (state.sort === 'priceDesc') out.sort(function (a, b) { return b.price - a.price; });
      else if (state.sort === 'rating') out.sort(function (a, b) { return b.rating - a.rating; });
      else out.sort(function (a, b) { return (b.reviews * b.rating) - (a.reviews * a.rating); });
      return out;
    }

    function syncUrl() {
      var next = new URLSearchParams();
      if (state.cat !== 'all') next.set('cat', state.cat);
      if (state.brand !== 'all') next.set('brand', state.brand);
      if (state.q) next.set('q', state.q);
      if (state.min) next.set('min', state.min);
      if (state.max) next.set('max', state.max);
      if (state.sort !== 'featured') next.set('sort', state.sort);
      var qs = next.toString();
      history.replaceState(null, '', qs ? '?' + qs : location.pathname);
    }

    function render() {
      var list = sorted(catalog.products.filter(matches));
      var countEl = $('#result-count');
      if (countEl) countEl.innerHTML = '<b>' + list.length + '</b> ' + (SP.lang === 'ar' ? 'منتج' : 'products');

      grid.innerHTML = list.length
        ? list.map(function (p) { return SP.productCard(p, catalog); }).join('')
        : '<div class="empty" style="grid-column:1/-1"><h3>' + SP.t('shop.empty') + '</h3><p>' + SP.t('shop.emptySub') + '</p>' +
          '<button class="btn btn--primary" type="button" data-clear>' + SP.t('shop.emptyCta') + '</button></div>';

      $$('[data-cat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === state.cat)); });
      $$('[data-brand]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-brand') === state.brand)); });
      syncUrl();
    }

    function clearAll() {
      state = { cat: 'all', brand: 'all', q: '', min: '', max: '', sort: 'featured' };
      if (minInput) minInput.value = '';
      if (maxInput) maxInput.value = '';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      render();
    }

    document.addEventListener('click', function (event) {
      var catBtn = event.target.closest('[data-cat]');
      if (catBtn) { state.cat = catBtn.getAttribute('data-cat'); render(); return; }
      var brandBtn = event.target.closest('[data-brand]');
      if (brandBtn) { state.brand = brandBtn.getAttribute('data-brand'); render(); return; }
      if (event.target.closest('[data-clear]')) clearAll();
      if (event.target.closest('[data-clear-filters]')) clearAll();
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () { state.q = searchInput.value.trim(); render(); });
    }
    if (minInput) minInput.addEventListener('input', function () { state.min = minInput.value; render(); });
    if (maxInput) maxInput.addEventListener('input', function () { state.max = maxInput.value; render(); });
    if (sortSelect) sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; render(); });

    var filtersToggle = $('[data-filters-toggle]');
    var filtersBox = $('#filters');
    if (filtersToggle && filtersBox) {
      filtersToggle.addEventListener('click', function () {
        var collapsed = filtersBox.getAttribute('data-collapsed') === 'true';
        filtersBox.setAttribute('data-collapsed', collapsed ? 'false' : 'true');
        filtersToggle.setAttribute('aria-expanded', collapsed ? 'true' : 'false');
      });
    }

    render();
    document.addEventListener('shoppro:lang', render);
  }

  /* ---------------------------------------------------------------- product */
  function initProduct(catalog) {
    var root = $('#pdp');
    if (!root) return;
    var id = new URLSearchParams(location.search).get('id');
    var product = id ? SP.productById(catalog, id) : null;

    if (!product) {
      root.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>' + SP.t('pdp.notFound') + '</h3>' +
        '<p>' + SP.t('pdp.notFoundSub') + '</p><a class="btn btn--primary" href="shop.html">' + SP.t('pdp.back') + '</a></div>';
      return;
    }

    var cat = SP.categoryById(catalog, product.category);
    var state = {
      image: 0,
      color: (product.colors && product.colors[0] && product.colors[0].id) || '',
      variant: (product.variants && product.variants[0] && product.variants[0].id) || '',
      qty: 1
    };

    function priceBlock() {
      var unit = SP.unitPrice(product, state.variant);
      var was = product.compareAt && product.compareAt > product.price
        ? '<span class="price__was num">' + SP.money(product.compareAt) + '</span>' : '';
      var off = product.compareAt && product.compareAt > product.price
        ? '<span class="discount-pill">-' + Math.round((1 - product.price / product.compareAt) * 100) + '%</span>' : '';
      return '<span class="price__now num">' + SP.money(unit) + '</span>' + was + off;
    }

    function paint() {
      root.innerHTML = '' +
        '<div class="pdp__gallery">' +
          '<div class="gallery__main"><img id="pdp-main-image" src="' + product.images[state.image] + '" alt="' + SP.esc(product.name[SP.lang]) + '" width="800" height="600"></div>' +
          '<div class="gallery__thumbs" role="tablist" aria-label="' + SP.t('pdp.gallery') + '">' +
            product.images.map(function (src, i) {
              return '<button class="thumb" type="button" role="tab" aria-selected="' + (i === state.image) + '" data-image="' + i + '">' +
                '<img src="' + src + '" alt="" width="800" height="600" loading="lazy"></button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="pdp__info">' +
          '<nav class="breadcrumbs"><a href="index.html">' + SP.t('pdp.home') + '</a>' + icon('i-chevron', 'icon--flip') +
            '<a href="shop.html?cat=' + product.category + '">' + SP.esc(cat ? cat.name[SP.lang] : '') + '</a></nav>' +
          '<h1>' + SP.esc(product.name[SP.lang]) + '</h1>' +
          '<div class="pdp__meta">' + SP.stars(product.rating) +
            '<span>' + SP.t('p.reviews', { n: product.reviews }) + '</span>' +
            '<span>·</span><span>' + SP.esc(product.brand) + '</span>' +
            (product.stock > 0 && product.stock <= 8 ? '<span class="pdp__stock">· ' + SP.t('p.left', { n: product.stock }) + '</span>' : '') +
          '</div>' +
          '<div class="pdp__price" id="pdp-price">' + priceBlock() + '</div>' +
          '<p class="pdp__desc">' + SP.esc(product.description[SP.lang]) + '</p>' +
          (product.colors && product.colors.length > 1 ? '<div class="option-group"><div class="option-group__label">' + SP.t('pdp.color') +
            ' <span>' + SP.esc(product.colors.filter(function (c) { return c.id === state.color; }).map(function (c) { return c[SP.lang]; })[0] || '') + '</span></div>' +
            '<div class="swatches">' + product.colors.map(function (c) {
              return '<button class="swatch" type="button" data-color="' + c.id + '" aria-pressed="' + (c.id === state.color) + '">' +
                '<i style="background:' + c.hex + '"></i>' + SP.esc(c[SP.lang]) + '</button>';
            }).join('') + '</div></div>' : '') +
          (product.variants && product.variants.length > 1 ? '<div class="option-group"><div class="option-group__label">' + SP.t('pdp.variant') + '</div>' +
            '<div class="pill-options">' + product.variants.map(function (v) {
              return '<button class="pill-option" type="button" data-variant="' + v.id + '" aria-pressed="' + (v.id === state.variant) + '">' +
                SP.esc(v[SP.lang]) + '</button>';
            }).join('') + '</div></div>' : '') +
          '<div class="buy-row">' +
            '<div class="qty">' +
              '<button type="button" data-qty="-1" aria-label="-">' + icon('i-minus') + '</button>' +
              '<input id="pdp-qty" type="number" min="1" max="99" value="' + state.qty + '" aria-label="' + SP.t('pdp.qty') + '">' +
              '<button type="button" data-qty="1" aria-label="+">' + icon('i-plus') + '</button>' +
            '</div>' +
            '<button class="btn btn--primary" type="button" id="pdp-add">' + icon('i-cart') + SP.t('pdp.add') + '</button>' +
            '<button class="btn btn--ghost" type="button" id="pdp-buy">' + SP.t('pdp.buy') + '</button>' +
          '</div>' +
          '<div class="pdp__notes">' +
            '<div class="pdp__note">' + icon('i-check') + SP.t('pdp.note1') + '</div>' +
            '<div class="pdp__note">' + icon('i-shield') + SP.t('pdp.note2') + '</div>' +
            '<div class="pdp__note">' + icon('i-return') + SP.t('pdp.note3') + '</div>' +
          '</div>' +
        '</div>';
      paintSpecs();
      paintRelated();
    }

    function paintSpecs() {
      var specsEl = $('#pdp-specs');
      if (!specsEl) return;
      specsEl.innerHTML = '<h2>' + SP.t('pdp.specs') + '</h2><table><tbody>' +
        product.specs.map(function (s) {
          return '<tr><th scope="row">' + SP.esc(s.k[SP.lang]) + '</th><td>' + SP.esc(s.v[SP.lang]) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function paintRelated() {
      var relEl = $('#pdp-related');
      if (!relEl) return;
      var related = catalog.products.filter(function (p) {
        return p.category === product.category && p.id !== product.id;
      }).slice(0, 4);
      if (!related.length) {
        related = catalog.products.filter(function (p) { return p.id !== product.id; }).slice(0, 4);
      }
      relEl.innerHTML = related.map(function (p) { return SP.productCard(p, catalog); }).join('');
    }

    function addToCart() {
      SP.cart.add(product.id, { color: state.color, variant: state.variant, qty: state.qty });
      SP.toast(SP.t('toast.added'));
    }

    root.addEventListener('click', function (event) {
      var thumb = event.target.closest('[data-image]');
      if (thumb) {
        state.image = Number(thumb.getAttribute('data-image'));
        $('#pdp-main-image').src = product.images[state.image];
        $$('.thumb', root).forEach(function (t) { t.setAttribute('aria-selected', String(Number(t.getAttribute('data-image')) === state.image)); });
        return;
      }
      var colorBtn = event.target.closest('[data-color]');
      if (colorBtn) {
        state.color = colorBtn.getAttribute('data-color');
        $$('[data-color]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-color') === state.color)); });
        paint();
        return;
      }
      var variantBtn = event.target.closest('[data-variant]');
      if (variantBtn) {
        state.variant = variantBtn.getAttribute('data-variant');
        $$('[data-variant]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-variant') === state.variant)); });
        $('#pdp-price').innerHTML = priceBlock();
        return;
      }
      var qtyBtn = event.target.closest('[data-qty]');
      if (qtyBtn) {
        state.qty = Math.max(1, Math.min(99, state.qty + Number(qtyBtn.getAttribute('data-qty'))));
        $('#pdp-qty').value = state.qty;
        return;
      }
      if (event.target.closest('#pdp-add')) { addToCart(); return; }
      if (event.target.closest('#pdp-buy')) { addToCart(); location.href = 'checkout.html'; }
    });

    root.addEventListener('change', function (event) {
      if (event.target.id === 'pdp-qty') {
        state.qty = Math.max(1, Math.min(99, parseInt(event.target.value, 10) || 1));
        event.target.value = state.qty;
      }
    });

    paint();
    document.addEventListener('shoppro:lang', paint);
  }

  /* ------------------------------------------------------------------- cart */
  function initCart(catalog) {
    var root = $('#cart-root');
    if (!root) return;
    var discountRate = 0;

    function render() {
      var lines = SP.cart.detailed(catalog);
      var summaryEl = $('#cart-summary');

      if (!lines.length) {
        root.innerHTML = '<div class="empty"><h3>' + SP.t('cart.empty') + '</h3><p>' + SP.t('cart.emptySub') + '</p>' +
          '<a class="btn btn--primary" href="shop.html">' + SP.t('cart.continue') + '</a></div>';
        if (summaryEl) summaryEl.hidden = true;
        return;
      }
      if (summaryEl) summaryEl.hidden = false;

      root.innerHTML = '<div class="cart-list">' + lines.map(function (line) {
        var opts = [line.color ? line.color[SP.lang] : '', line.variant ? line.variant[SP.lang] : ''].filter(Boolean).join(' · ');
        return '<article class="cart-item">' +
          '<a class="cart-item__media" href="product.html?id=' + line.product.id + '"><img src="' + line.product.images[0] + '" alt="' + SP.esc(line.product.name[SP.lang]) + '" width="800" height="600"></a>' +
          '<div>' +
            '<div class="cart-item__name"><a href="product.html?id=' + line.product.id + '">' + SP.esc(line.product.name[SP.lang]) + '</a></div>' +
            (opts ? '<div class="cart-item__opts">' + SP.esc(opts) + '</div>' : '') +
            '<div class="cart-item__controls">' +
              '<div class="qty qty--sm">' +
                '<button type="button" data-line="' + SP.esc(line.key) + '" data-step="-1" aria-label="-">' + icon('i-minus') + '</button>' +
                '<input type="number" min="1" max="99" value="' + line.item.qty + '" data-line-input="' + SP.esc(line.key) + '" aria-label="' + SP.t('pdp.qty') + '">' +
                '<button type="button" data-line="' + SP.esc(line.key) + '" data-step="1" aria-label="+">' + icon('i-plus') + '</button>' +
              '</div>' +
              '<button class="remove-btn" type="button" data-remove="' + SP.esc(line.key) + '">' + icon('i-trash') + SP.t('cart.remove') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="cart-item__price"><span class="num">' + SP.money(line.line) + '</span><small>' + SP.money(line.unit) + ' × ' + line.item.qty + '</small></div>' +
        '</article>';
      }).join('') + '</div>';

      paintSummary(lines);
    }

    function paintSummary(lines) {
      var totals = SP.cart.totals(lines, discountRate);
      var itemsEl = $('#summary-items');
      var sumEl = $('#summary-body');
      if (itemsEl) itemsEl.textContent = SP.t('cart.items', { n: SP.cart.count() });
      if (!sumEl) return;
      sumEl.innerHTML =
        '<div class="summary__row"><span>' + SP.t('cart.subtotal') + '</span><span class="num">' + SP.money(totals.subtotal) + '</span></div>' +
        (totals.discount ? '<div class="summary__row"><span>' + SP.t('cart.discount') + '</span><span class="num">-' + SP.money(totals.discount) + '</span></div>' : '') +
        '<div class="summary__row"><span>' + SP.t('cart.shipping') + '</span><span class="num">' + (totals.shipping ? SP.money(totals.shipping) : SP.t('cart.free')) + '</span></div>' +
        '<div class="summary__row summary__row--total"><span>' + SP.t('cart.total') + '</span><span class="num">' + SP.money(totals.total) + '</span></div>';
    }

    root.addEventListener('click', function (event) {
      var stepBtn = event.target.closest('[data-step]');
      if (stepBtn) {
        var key = stepBtn.getAttribute('data-line');
        var step = Number(stepBtn.getAttribute('data-step'));
        var line = SP.cart.items().filter(function (i) { return SP.cart.key(i) === key; })[0];
        if (line) { SP.cart.setQty(key, line.qty + step); render(); }
        return;
      }
      var removeBtn = event.target.closest('[data-remove]');
      if (removeBtn) {
        SP.cart.remove(removeBtn.getAttribute('data-remove'));
        SP.toast(SP.t('toast.removed'));
        render();
      }
    });

    root.addEventListener('change', function (event) {
      var input = event.target.closest('[data-line-input]');
      if (input) { SP.cart.setQty(input.getAttribute('data-line-input'), input.value); render(); }
    });

    var couponBtn = $('#coupon-apply');
    if (couponBtn) {
      couponBtn.addEventListener('click', function () {
        var input = $('#coupon-input');
        var msg = $('#coupon-msg');
        var code = (input.value || '').trim().toUpperCase();
        if (code === 'SHOP10') {
          discountRate = 0.1;
          if (msg) { msg.textContent = SP.t('cart.couponOk'); msg.hidden = false; msg.className = 'coupon-msg ok'; }
        } else {
          discountRate = 0;
          if (msg) { msg.textContent = SP.t('cart.couponBad'); msg.hidden = false; msg.className = 'coupon-msg bad'; }
        }
        render();
      });
    }

    render();
    document.addEventListener('shoppro:lang', render);
  }

  /* --------------------------------------------------------------- checkout */
  function initCheckout(catalog) {
    var root = $('#checkout-root');
    if (!root) return;
    var govSelect = $('#co-city');

    if (govSelect) {
      govSelect.innerHTML = '<option value="">' + SP.t('co.chooseCity') + '</option>' +
        GOVS.map(function (g) {
          return '<option value="' + g[0] + '">' + (SP.lang === 'ar' ? g[1] : g[2]) + '</option>';
        }).join('');
    }

    function renderSummary() {
      var lines = SP.cart.detailed(catalog);
      var totals = SP.cart.totals(lines, 0);
      var linesEl = $('#co-lines');
      var totalsEl = $('#co-totals');
      if (!lines.length) {
        root.innerHTML = '<div class="empty"><h3>' + SP.t('cart.empty') + '</h3><p>' + SP.t('co.empty') + '</p>' +
          '<a class="btn btn--primary" href="shop.html">' + SP.t('cart.continue') + '</a></div>';
        var aside = $('#checkout-aside');
        if (aside) aside.hidden = true;
        return;
      }
      if (linesEl) {
        linesEl.innerHTML = lines.map(function (line) {
          return '<div class="order-line">' +
            '<img src="' + line.product.images[0] + '" alt="" width="800" height="600">' +
            '<div class="order-line__text"><strong>' + SP.esc(line.product.name[SP.lang]) + '</strong>' +
              '<span>' + [line.color ? line.color[SP.lang] : '', line.variant ? line.variant[SP.lang] : '', '× ' + line.item.qty].filter(Boolean).join(' · ') + '</span></div>' +
            '<b class="num">' + SP.money(line.line) + '</b></div>';
        }).join('');
      }
      if (totalsEl) {
        totalsEl.innerHTML =
          '<div class="summary__row"><span>' + SP.t('cart.subtotal') + '</span><span class="num">' + SP.money(totals.subtotal) + '</span></div>' +
          '<div class="summary__row"><span>' + SP.t('cart.shipping') + '</span><span class="num">' + (totals.shipping ? SP.money(totals.shipping) : SP.t('cart.free')) + '</span></div>' +
          '<div class="summary__row summary__row--total"><span>' + SP.t('cart.total') + '</span><span class="num">' + SP.money(totals.total) + '</span></div>';
      }
    }

    function setError(fieldName, show) {
      var field = $('[data-field="' + fieldName + '"]');
      if (field) field.setAttribute('data-invalid', show ? 'true' : 'false');
    }

    function validate(data) {
      var ok = true;
      var nameOk = data.name.trim().length >= 3;
      setError('name', !nameOk); if (!nameOk) ok = false;
      var phoneOk = /^(\+?20)?0?1[0125]\d{8}$/.test(data.phone.replace(/[\s-]/g, ''));
      setError('phone', !phoneOk); if (!phoneOk) ok = false;
      var emailOk = !data.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email);
      setError('email', !emailOk); if (!emailOk) ok = false;
      var cityOk = !!data.city;
      setError('city', !cityOk); if (!cityOk) ok = false;
      var addrOk = data.address.trim().length >= 10;
      setError('address', !addrOk); if (!addrOk) ok = false;
      return ok;
    }

    var form = $('#checkout-form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = {
          name: form.elements.name.value,
          phone: form.elements.phone.value,
          email: form.elements.email.value,
          city: form.elements.city.value,
          address: form.elements.address.value,
          notes: form.elements.notes.value,
          payment: (form.querySelector('input[name="payment"]:checked') || {}).value || 'cod'
        };
        if (!validate(data)) {
          var firstInvalid = $('.field[data-invalid="true"] input, .field[data-invalid="true"] select, .field[data-invalid="true"] textarea');
          if (firstInvalid) firstInvalid.focus();
          return;
        }
        var lines = SP.cart.detailed(catalog);
        if (!lines.length) return;
        var submitBtn = $('#co-submit');
        submitBtn.disabled = true;
        submitBtn.textContent = SP.t('co.placing');

        var payload = {
          customer: {
            name: data.name.trim(),
            phone: data.phone.replace(/[\s-]/g, ''),
            email: data.email.trim(),
            city: data.city,
            address: data.address.trim(),
            notes: data.notes.trim()
          },
          payment: data.payment,
          items: lines.map(function (l) {
            return { id: l.product.id, color: l.item.color, variant: l.item.variant, qty: l.item.qty };
          })
        };

        var waOrder = {
          reference: null,
          name: data.name.trim(),
          phone: data.phone.replace(/[\s-]/g, ''),
          city: data.city,
          address: data.address.trim(),
          items: lines.map(function (l) {
            return { name_ar: l.product.name.ar, name_en: l.product.name.en, qty: l.item.qty, price: l.product.price };
          }),
          total: SP.cart.totals(lines, 0).total,
          payment: data.payment
        };

        SP.api.createOrder(payload).then(function (res) {
          SP.cart.clear();
          showSuccess(res.reference, true, waOrder);
        }).catch(function (err) {
          submitBtn.disabled = false;
          submitBtn.textContent = SP.t('co.place');
          showFailure(err && err.message, waOrder);
        });
      });
    }

    function waLink(order) {
      var lines = ['طلب جديد من متجر Shop Pro'];
      lines.push('رقم الطلب: ' + (order.reference || ''));
      lines.push('الاسم: ' + (order.name || ''));
      lines.push('الموبايل: ' + (order.phone || ''));
      if (order.city) lines.push('المحافظة: ' + order.city);
      if (order.address) lines.push('العنوان: ' + order.address);
      if (order.items && order.items.length) {
        lines.push('المنتجات: ' + order.items.map(function (i) {
          return (i.name_ar || i.name_en || i.product_id) + ' × ' + i.qty;
        }).join('، '));
      }
      if (order.total != null) lines.push('الإجمالي: ' + Number(order.total).toLocaleString('en-US') + ' ج.م');
      lines.push('الدفع: ' + (order.payment === 'card' ? 'بطاقة' : 'الدفع عند الاستلام'));
      return 'https://wa.me/201064543543?text=' + encodeURIComponent(lines.join('\n'));
    }

    function showFailure(message, order) {
      var box = document.getElementById('co-failure');
      if (!box) {
        box = document.createElement('div');
        box.id = 'co-failure';
        box.className = 'empty';
        box.setAttribute('role', 'alert');
        box.style.textAlign = 'start';
        box.style.margin = '0 0 18px';
        var anchor = document.getElementById('checkout-form');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
        else if (document.querySelector('main')) document.querySelector('main').insertBefore(box, document.querySelector('main').firstChild);
        else document.body.appendChild(box);
      }
      box.hidden = false;
      box.innerHTML = '<h3>' + SP.t('co.failed.title') + '</h3>' +
        '<p>' + SP.t('co.failed.sub') + '</p>' +
        '<p class="muted" style="font-size:13px">' + SP.t('co.failed.cart') + '</p>' +
        (message ? '<p class="muted" style="font-size:12px" dir="ltr">' + SP.esc(message) + '</p>' : '') +
        '<a class="btn" style="background:#25d366;color:#05240f;border-color:#25d366" target="_blank" rel="noopener" href="' + waLink(order || {}) + '">' + SP.t('co.failed.wa') + '</a>';
      if (box.scrollIntoView) box.scrollIntoView({ block: 'center' });
    }

    function showSuccess(reference, recorded, order) {
      if (order) order.reference = reference;
      var total = SP.cart.totals([], 0).total;
      document.body.innerHTML = '';
      var wrap = document.createElement('div');
      wrap.className = 'wrap section';
      wrap.innerHTML = '<div class="success-card">' +
        '<div class="success-card__icon">' + icon('i-check') + '</div>' +
        '<h1>' + SP.t('co.ok.title') + '</h1>' +
        '<p>' + (recorded ? SP.t('co.ok.sub') : SP.t('co.ok.staticSub')) + '</p>' +
        '<div class="order-ref">' + SP.esc(reference) + '</div>' +
        '<p class="muted" style="margin-top:16px;font-size:13px">' + (recorded ? SP.t('co.ok.note') : SP.t('co.ok.staticNote')) + '</p>' +
        '<a class="btn" style="margin-top:14px;background:#25d366;color:#05240f;border-color:#25d366" target="_blank" rel="noopener" href="' + waLink(order || { reference: reference }) + '">' + SP.t('co.ok.wa') + '</a>' +
        '<p class="muted" style="margin-top:10px;font-size:12.5px">' + SP.t('co.ok.waNote') + '</p>' +
        '<a class="btn btn--primary" style="margin-top:6px" href="index.html">' + SP.t('co.ok.cta') + '</a>' +
        '</div>';
      document.body.appendChild(wrap);
    }

    renderSummary();
    document.addEventListener('shoppro:lang', function () {
      renderSummary();
      if (govSelect) {
        var current = govSelect.value;
        govSelect.innerHTML = '<option value="">' + SP.t('co.chooseCity') + '</option>' +
          GOVS.map(function (g) { return '<option value="' + g[0] + '">' + (SP.lang === 'ar' ? g[1] : g[2]) + '</option>'; }).join('');
        govSelect.value = current;
      }
    });
  }

  /* ---------------------------------------------------------------- contact */
  function initContact() {
    var form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var ok = true;
      setError('c-name', name.length < 2); if (name.length < 2) ok = false;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      setError('c-email', !emailOk); if (!emailOk) ok = false;
      setError('c-message', message.length < 10); if (message.length < 10) ok = false;
      if (!ok) return;
      var status = $('#contact-status');
      var subject = form.elements.subject ? form.elements.subject.value.trim() : '';
      var lines = ['رسالة من موقع Shop Pro', 'الاسم: ' + name, 'الإيميل: ' + email];
      if (subject) lines.push('الموضوع: ' + subject);
      lines.push('الرسالة: ' + message);
      if (status) { status.hidden = false; status.textContent = SP.t('contact.sent'); }
      window.open('https://wa.me/201064543543?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      form.reset();
    });

    function setError(fieldName, show) {
      var field = $('[data-field="' + fieldName + '"]');
      if (field) field.setAttribute('data-invalid', show ? 'true' : 'false');
    }
  }

  /* ------------------------------------------------------------------- boot */
  function boot() {
    SP.initHeader();
    SP.applyI18n();
    var page = document.body.getAttribute('data-page');
    SP.catalog().then(function (catalog) {
      if (page === 'home') initHome(catalog);
      if (page === 'shop') initShop(catalog);
      if (page === 'product') initProduct(catalog);
      if (page === 'cart') initCart(catalog);
      if (page === 'checkout') initCheckout(catalog);
      if (page === 'contact') initContact();
      SP.applyI18n();
    }).catch(function (err) {
      console.error('catalogue failed to load', err);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
