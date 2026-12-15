(function () {
  'use strict';
  var form = document.getElementById('track-form');
  if (!form) return;
  var out = document.getElementById('track-result');
  var btn = document.getElementById('tr-submit');
  var last = null;

  function t(key) { return (window.SP && SP.t) ? SP.t(key) : key; }
  function digits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }
  function money(n) { return Number(n || 0).toLocaleString('en-US') + ' ج.م'; }
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString((window.SP && SP.lang === 'en') ? 'en-GB' : 'ar-EG', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (e) { return String(iso || ''); }
  }
  function statusLabel(s) { return t('status.' + s); }
  function statusColor(s) {
    return { new: '#5b8cff', confirmed: '#3ecf8e', shipped: '#ffc861', delivered: '#25d366', cancelled: '#ff6b7a' }[s] || '#8a93a8';
  }
  function localOrder(ref, phone) {
    try {
      var st = JSON.parse(localStorage.getItem('shoppro.admin.v1') || 'null');
      if (!st || !Array.isArray(st.orders)) return null;
      for (var i = 0; i < st.orders.length; i++) {
        var o = st.orders[i];
        if (String(o.reference || '').toUpperCase() === ref && digits(o.phone) === phone) return o;
      }
    } catch (e) {}
    return null;
  }
  function note(html) {
    out.hidden = false;
    out.innerHTML = '<div class="form-card" style="margin-top:22px">' + html + '</div>';
  }
  function render(order, source) {
    var items = (order.items || []).map(function (i) {
      var nm = (window.SP && SP.lang === 'en') ? (i.name_en || i.name_ar || i.name || i.product_id) : (i.name_ar || i.name || i.product_id);
      return '<li style="display:flex;justify-content:space-between;gap:12px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)">' +
        '<span>' + (window.SP && SP.esc ? SP.esc(nm) : nm) + ' × ' + i.qty + '</span>' +
        '<span class="num" dir="ltr">' + money(i.price) + '</span></li>';
    }).join('');
    note(
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">' +
        '<div><span class="muted" style="font-size:12px">' + t('track.ref') + '</span><div class="num strong" dir="ltr" style="font-size:18px">' + (window.SP && SP.esc ? SP.esc(order.reference) : order.reference) + '</div></div>' +
        '<span style="padding:6px 14px;border-radius:999px;font-weight:700;font-size:13px;color:' + statusColor(order.status) + ';border:1px solid ' + statusColor(order.status) + '55;background:' + statusColor(order.status) + '1a">' + statusLabel(order.status) + '</span>' +
      '</div>' +
      '<p class="muted" style="margin:10px 0 4px;font-size:13px">' + t('track.date') + ': ' + fmtDate(order.created_at) + '</p>' +
      '<ul style="list-style:none;padding:0;margin:14px 0 0">' + items + '</ul>' +
      '<div style="display:flex;justify-content:space-between;margin-top:14px;font-weight:700"><span>' + t('track.total') + '</span><span class="num" dir="ltr">' + money(order.total) + '</span></div>' +
      '<p class="muted" style="margin-top:12px;font-size:12.5px">' + (source === 'server' ? t('track.serverNote') : t('track.staticNote')) + '</p>'
    );
  }
  function submit() {
    var ref = String(form.elements.reference.value || '').trim().toUpperCase();
    var phone = digits(form.elements.phone.value);
    out.hidden = true;
    if (!ref || phone.length < 8) { note('<p style="color:#ffc861;margin:0">' + t('track.invalid') + '</p>'); return; }
    btn.disabled = true; btn.textContent = t('track.loading');
    var finish = function (order, source) {
      btn.disabled = false; btn.textContent = t('track.submit');
      if (!order) { note('<p style="margin:0">' + t('track.notfound') + '</p><p class="muted" style="margin:8px 0 0;font-size:13px">' + t('track.notfoundHint') + '</p>'); return; }
      last = { order: order, source: source };
      render(order, source);
    };
    fetch('api/orders/' + encodeURIComponent(ref)).then(function (r) {
      if (!r.ok) throw new Error('not found');
      return r.json();
    }).then(function (data) {
      var order = data.order || data;
      var storedPhone = digits(order.customer_phone || order.phone || (order.customer && order.customer.phone));
      if (storedPhone && storedPhone !== phone) return finish(null, 'server');
      finish(order, 'server');
    }).catch(function () {
      finish(localOrder(ref, phone), 'static');
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
  document.addEventListener('shoppro:lang', function () { if (last) render(last.order, last.source); });
})();
