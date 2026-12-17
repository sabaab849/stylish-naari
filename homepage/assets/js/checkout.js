/* Stylissh Naari — checkout page (client brief, Dec 2026).
   This file is the screen: it shows the bag, collects and checks the form, and asks checkout-service.js for everything else
   (prices, rules, the hand-off). It owns no cart data: lines are read from the bag (window.SNBag, bag.js) every time something
   changes, so the drawer, other tabs and this page can never disagree.
   Guest checkout only. Nothing sensitive is ever held: no card or UPI details exist on this page; the contact and address
   fields are kept in sessionStorage (this tab only) so a reload doesn't lose them, and are cleared on leaving for payment.
   The final button never shows a success screen: it either redirects to the payment page the service returns, or says
   plainly that nothing was ordered (checkout not connected, an item unavailable, a network problem). */
(function () {
  'use strict';
  var svc = window.SNCheckoutService, bag = window.SNBag;
  if (!svc || !bag) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var form = $('[data-co-form]');
  if (!form) return;

  var els = {
    loading: $('[data-co-loading]'), empty: $('[data-co-empty]'), error: $('[data-co-error]'), layout: $('[data-co-layout]'),
    lines: $('[data-co-lines]'), totals: $('[data-co-totals]'), coupon: $('[data-co-coupon]'),
    summary: $('[data-co-summary]'), toggle: $('[data-co-summary-toggle]'), toggleText: $('[data-co-toggle-text]'), toggleTotal: $('[data-co-toggle-total]'),
    delivery: $('[data-co-delivery]'), payment: $('[data-co-payment]'), state: $('[data-co-state]'),
    submit: $('[data-co-submit]'), status: $('[data-co-status]'), samePhone: $('[data-co-samephone]'),
    back: $('[data-co-back]'), editBag: $('[data-co-edit-bag]'),
  };

  var S = { lines: [], cfg: null, coupon: null, couponMsg: null, couponBusy: false, deliveryId: null, paymentId: 'upi', cart: null, busy: false };
  var DRAFT = 'sn-checkout-draft';

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var money = svc.money;

  /* ─── Where "back" goes ─────────────────────────────── */
  var from = '/sarees';
  try { var f = sessionStorage.getItem('sn-from'); if (f && f.charAt(0) === '/' && !/^\/checkout/.test(f)) from = f; } catch (e) { /* default */ }
  if (els.back) els.back.href = from;
  if (els.editBag) {
    var u = new URL(from, location.origin); u.searchParams.set('bag', 'open');
    els.editBag.href = u.pathname + u.search + u.hash; // the bag drawer opens on arrival (bag.js)
  }

  /* ─── Screens ───────────────────────────────────────── */
  function screen(name) {
    els.loading.hidden = name !== 'loading'; els.empty.hidden = name !== 'empty';
    els.error.hidden = name !== 'error'; els.layout.hidden = name !== 'layout';
  }

  /* ─── Delivery and payment options ──────────────────── */
  var LOGO = { UPI: ['upi.svg', 176, 52], Visa: ['visa.svg', 1000, 324], Mastercard: ['mastercard.svg', 152, 94], RuPay: ['rupay.svg', 300, 67] }; // as render/pdp.mjs → PAY_LOGOS
  var BANK = '<svg class="pay-methods__bank" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9.5 12 4l9 5.5M3.5 9.5h17v2h-17zM5.5 11.5v6.5M9.5 11.5v6.5M14.5 11.5v6.5M18.5 11.5v6.5M4.5 18h15v2h-15z"/></svg>';
  function logos(list) {
    return '<ul class="pay-methods" aria-hidden="true">' + list.map(function (n) {
      var l = LOGO[n];
      return l ? '<li><img class="pay-methods__logo pay-methods__logo--' + l[0].replace('.svg', '') + '" src="/assets/images/payments/' + l[0] + '" alt="" width="' + l[1] + '" height="' + l[2] + '" loading="lazy" decoding="async"></li>'
        : /bank/i.test(n) ? '<li class="pay-methods__text">' + BANK + '</li>' // icon only: the row's own label already says "Net banking"
        : '<li class="pay-methods__text">' + esc(n) + '</li>';
    }).join('') + '</ul>';
  }
  function option(name, o, checked, aside) {
    return '<label class="co-option"><input type="radio" name="' + name + '" value="' + esc(o.id) + '"' + (checked ? ' checked' : '') + '>' +
      '<span class="co-option__radio" aria-hidden="true"></span>' +
      '<span class="co-option__main"><span class="co-option__label">' + esc(o.label) + '</span>' + (o.note ? '<span class="co-option__note">' + esc(o.note) + '</span>' : '') + '</span>' +
      (aside ? '<span class="co-option__aside">' + aside + '</span>' : '') + '</label>';
  }
  function renderOptions() {
    var legend = function (el) { return el.querySelector('legend').outerHTML; };
    S.deliveryId = S.deliveryId || S.cfg.delivery[0].id;
    els.delivery.innerHTML = legend(els.delivery) + S.cfg.delivery.map(function (d) {
      return option('delivery', d, d.id === S.deliveryId, '<span class="co-option__price">' + (d.price ? money(d.price) : 'Free') + '</span>');
    }).join('');
    els.payment.classList.add('co-options--reveal');
    els.payment.innerHTML = legend(els.payment) + S.cfg.payment.map(function (p) {
      return option('payment', p, p.id === S.paymentId, logos(p.logos));
    }).join('');
    els.state.innerHTML = '<option value="">Select a state</option>' + S.cfg.states.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
  }

  /* ─── Summary ───────────────────────────────────────── */
  function currentDelivery() { return S.cfg.delivery.filter(function (d) { return d.id === S.deliveryId; })[0] || S.cfg.delivery[0]; }
  function recompute() { S.cart = svc.priceCart(S.lines, { coupon: S.coupon, delivery: currentDelivery() }); }

  function renderLines() {
    els.lines.innerHTML = S.cart.lines.map(function (l) {
      var img = l.img || {};
      return '<li class="co-line">' +
        '<a class="co-line__media" href="' + esc(l.href) + '"><img src="' + esc(img.src) + '" alt="" width="' + esc(img.width) + '" height="' + esc(img.height) + '" loading="lazy"></a>' +
        '<div class="co-line__info"><a class="co-line__name" href="' + esc(l.href) + '">' + esc(l.name) + '</a>' +
          '<p class="co-line__desc">' + esc(l.descriptor || '') + '</p>' +
          '<div class="co-line__ctl"><div class="co-qty" role="group" aria-label="Quantity of ' + esc(l.name) + '">' +
            '<button type="button" data-co-step="-1" data-id="' + esc(l.id) + '" aria-label="Decrease quantity of ' + esc(l.name) + '">−</button>' +
            '<span aria-live="polite">' + l.qty + '</span>' +
            '<button type="button" data-co-step="1" data-id="' + esc(l.id) + '" aria-label="Increase quantity of ' + esc(l.name) + '">+</button></div>' +
            '<button type="button" class="co-line__remove" data-co-remove="' + esc(l.id) + '" aria-label="Remove ' + esc(l.name) + ' from your bag">Remove</button></div></div>' +
        '<p class="co-line__price">' + (l.orderable ? money(l.lineTotal) + (l.qty > 1 ? '<small>' + money(l.price) + ' each</small>' : '') : 'Price to be confirmed') + '</p>' +
        (l.orderable ? '' : '<p class="co-line__warn">This saree can’t be ordered online yet. Remove it to continue, or write to us to order.</p>') +
      '</li>';
    }).join('');
  }
  function renderTotals() {
    var c = S.cart, d = currentDelivery();
    els.totals.setAttribute('aria-live', 'polite');
    els.totals.innerHTML =
      '<div><dt>Subtotal <span class="visually-hidden">for </span>(' + c.count + (c.count === 1 ? ' item' : ' items') + ')</dt><dd>' + money(c.subtotal) + '</dd></div>' +
      (c.discount ? '<div class="is-discount"><dt>Discount (' + esc(c.discount.code) + ')</dt><dd>− ' + money(c.discount.amount) + '</dd></div>' : '') +
      '<div><dt>Shipping</dt><dd>' + (c.subtotal ? (c.shipping ? money(c.shipping) : 'Complimentary') : '—') + '</dd></div>' +
      '<div class="is-total"><dt>Total</dt><dd><small>INR</small> ' + money(c.total) + '</dd></div>';
    els.toggleTotal.textContent = money(c.total);
  }
  function renderCoupon() {
    var m = S.couponMsg, typed = $('#co-coupon-code', els.coupon), typedValue = typed ? typed.value : '';
    var msg = '<p class="co-coupon__msg' + (m ? (m.ok ? ' is-ok' : ' is-error') : '') + '" id="co-coupon-msg" data-co-coupon-msg role="status" aria-live="polite"' + (m ? '' : ' hidden') + '>' + (m ? esc(m.text) : '') + '</p>';
    if (S.coupon) {
      els.coupon.innerHTML = '<p class="field__label">Discount code</p><div class="co-coupon__applied"><span><strong>' + esc(S.coupon.code) + '</strong> applied</span>' +
        '<button type="button" class="co-coupon__remove" data-co-coupon-remove aria-label="Remove discount code ' + esc(S.coupon.code) + '">Remove</button></div>' + msg;
      return;
    }
    els.coupon.innerHTML = '<label class="field__label" for="co-coupon-code">Discount code</label><div class="co-coupon__row">' +
      '<input class="field__input" id="co-coupon-code" name="coupon" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="co-coupon-msg"' + (m && !m.ok ? ' aria-invalid="true"' : '') + (S.couponBusy ? ' disabled' : '') + ' value="' + esc(typedValue) + '">' +
      '<button class="button button--outline co-coupon__apply" type="submit"' + (S.couponBusy ? ' disabled aria-busy="true"' : '') + '>' + (S.couponBusy ? 'Checking…' : 'Apply') + '</button></div>' + msg;
  }
  function renderSubmit() {
    var c = S.cart, blocked = c.unpriced.length > 0;
    els.submit.disabled = blocked || S.busy;
    els.submit.textContent = S.busy ? 'Preparing secure payment…' : 'Continue to payment · ' + money(c.total);
    if (S.busy) els.submit.setAttribute('aria-busy', 'true'); else els.submit.removeAttribute('aria-busy');
  }
  function render() { recompute(); renderLines(); renderTotals(); renderCoupon(); renderSubmit(); }

  /* ─── Reading the bag ───────────────────────────────── */
  function refresh() {
    return bag.detail().then(function (lines) {
      S.lines = lines;
      if (!lines.length) { screen('empty'); document.title = 'Your bag is empty | Stylissh Naari'; return; }
      screen('layout');
      var hadCoupon = !!S.coupon;
      render();
      if (hadCoupon) revalidateCoupon();
    });
  }
  // A quantity change can change what a code is worth, or whether it still applies (a minimum, a percentage)
  function revalidateCoupon() {
    var pre = svc.priceCart(S.lines, { delivery: currentDelivery() });
    svc.validateCoupon(S.coupon.code, pre, S.cfg).then(function (r) {
      if (r.ok) { S.coupon = r; S.couponMsg = null; }
      else { S.couponMsg = { ok: false, text: 'Code ' + S.coupon.code + ' was removed. ' + r.message }; S.coupon = null; }
      render(); saveDraft();
    });
  }

  /* ─── Coupon ────────────────────────────────────────── */
  els.coupon.addEventListener('submit', function (e) {
    e.preventDefault();
    if (S.couponBusy || S.coupon) return;
    var input = $('#co-coupon-code', els.coupon);
    var code = input ? input.value.trim() : '';
    var pre = svc.priceCart(S.lines, { delivery: currentDelivery() });
    S.couponBusy = true; S.couponMsg = null; renderCoupon();
    svc.validateCoupon(code, pre, S.cfg).then(function (r) {
      S.couponBusy = false;
      if (r.ok) { S.coupon = r; S.couponMsg = { ok: true, text: 'Code ' + r.code + ' applied. You save ' + money(r.amount) + '.' }; }
      else S.couponMsg = { ok: false, text: r.message };
      render(); saveDraft();
      var field = $('#co-coupon-code', els.coupon); if (field && !r.ok) { field.value = code; field.focus(); }
    });
  });
  els.coupon.addEventListener('click', function (e) {
    if (!e.target.closest('[data-co-coupon-remove]')) return;
    S.coupon = null; S.couponMsg = { ok: true, text: 'Discount code removed.' };
    render(); saveDraft();
    var field = $('#co-coupon-code', els.coupon); if (field) field.focus();
  });

  /* ─── Summary interactions ──────────────────────────── */
  els.lines.addEventListener('click', function (e) {
    var step = e.target.closest('[data-co-step]'), rm = e.target.closest('[data-co-remove]');
    if (step) bag.step(step.getAttribute('data-id'), Number(step.getAttribute('data-co-step')));
    else if (rm) bag.remove(rm.getAttribute('data-co-remove'));
  });
  bag.onChange(function () { refresh().catch(showLoadError); });
  els.toggle.addEventListener('click', function () {
    var open = els.summary.classList.toggle('is-open');
    els.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    els.toggleText.textContent = open ? 'Hide order summary' : 'Show order summary';
  });

  /* ─── Fields ────────────────────────────────────────── */
  var NAMES = ['email', 'mobile', 'name', 'phone', 'pin', 'house', 'street', 'landmark', 'city', 'state'];
  function input(name) { return form.elements[name]; }
  function wrap(el) { return el.closest('[data-field]'); }
  function phoneActive() { return !els.samePhone.checked; }

  function check(el) {
    if (el.name === 'phone' && !phoneActive()) return '';
    var message = svc.validate(el.name, el.value);
    var field = wrap(el), err = field.querySelector('[data-error]');
    field.classList.toggle('is-invalid', !!message);
    if (message) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    err.textContent = message; err.hidden = !message;
    return message;
  }
  NAMES.forEach(function (n) {
    var el = input(n);
    // errors show on leaving a field or on submit; once shown they clear the moment the value is fixed
    el.addEventListener('blur', function () {
      if ((n === 'mobile' || n === 'phone') && el.value.trim()) { var d = svc.normaliseMobile(el.value); if (/^\d{10}$/.test(d)) el.value = d; }
      if (el.value.trim() || el.hasAttribute('aria-invalid')) check(el);
    });
    el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) check(el); saveDraftSoon(); });
    el.addEventListener('change', function () { if (el.hasAttribute('aria-invalid')) check(el); saveDraftSoon(); });
  });
  // PIN: digits only; a complete PIN suggests the state when none is chosen (the customer can always change it)
  input('pin').addEventListener('input', function (e) {
    var el = e.target, v = el.value.replace(/\D/g, '').slice(0, 6);
    if (v !== el.value) el.value = v;
    if (v.length === 6 && !svc.validate('pin', v)) {
      var st = svc.stateForPin(v);
      if (st && !input('state').value) { input('state').value = st; check(input('state')); }
    }
  });
  els.samePhone.addEventListener('change', function () {
    var ph = wrap(input('phone')); ph.hidden = els.samePhone.checked;
    if (els.samePhone.checked) { ph.classList.remove('is-invalid'); input('phone').removeAttribute('aria-invalid'); ph.querySelector('[data-error]').hidden = true; }
    saveDraftSoon();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'payment') S.paymentId = e.target.value;
    if (e.target.name === 'delivery') { S.deliveryId = e.target.value; render(); }
    saveDraftSoon();
  });

  /* ─── Draft (this tab only; never payment details) ──── */
  var timer = 0;
  function saveDraftSoon() { clearTimeout(timer); timer = setTimeout(saveDraft, 300); }
  function saveDraft() {
    var d = { payment: S.paymentId, delivery: S.deliveryId, samePhone: els.samePhone.checked, whatsapp: form.elements.whatsapp.checked, coupon: S.coupon ? S.coupon.code : null };
    NAMES.forEach(function (n) { d[n] = input(n).value; });
    try { sessionStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { /* private mode: the draft lasts for the page only */ }
  }
  function restoreDraft() {
    var d; try { d = JSON.parse(sessionStorage.getItem(DRAFT)); } catch (e) { d = null; }
    if (!d) return null;
    NAMES.forEach(function (n) { if (d[n] != null) input(n).value = d[n]; });
    els.samePhone.checked = d.samePhone !== false; wrap(input('phone')).hidden = els.samePhone.checked;
    form.elements.whatsapp.checked = !!d.whatsapp;
    if (d.payment && S.cfg.payment.some(function (p) { return p.id === d.payment; })) S.paymentId = d.payment;
    if (d.delivery && S.cfg.delivery.some(function (x) { return x.id === d.delivery; })) S.deliveryId = d.delivery;
    return d;
  }

  /* ─── The final button ──────────────────────────────── */
  function status(kind, title, text) {
    els.status.className = 'co-status' + (kind === 'error' ? ' is-error' : '');
    els.status.innerHTML = '<strong></strong><span></span>';
    els.status.firstChild.textContent = title; els.status.lastChild.textContent = text;
    els.status.hidden = false;
    els.status.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    els.status.focus();
    els.status.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function order() {
    var v = function (n) { return input(n).value.trim(); };
    var mobile = svc.normaliseMobile(v('mobile'));
    return {
      lines: S.cart.lines.map(function (l) { return { slug: l.slug, variantName: l.variantName, qty: l.qty, name: l.name }; }),
      contact: { email: v('email'), mobile: mobile, whatsapp: form.elements.whatsapp.checked },
      address: { name: v('name'), phone: phoneActive() ? svc.normaliseMobile(v('phone')) : mobile, pin: v('pin'), house: v('house'), street: v('street'), landmark: v('landmark'), city: v('city'), state: v('state') },
      delivery: S.deliveryId, payment: S.paymentId, couponCode: S.coupon ? S.coupon.code : null,
    };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (S.busy) return;
    els.status.hidden = true;
    var bad = null;
    NAMES.forEach(function (n) { if (check(input(n)) && !bad) bad = input(n); });
    if (bad) { bad.focus(); status('error', 'Please check your details', 'A few fields need your attention. They’re marked above.'); bad.focus(); return; }
    if (S.cart.unpriced.length) { status('error', 'Something in your bag can’t be ordered online', 'Remove the saree marked “Price to be confirmed”, or write to us to order it.'); return; }
    saveDraft();
    S.busy = true; renderSubmit();
    svc.handoff(order(), S.cfg).then(function (r) {
      if (!/^https:\/\//i.test(r.checkoutUrl || '')) throw Object.assign(new Error('bad url'), { code: 'shopify' });
      try { sessionStorage.removeItem(DRAFT); } catch (e) { /* ignore */ }
      window.location.href = r.checkoutUrl; // the payment page: payment, tax and the order itself happen there
    }).catch(function (err) {
      S.busy = false; renderSubmit();
      if (err && err.code === 'not-connected') {
        status('info', 'Checkout isn’t connected yet',
          'No order has been placed and nothing has been charged. Your details are saved in this tab. Once the payment service is switched on, this button takes you straight to a secure payment page for ' + money(S.cart.total) + '.');
      } else if (err && err.code === 'unavailable') {
        status('error', 'We can’t order that online yet', err.message);
      } else {
        status('error', 'Checkout couldn’t open just now', 'Nothing was charged. Check your connection and try again in a moment.');
      }
    });
  });

  /* ─── Start ─────────────────────────────────────────── */
  function showLoadError() { screen('error'); }
  $('[data-co-retry]').addEventListener('click', start);
  function start() {
    screen('loading');
    bag.store().then(function (store) {
      S.cfg = svc.config(store);
      var d = restoreDraft();
      renderOptions();
      if (d) { input('state').value = d.state || ''; }
      wrap(input('phone')).hidden = els.samePhone.checked; // the delivery phone field only shows when it differs from the mobile
      if (d && d.coupon) { // re-check a saved code against today's bag; it simply drops if it no longer applies
        return bag.detail().then(function (lines) {
          return svc.validateCoupon(d.coupon, svc.priceCart(lines, {}), S.cfg, lines).then(function (r) { if (r.ok) S.coupon = r; });
        });
      }
    }).then(refresh).catch(showLoadError);
  }
  start();
})();
