/* Shop Pro admin dashboard — talks to the JSON API in server/server.js */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var money = function (n) { return 'EGP ' + Number(n).toLocaleString('en-US'); };

  function api(path, options) {
    var opts = options || {};
    var headers = opts.body ? { 'content-type': 'application/json' } : { accept: 'application/json' };
    return fetch(path, Object.assign({}, opts, { headers: headers }))
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || 'Request failed');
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
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function showDashboard(signedIn, user) {
    $('#login-screen').hidden = signedIn;
    $('#dashboard').hidden = !signedIn;
    if (!signedIn) return;
    $('#who').textContent = user ? 'Signed in as ' + user : '';
    loadAll();
  }

  function loadAll() {
    api('/api/admin/stats').then(function (s) {
      $('#stats').innerHTML =
        '<div class="stat accent"><span>Orders</span><strong class="num">' + s.orders + '</strong></div>' +
        '<div class="stat"><span>Revenue (EGP)</span><strong class="num">' + Number(s.revenue).toLocaleString('en-US') + '</strong></div>' +
        '<div class="stat"><span>New orders</span><strong class="num">' + s.newOrders + '</strong></div>' +
        '<div class="stat"><span>Units in stock</span><strong class="num">' + s.units + '</strong></div>';
    }).catch(function (err) { toast(err.message); });

    loadOrders();
    loadProducts();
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

  function waCell(o) {
    var tag = o.wa_sent
      ? '<span class="wa-tag wa-tag--sent">Sent</span>'
      : '<span class="wa-tag wa-tag--pending">Not sent yet</span>';
    return '<div class="wa-row">' + tag +
      '<a class="wa-btn" data-wa="' + o.id + '" target="_blank" rel="noopener" href="' + waLink(o) + '">Send on WhatsApp</a></div>';
  }

  function loadOrders() {
    api('/api/admin/orders').then(function (data) {
      $('#orders-count').textContent = data.count + ' total';
      var body = $('#orders-body');
      if (!data.orders.length) {
        body.innerHTML = '<tr class="empty-row"><td colspan="7">No orders yet. Place one from the storefront to see it here.</td></tr>';
        return;
      }
      body.innerHTML = data.orders.map(function (o) {
        var items = o.items.map(function (i) {
          return (i.name_en || i.product_id) + ' × ' + i.qty;
        }).join('<br>');
        return '<tr>' +
          '<td class="strong num">' + o.reference + '</td>' +
          '<td><div class="strong">' + o.name + '</div><div class="muted num">' + o.phone + '</div>' +
            '<div class="muted">' + (o.city || '') + '</div></td>' +
          '<td class="items">' + items + '</td>' +
          '<td class="strong num">' + money(o.total) + '</td>' +
          '<td>' + (o.payment === 'card' ? 'Card' : 'Cash on delivery') + '</td>' +
          '<td class="muted">' + new Date(o.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) + '</td>' +
          '<td><span class="pill ' + o.status + '">' + o.status + '</span><br>' +
            '<select data-order="' + o.id + '" style="margin-top:6px;width:120px;padding:5px 8px;font-size:12.5px">' +
              ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + s + '</option>';
              }).join('') +
            '</select>' + waCell(o) + '</td>' +
        '</tr>';
      }).join('');
    }).catch(function (err) { toast(err.message); });
  }

  function loadProducts() {
    api('/api/admin/products').then(function (data) {
      $('#products-body').innerHTML = data.products.map(function (p) {
        var low = p.stock <= 5;
        return '<tr data-product="' + p.id + '">' +
          '<td class="strong">' + p.name.en + '<div class="muted" style="font-size:12px">' + p.brand + '</div></td>' +
          '<td class="muted">' + p.category + '</td>' +
          '<td><input class="row-input num" type="number" min="0" step="100" value="' + p.price + '" data-price></td>' +
          '<td><input class="row-input num" type="number" min="0" step="1" value="' + p.stock + '" data-stock' +
            (low ? ' style="border-color:#ffc861"' : '') + '></td>' +
          '<td><button class="small" type="button" data-save>Save</button></td>' +
        '</tr>';
      }).join('');
    }).catch(function (err) { toast(err.message); });
  }

  /* ------------------------------------------------------------- listeners */
  $('#login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var error = $('#login-error');
    error.hidden = true;
    api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        username: $('#username').value,
        password: $('#password').value
      })
    }).then(function (res) {
      showDashboard(true, res.user);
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
    api('/api/admin/orders/' + select.getAttribute('data-order'), {
      method: 'PATCH',
      body: JSON.stringify({ status: select.value })
    }).then(function () {
      toast('Order updated to ' + select.value);
      loadOrders();
      loadAll();
    }).catch(function (err) { toast(err.message); });
  });

  document.addEventListener('click', function (event) {
    var link = event.target.closest('[data-wa]');
    if (!link) return;
    api('/api/admin/orders/' + link.getAttribute('data-wa'), {
      method: 'PATCH',
      body: JSON.stringify({ wa_sent: true })
    }).then(function () { setTimeout(loadOrders, 400); }).catch(function (err) { toast(err.message); });
  });

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-save]');
    if (!btn) return;
    var row = btn.closest('[data-product]');
    var id = row.getAttribute('data-product');
    var payload = {
      price: row.querySelector('[data-price]').value,
      stock: row.querySelector('[data-stock]').value
    };
    btn.disabled = true;
    api('/api/admin/products/' + id, { method: 'PATCH', body: JSON.stringify(payload) })
      .then(function (res) {
        toast('Saved ' + res.product.name.en);
        btn.disabled = false;
        loadProducts();
        loadAll();
      })
      .catch(function (err) { toast(err.message); btn.disabled = false; });
  });

  api('/api/admin/session').then(function (res) {
    showDashboard(res.signedIn, res.user);
  }).catch(function () {
    showDashboard(false);
  });
})();
