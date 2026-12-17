/* Stylissh Naari — the bag
   The bag keeps line items in localStorage ("sn-bag") so the count survives page changes, and it is the ONE owner of cart data:
   the checkout page (checkout.js) reads it through window.SNBag (detail, step, remove, onChange) and keeps no copy.
   The drawer's Checkout button opens the checkout page, /checkout (client, Dec 2026); the hand-off to Shopify (cartCreate →
   Shopify's own checkout URL, where payment and the order happen) lives in checkout-service.js, the adapter layer.
   Each saree is found in Shopify by its handle, which is the site's slug (products.csv from _tools/export-shopify.cjs). */
(function () {
  'use strict';

  var KEY = 'sn-bag';
  var catalogue = null; // products.json, loaded on demand
  var storeCfg = null;  // products.json → store

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function write(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* private mode: bag lasts for the page only */ }
    memory = items;
    document.dispatchEvent(new CustomEvent('snbag:change')); // the checkout page re-prices on this
  }
  var memory = read();
  function items() { var v = read(); return v.length || !memory.length ? v : memory; }
  function count() { return items().reduce(function (n, i) { return n + i.qty; }, 0); }

  function formatPrice(n) { return '₹ ' + Number(n).toLocaleString('en-IN'); }

  function loadCatalogue() {
    if (catalogue) return Promise.resolve(catalogue);
    return fetch('/assets/data/products.json').then(function (r) { return r.json(); }).then(function (d) {
      catalogue = d.products; storeCfg = d.store || {}; return catalogue;
    });
  }
  function find(slug) { return (catalogue || []).filter(function (p) { return p.slug === slug; })[0]; }
  // A line is one saree in one colour: { slug, variant, qty }. "id" keeps two colours of one print apart.
  function lineId(l) { return l.slug + (l.variant ? '|' + l.variant : ''); }
  function resolve(line) {
    var p = find(line.slug);
    if (!p) return null;
    var v = line.variant && p.variants ? p.variants.filter(function (x) { return x.key === line.variant; })[0] : null;
    return {
      variantName: v ? v.name.toLowerCase() : null,
      p: p,
      name: v ? p.name + ', ' + v.name.toLowerCase() : p.name,
      descriptor: v ? p.attributes.fabric + ' · ' + v.name : p.descriptor,
      price: v ? v.price : p.price,
      img: p.images[v ? v.imageIndex : 0] || p.images[0],
      href: '/products/' + p.slug + (v ? '?colour=' + v.key : ''),
    };
  }

  /* ─── Count everywhere ─────────────────────────────── */
  function renderCount() {
    var n = count();
    document.querySelectorAll('[data-bag-count]').forEach(function (el) { el.textContent = n; });
    document.querySelectorAll('[data-bag-badge]').forEach(function (el) { el.hidden = n === 0; });
    document.querySelectorAll('.bag-icon').forEach(function (el) { el.setAttribute('aria-label', 'Bag, ' + n + (n === 1 ? ' item' : ' items')); });
  }

  /* ─── Drawer ───────────────────────────────────────── */
  var drawer = document.querySelector('[data-bag-drawer]');
  var overlay = document.querySelector('[data-bag-overlay]');
  var list = document.querySelector('[data-bag-items]');
  var foot = document.querySelector('[data-bag-foot]');
  var subtotal = document.querySelector('[data-bag-subtotal]');
  var lastFocus = null;

  function renderDrawer() {
    if (!list) return;
    var lines = items();
    if (!lines.length) {
      list.innerHTML = '<p class="bag-drawer__empty">Your bag is empty.</p>' +
        '<a class="link" href="/#new-arrivals"><span class="link__label">Start with the new arrivals</span></a>';
      foot.hidden = true;
      return;
    }
    var total = 0;
    list.innerHTML = '<ul class="bag-lines">' + lines.map(function (line) {
      var r = resolve(line);
      if (!r) return '';
      var p = r.p, id = lineId(line), img = r.img;
      total += (r.price || 0) * line.qty;
      return '<li class="bag-line">' +
        '<a class="bag-line__media" href="' + r.href + '"><img src="' + img.src + '" alt="" width="' + img.width + '" height="' + img.height + '"></a>' +
        '<div class="bag-line__info">' +
          '<a class="bag-line__name" href="' + r.href + '">' + r.name + '</a>' +
          '<p class="bag-line__descriptor">' + r.descriptor + '</p>' +
          '<div class="bag-line__qty">' +
            '<button type="button" class="bag-line__step" data-bag-step="-1" data-slug="' + id + '" aria-label="Decrease quantity of ' + r.name + '">−</button>' +
            '<span aria-live="polite">' + line.qty + '</span>' +
            '<button type="button" class="bag-line__step" data-bag-step="1" data-slug="' + id + '" aria-label="Increase quantity of ' + r.name + '">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="bag-line__end">' +
          '<p class="bag-line__price">' + formatPrice(r.price * line.qty) + '</p>' +
          '<button type="button" class="bag-line__remove" data-bag-remove="' + id + '">Remove</button>' +
        '</div>' +
      '</li>';
    }).join('') + '</ul>';
    subtotal.textContent = formatPrice(total);
    foot.hidden = false;
    renderCheckout();
  }

  /* ─── Checkout button: on to the checkout page ───────── */
  var checkoutBtn = document.querySelector('[data-bag-checkout]');
  var checkoutNote = document.querySelector('[data-bag-checkout-note]');
  var NOTE = 'Shipping is free across India. You’ll pay securely on the next page.';
  function renderCheckout() {
    if (!checkoutBtn) return;
    checkoutBtn.disabled = false;
    checkoutBtn.removeAttribute('aria-busy');
    checkoutBtn.textContent = 'Checkout';
    if (checkoutNote) { checkoutNote.textContent = NOTE; checkoutNote.classList.remove('is-error'); }
  }
  function goCheckout() {
    if (!items().length) return;
    try { sessionStorage.setItem('sn-from', location.pathname + location.search); } catch (e) { /* the checkout page then falls back to /sarees */ }
    window.location.href = '/checkout';
  }

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    loadCatalogue().then(renderDrawer).catch(function () { list.innerHTML = '<p class="bag-drawer__empty">Your bag couldn’t load. Refresh the page and try again.</p>'; });
    drawer.hidden = false; overlay.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add('is-open'); overlay.classList.add('is-open'); });
    document.body.classList.add('no-scroll');
    setTimeout(function () { var c = drawer.querySelector('[data-bag-close]'); if (c) c.focus(); }, 60);
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open'); overlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { drawer.hidden = true; overlay.hidden = true; }, 400);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ─── Mutations ────────────────────────────────────── */
  function add(slug, qty, variant) {
    var lines = items();
    var id = slug + (variant ? '|' + variant : '');
    var line = lines.filter(function (l) { return lineId(l) === id; })[0];
    if (line) line.qty += qty || 1; else lines.push(variant ? { slug: slug, variant: variant, qty: qty || 1 } : { slug: slug, qty: qty || 1 });
    write(lines); renderCount();
  }
  function step(slug, delta) {
    var lines = items().map(function (l) { if (lineId(l) === slug) l.qty += delta; return l; }).filter(function (l) { return l.qty > 0; });
    write(lines); renderCount(); renderDrawer();
  }
  function remove(slug) {
    write(items().filter(function (l) { return lineId(l) !== slug; })); renderCount(); renderDrawer();
  }

  /* ─── Events ───────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var opener = t.closest('[data-bag-open]');
    if (opener) { e.preventDefault(); openDrawer(); return; }
    if (t.closest('[data-bag-close]') || t.closest('[data-bag-overlay]')) { closeDrawer(); return; }

    var adder = t.closest('[data-add-to-bag]');
    if (adder && !adder.disabled) {
      var slug = adder.getAttribute('data-add-to-bag');
      add(slug, 1, adder.getAttribute('data-variant') || null); // optimistic: the count changes immediately
      var label = adder.getAttribute('data-add-label') || adder.textContent;
      adder.textContent = 'Added';
      adder.classList.add('is-added');
      setTimeout(function () { adder.textContent = label; adder.classList.remove('is-added'); }, 2000);
      setTimeout(openDrawer, 250);
      return;
    }
    if (t.closest('[data-bag-checkout]')) { e.preventDefault(); goCheckout(); return; }
    var stepper = t.closest('[data-bag-step]');
    if (stepper) { step(stepper.getAttribute('data-slug'), Number(stepper.getAttribute('data-bag-step'))); return; }
    var remover = t.closest('[data-bag-remove]');
    if (remover) { remove(remover.getAttribute('data-bag-remove')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab' && drawer && !drawer.hidden) {
      var f = drawer.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) renderCount(); }); // other tabs

  renderCount();
  // The bag's public face. detail() resolves every line against the catalogue (name, colour, price, photo) for the checkout page.
  function detail() {
    return loadCatalogue().then(function () {
      return items().map(function (line) {
        var r = resolve(line);
        if (!r) return null;
        return { id: lineId(line), slug: line.slug, variant: line.variant || null, variantName: r.variantName, qty: line.qty,
          name: r.name, descriptor: r.descriptor, price: r.price == null ? null : r.price, img: r.img, href: r.href };
      }).filter(Boolean);
    });
  }
  window.SNBag = {
    add: add, count: count, open: openDrawer, close: closeDrawer,
    detail: detail, step: step, remove: remove,
    store: function () { return loadCatalogue().then(function () { return storeCfg; }); },
    onChange: function (fn) { document.addEventListener('snbag:change', fn); window.addEventListener('storage', function (e) { if (e.key === KEY) fn(); }); },
  };
  // /?bag=open (the checkout page's "Edit bag" link) opens the drawer on arrival
  if (/[?&]bag=open\b/.test(location.search) && drawer) {
    openDrawer();
    try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])bag=open&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) { /* ignore */ }
  }
})();
