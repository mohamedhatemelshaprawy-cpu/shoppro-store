/* Shop Pro admin dashboard — talks to the JSON API in server/server.js */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var money = function (n) { return 'EGP ' + Number(n).toLocaleString('en-US'); };
  var OPEN = ['new', 'confirmed', 'shipped'];
  var FINISHED = ['delivered', 'cancelled'];
  var STATUS_LABEL = {
    new: 'new', confirmed: 'confirmed', shipped: 'shipped',
    delivered: 'delivered', cancelled: 'cancelled'
  };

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

  function imageSrc(product) {
    var src = (product.images && product.images[0]) || '';
    if (!src) return '../assets/img/hero.svg';
    return /^(https?:|data:|\/)/.test(src) ? src : '../' + src;
  }

  function showDashboard(signedIn) {
    $('#login-screen').hidden = signedIn;
    $('#dashboard').hidden = !signedIn;
    if (!signedIn) return;
    $('#who').textContent = 'Signed in';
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
        '<div class="stat accent"><span>Open orders</span><strong class="num">' + s.newOrders + '</strong></div>' +
        '<div class="stat"><span>All orders</span><strong class="num">' + s.orders + '</strong></div>' +
        '<div class="stat"><span>Revenue (EGP)</span><strong class="num">' + Number(s.revenue).toLocaleString('en-US') + '</strong></div>' +
        '<div class="stat"><span>Units in stock</span><strong class="num">' + s.units + '</strong></div>';
    }).catch(function (err) { toast(err.message); });
  }

  function loadCategories() {
    api('/api/catalog').then(function (data) {
      var select = $('#category-select');
      var current = select.value;
      select.innerHTML = '<option value="">Choose a category</option>' +
        data.categories.map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(c.name.en) + ' / ' + esc(c.name.ar) + '</option>';
        }).join('');
      if (current) select.value = current;
    }).catch(function () { /* the storefront is the same data; a failure shows up there too */ });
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
      return esc(i.name_en || i.product_id) + ' × ' + i.qty;
    }).join('<br>');
    var waTag = o.wa_sent
      ? '<span class="wa-tag wa-tag--sent">Sent</span>'
      : '<span class="wa-tag wa-tag--pending">Not sent yet</span>';
    var cancelBtn = OPEN.indexOf(o.status) !== -1
      ? '<button class="small danger" type="button" data-cancel="' + o.id + '">Reject</button>'
      : '';
    return '<tr>' +
      '<td class="strong num">' + esc(o.reference) + '</td>' +
      '<td><div class="strong">' + esc(o.name) + '</div><div class="muted num">' + esc(o.phone) + '</div>' +
        '<div class="muted">' + esc(o.city || '') + '</div></td>' +
      '<td class="items">' + items + '</td>' +
      '<td class="strong num">' + money(o.total) + '</td>' +
      '<td>' + (o.payment === 'card' ? 'Card' : 'Cash on delivery') + '</td>' +
      '<td class="muted">' + new Date(o.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) + '</td>' +
      '<td><span class="pill ' + esc(o.status) + '">' + esc(STATUS_LABEL[o.status] || o.status) + '</span>' +
        '<select data-order="' + o.id + '" class="status-select">' +
          ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(function (s) {
            return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + s + '</option>';
          }).join('') +
        '</select></td>' +
      '<td><div class="row-actions">' + cancelBtn +
        '<a class="wa-btn" data-wa="' + o.id + '" target="_blank" rel="noopener" href="' + waLink(o) + '">WhatsApp</a>' +
        '<button class="small ghost danger-text" type="button" data-delete-order="' + o.id + '" data-ref="' + esc(o.reference) + '">Delete</button>' +
        '</div><div class="wa-row">' + waTag + '</div></td>' +
    '</tr>';
  }

  function loadOrders() {
    api('/api/admin/orders').then(function (data) {
      var open = data.orders.filter(function (o) { return OPEN.indexOf(o.status) !== -1; });
      var done = data.orders.filter(function (o) { return FINISHED.indexOf(o.status) !== -1; });

      var openBody = $('#open-orders-body');
      openBody.innerHTML = open.length
        ? open.map(orderRow).join('')
        : '<tr class="empty-row"><td colspan="8">No open orders. New orders land here.</td></tr>';

      var doneBody = $('#finished-orders-body');
      doneBody.innerHTML = done.length
        ? done.map(orderRow).join('')
        : '<tr class="empty-row"><td colspan="8">Nothing finished yet. Delivered and cancelled orders move here.</td></tr>';
    }).catch(function (err) { toast(err.message); });
  }

  function loadProducts() {
    api('/api/admin/products').then(function (data) {
      $('#products-count').textContent = data.products.length + ' products';
      $('#products-body').innerHTML = data.products.map(function (p) {
        var low = p.stock <= 5;
        return '<tr data-product="' + esc(p.id) + '">' +
          '<td class="thumb-cell"><img class="thumb" src="' + imageSrc(p) + '" alt="" loading="lazy"></td>' +
          '<td class="strong">' + esc(p.name.en) + '<div class="muted" style="font-size:12px">' + esc(p.brand) + '</div></td>' +
          '<td class="muted">' + esc(p.category) + '</td>' +
          '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.price + '" data-price></td>' +
          '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.stock + '" data-stock' +
            (low ? ' style="border-color:#ffc861"' : '') + '></td>' +
          '<td><div class="row-actions"><button class="small" type="button" data-save>Save</button>' +
            '<button class="small ghost danger-text" type="button" data-delete-product="' + esc(p.id) + '" data-name="' + esc(p.name.en) + '">Delete</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
    }).catch(function (err) { toast(err.message); });
  }

  /* ------------------------------------------------------------ add product */
  var previewData = null;

  $('#add-product').elements.image.addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    var box = $('#image-preview');
    previewData = null;
    if (!file) { box.hidden = true; box.innerHTML = ''; return; }
    if (file.size > 3 * 1024 * 1024) {
      showAddError('That photo is ' + Math.round(file.size / 1024 / 1024) + ' MB. Pick one under 3 MB.');
      event.target.value = '';
      box.hidden = true;
      return;
    }
    showAddError('');
    var reader = new FileReader();
    reader.onload = function () {
      previewData = String(reader.result);
      box.innerHTML = '<img src="' + previewData + '" alt="Chosen photo preview">';
      box.hidden = false;
    };
    reader.readAsDataURL(file);
  });

  function showAddError(message) {
    var el = $('#add-error');
    el.textContent = message || '';
    el.hidden = !message;
  }

  $('#add-product').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.target;
    var btn = $('#add-submit');
    showAddError('');
    if (!previewData) { showAddError('Choose a photo for the product first.'); return; }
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
    btn.textContent = 'Saving…';
    api('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) })
      .then(function (res) {
        toast('Added ' + res.product.name.en);
        form.reset();
        previewData = null;
        $('#image-preview').hidden = true;
        $('#image-preview').innerHTML = '';
        loadProducts();
        loadStats();
      })
      .catch(function (err) { showAddError(err.message); })
      .then(function () { btn.disabled = false; btn.textContent = 'Add product'; });
  });

  /* -------------------------------------------------------------- listeners */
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
    if (status === 'cancelled' && !window.confirm('Reject this order? It moves to finished orders and the stock goes back to the shelf.')) {
      loadOrders();
      return;
    }
    api('/api/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status: status }) })
      .then(function (res) {
        toast(res.stockRestored ? 'Order ' + status + ' — stock returned' : 'Order updated to ' + status);
        loadOrders();
        loadStats();
        loadProducts();
      }).catch(function (err) { toast(err.message); loadOrders(); });
  });

  document.addEventListener('click', function (event) {
    var cancel = event.target.closest('[data-cancel]');
    if (cancel) {
      var id = cancel.getAttribute('data-cancel');
      if (!window.confirm('Reject this order? It moves to finished orders and the stock goes back to the shelf.')) return;
      cancel.disabled = true;
      api('/api/admin/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled' }) })
        .then(function () { toast('Order rejected — stock returned'); loadOrders(); loadStats(); loadProducts(); })
        .catch(function (err) { toast(err.message); cancel.disabled = false; });
      return;
    }

    var delOrder = event.target.closest('[data-delete-order]');
    if (delOrder) {
      var orderId = delOrder.getAttribute('data-delete-order');
      var ref = delOrder.getAttribute('data-ref');
      if (!window.confirm('Delete order ' + ref + ' for good? This cannot be undone. Stock is returned only if the order was still open.')) return;
      delOrder.disabled = true;
      api('/api/admin/orders/' + orderId, { method: 'DELETE' })
        .then(function (res) {
          toast('Order ' + ref + ' deleted' + (res.stockRestored ? ' — stock returned' : ''));
          loadOrders(); loadStats(); loadProducts();
        })
        .catch(function (err) { toast(err.message); delOrder.disabled = false; });
      return;
    }

    var delProduct = event.target.closest('[data-delete-product]');
    if (delProduct) {
      var pid = delProduct.getAttribute('data-delete-product');
      var pname = delProduct.getAttribute('data-name');
      if (!window.confirm('Delete "' + pname + '" from the store? This cannot be undone.')) return;
      delProduct.disabled = true;
      api('/api/admin/products/' + pid, { method: 'DELETE' })
        .then(function () { toast('Deleted ' + pname); loadProducts(); loadStats(); })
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
        .then(function (res) { toast('Saved ' + res.product.name.en); save.disabled = false; loadProducts(); loadStats(); })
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

  api('/api/admin/session').then(function (res) {
    showDashboard(!!res.signedIn);
  }).catch(function () {
    showDashboard(false);
  });
})();
