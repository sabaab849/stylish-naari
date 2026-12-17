/* Stylissh Naari — checkout service (the adapter layer between the checkout page and "whatever sells the saree").
   The page (checkout.js) never talks to Shopify, never prices anything and never validates a field itself: it asks this file.
   To change how checkout works, change this file only.

   WHAT IS REAL AND WHAT IS NOT
   - Real now: pricing (subtotal, discount, shipping, total), field validation, the PIN-code check, the coupon rules,
     the list of delivery and payment options, and building the exact Shopify cart a customer would be sent to.
   - Needs Shopify: handoff(). With products.json → store.shopify { storeDomain, storefrontToken } set, it creates a Shopify
     cart (Storefront API cartCreate) pre-filled with the customer's contact, address, items and code, and returns Shopify's
     own checkoutUrl; the page redirects there. Payment, tax, final shipping and the order itself all happen on Shopify.
     Without those settings handoff() refuses with code "not-connected": no order, no charge, no success screen.
   - Never here: card numbers, UPI IDs, OTPs. Payment is never taken or stored by this site. The chosen payment method is
     only a preference passed along as a cart attribute.

   CART DATA has one owner, bag.js (localStorage "sn-bag": [{ slug, variant?, qty }]). This file receives resolved lines
   from SNBag.detail() and returns new objects; it keeps no cart of its own.

   CONFIG comes from products.json → store.checkout:
     delivery:  [{ id, label, note, price }]          default: one complimentary option (store.shipping: free across India)
     discounts: [{ code, type: "percent"|"fixed", value, minSubtotal?, startsAt?, endsAt?, label? }]   default: none
   No promotional code exists until the client supplies one. With no local codes and Shopify connected, a code is checked
   by Shopify instead (cartCreate returns whether it applies). Cash on delivery is not offered: the business does not
   take it (policy pages, store.shipping). */
(function (root) {
  'use strict';

  /* ─── Options ─────────────────────────────────────── */
  var DEFAULT_DELIVERY = [{
    id: 'standard',
    label: 'Complimentary shipping',
    note: 'Free across India. Dispatched within 4–12 days, then delivered in 6–12 working days. Tracking follows within 24–48 hours.',
    price: 0,
  }];
  // Preferences only: the customer picks the real method on the payment page. COD is deliberately absent.
  var PAYMENT = [
    { id: 'upi', label: 'UPI', note: 'Pay with any UPI app. You’ll choose it on the next page.', logos: ['UPI'] },
    { id: 'card', label: 'Credit or debit card', note: 'Visa, Mastercard and RuPay. Card details are entered on the secure payment page only.', logos: ['Visa', 'Mastercard', 'RuPay'] },
    { id: 'netbanking', label: 'Net banking', note: 'You’ll be sent to your bank to approve the payment.', logos: ['Net banking'] },
  ];

  var STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand',
    'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
    'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

  function config(store) {
    var c = (store && store.checkout) || {};
    return {
      delivery: c.delivery && c.delivery.length ? c.delivery : DEFAULT_DELIVERY,
      payment: PAYMENT,
      discounts: c.discounts || [],
      states: STATES,
      country: { code: 'IN', name: 'India' },
      support: (store && store.support) || {},
      shop: (store && store.shopify) || {},
    };
  }

  /* ─── Pricing ─────────────────────────────────────── */
  // lines: [{ id, slug, variant, qty, name, descriptor, price, img, href }] from SNBag.detail(). A line with no price
  // (a saree whose price isn't confirmed yet) cannot be ordered online: it is listed in "unpriced", not added to the total.
  function priceCart(lines, opts) {
    opts = opts || {};
    var subtotal = 0, count = 0, unpriced = [];
    var priced = lines.map(function (l) {
      var ok = typeof l.price === 'number' && l.price > 0;
      if (!ok) unpriced.push(l.id);
      var total = ok ? l.price * l.qty : 0;
      subtotal += total; count += l.qty;
      return Object.assign({}, l, { lineTotal: ok ? total : null, orderable: ok });
    });
    var discount = null;
    if (opts.coupon && opts.coupon.amount > 0) {
      discount = { code: opts.coupon.code, label: opts.coupon.label || opts.coupon.code, amount: Math.min(opts.coupon.amount, subtotal) };
    }
    var method = opts.delivery || DEFAULT_DELIVERY[0];
    var shipping = subtotal > 0 ? (method.price || 0) : 0;
    var total = Math.max(0, subtotal - (discount ? discount.amount : 0) + shipping);
    return { lines: priced, count: count, subtotal: subtotal, discount: discount, shipping: shipping, total: total, unpriced: unpriced };
  }

  /* ─── Coupons ─────────────────────────────────────── */
  function money(n) { return '₹ ' + Number(n).toLocaleString('en-IN'); }
  function discountAmount(def, subtotal) {
    var v = Number(def.value) || 0;
    return def.type === 'percent' ? Math.round(subtotal * v / 100) : Math.round(v);
  }
  // Local rules first (config.discounts). Resolves { ok, code, label, amount } or { ok: false, message }.
  function localCoupon(code, subtotal, cfg) {
    var def = cfg.discounts.filter(function (d) { return String(d.code).toLowerCase() === code.toLowerCase(); })[0];
    var now = Date.now();
    if (!def || def.active === false) return { ok: false, message: 'That code isn’t valid. Check the spelling and try again.' };
    if (def.startsAt && now < Date.parse(def.startsAt)) return { ok: false, message: 'That code isn’t active yet.' };
    if (def.endsAt && now > Date.parse(def.endsAt)) return { ok: false, message: 'That code has expired.' };
    if (def.minSubtotal && subtotal < def.minSubtotal) return { ok: false, message: 'Add ' + money(def.minSubtotal - subtotal) + ' more to use this code.' };
    var amount = discountAmount(def, subtotal);
    if (amount <= 0) return { ok: false, message: 'That code doesn’t apply to your bag.' };
    return { ok: true, code: def.code, label: def.label || def.code, amount: amount };
  }
  function validateCoupon(rawCode, cart, cfg, orderLines) {
    var code = String(rawCode || '').trim();
    if (!code) return Promise.resolve({ ok: false, message: 'Enter a discount code.' });
    if (!cart.subtotal) return Promise.resolve({ ok: false, message: 'Your bag has nothing a code can apply to.' });
    if (cfg.discounts.length) return Promise.resolve(localCoupon(code, cart.subtotal, cfg));
    if (!connected(cfg.shop)) return Promise.resolve({ ok: false, message: 'That code isn’t valid. Check the spelling and try again.' });
    return remoteCoupon(code, cfg.shop, orderLines || cart.lines); // Shopify is the authority once it is connected
  }

  /* ─── Field validation ────────────────────────────── */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Indian mobile: 10 digits starting 6–9. "+91", "91" and a leading 0 are accepted and removed.
  function normaliseMobile(v) {
    var d = String(v || '').replace(/[\s\-().]/g, '');
    d = d.replace(/^\+?91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
    return d;
  }
  var PIN_STATE = [
    // first two digits (or three, listed first) → state. Only prefixes that are unambiguous; the rest leave State to the customer.
    ['403', 'Goa'], ['396', 'Dadra and Nagar Haveli and Daman and Diu'], ['605', 'Puducherry'], ['682', 'Lakshadweep'],
    ['737', 'Sikkim'], ['744', 'Andaman and Nicobar Islands'],
    ['11', 'Delhi'], ['12', 'Haryana'], ['13', 'Haryana'], ['14', 'Punjab'], ['15', 'Punjab'], ['17', 'Himachal Pradesh'],
    ['30', 'Rajasthan'], ['31', 'Rajasthan'], ['32', 'Rajasthan'], ['33', 'Rajasthan'], ['34', 'Rajasthan'],
    ['36', 'Gujarat'], ['37', 'Gujarat'], ['38', 'Gujarat'], ['39', 'Gujarat'],
    ['40', 'Maharashtra'], ['41', 'Maharashtra'], ['42', 'Maharashtra'], ['43', 'Maharashtra'], ['44', 'Maharashtra'],
    ['45', 'Madhya Pradesh'], ['46', 'Madhya Pradesh'], ['47', 'Madhya Pradesh'], ['48', 'Madhya Pradesh'], ['49', 'Chhattisgarh'],
    ['50', 'Telangana'], ['51', 'Andhra Pradesh'], ['52', 'Andhra Pradesh'], ['53', 'Andhra Pradesh'],
    ['56', 'Karnataka'], ['57', 'Karnataka'], ['58', 'Karnataka'], ['59', 'Karnataka'],
    ['60', 'Tamil Nadu'], ['61', 'Tamil Nadu'], ['62', 'Tamil Nadu'], ['63', 'Tamil Nadu'], ['64', 'Tamil Nadu'],
    ['67', 'Kerala'], ['68', 'Kerala'], ['69', 'Kerala'],
    ['70', 'West Bengal'], ['71', 'West Bengal'], ['72', 'West Bengal'], ['73', 'West Bengal'], ['74', 'West Bengal'],
    ['75', 'Odisha'], ['76', 'Odisha'], ['77', 'Odisha'], ['78', 'Assam'],
  ];
  function stateForPin(pin) {
    pin = String(pin || '');
    for (var i = 0; i < PIN_STATE.length; i++) if (pin.indexOf(PIN_STATE[i][0]) === 0) return PIN_STATE[i][1];
    return null;
  }
  // Each rule returns '' when fine, otherwise the message shown under the field. (v is trimmed text.)
  var RULES = {
    email: function (v) { return !v ? 'Enter your email address.' : EMAIL.test(v) ? '' : 'Enter an email address like name@example.com.'; },
    mobile: function (v) {
      var d = normaliseMobile(v);
      return !v ? 'Enter your mobile number.' : /^[6-9]\d{9}$/.test(d) ? '' : 'Enter a 10-digit Indian mobile number, starting with 6, 7, 8 or 9.';
    },
    name: function (v) { return !v ? 'Enter your full name.' : v.length < 2 || !/[A-Za-zऀ-ॿ]/.test(v) ? 'Enter your full name as it should appear on the parcel.' : ''; },
    phone: function (v) {
      var d = normaliseMobile(v);
      return !v ? 'Enter a phone number for the delivery partner.' : /^[6-9]\d{9}$/.test(d) ? '' : 'Enter a 10-digit Indian mobile number.';
    },
    pin: function (v) {
      return !v ? 'Enter your PIN code.' : !/^\d{6}$/.test(v) ? 'A PIN code has 6 digits.' : /^0/.test(v) ? 'That PIN code doesn’t look right. Indian PIN codes don’t start with 0.' : '';
    },
    house: function (v) { return !v ? 'Enter your house or flat number.' : v.length < 1 ? 'Enter your house or flat number.' : ''; },
    street: function (v) { return !v ? 'Enter your street or area.' : v.length < 3 ? 'Add a little more, such as the street, society or area.' : ''; },
    landmark: function () { return ''; },
    city: function (v) { return !v ? 'Enter your city or town.' : v.length < 2 || !/[A-Za-z]/.test(v) ? 'Enter your city or town.' : ''; },
    state: function (v) { return v ? '' : 'Choose your state.'; },
  };
  function validate(name, value) { var r = RULES[name]; return r ? r(String(value == null ? '' : value).trim()) : ''; }

  /* ─── Shopify (Storefront API) ────────────────────── */
  function connected(shop) { return !!(shop && shop.storeDomain && shop.storefrontToken); }
  function storefront(shop, query, variables) {
    var url = 'https://' + String(shop.storeDomain).replace(/^https?:\/\//, '').replace(/\/$/, '') + '/api/' + (shop.apiVersion || '2025-10') + '/graphql.json';
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': shop.storefrontToken },
      body: JSON.stringify({ query: query, variables: variables || {} }),
    }).then(function (r) {
      if (!r.ok) throw fail('shopify', 'Shopify answered ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j.errors && j.errors.length) throw fail('shopify', j.errors[0].message);
      return j.data;
    });
  }
  function fail(code, message) { var e = new Error(message); e.code = code; return e; }

  // One query for every saree: p0: product(handle: "kajal") { … }. The handle is the site's slug (shopify/README.md).
  function findVariants(shop, lines) {
    var q = 'query Bag' + (shop.country ? '($country: CountryCode) @inContext(country: $country)' : '') + ' {' +
      lines.map(function (l, i) {
        return ' p' + i + ': product(handle: ' + JSON.stringify(l.slug) + ') { title variants(first: 50) { nodes { id title availableForSale } } }';
      }).join('') + ' }';
    return storefront(shop, q, shop.country ? { country: shop.country } : {}).then(function (data) {
      return lines.map(function (line, i) {
        var p = data['p' + i], nodes = p ? p.variants.nodes : [];
        var v = nodes.filter(function (n) { return line.variantName && n.title.toLowerCase() === line.variantName; })[0] || nodes[0];
        return { line: line, variant: v && v.availableForSale ? v : null };
      });
    });
  }

  function splitName(full) {
    var parts = String(full || '').trim().split(/\s+/);
    return { firstName: parts.shift() || '', lastName: parts.join(' ') };
  }
  function methodLabel(cfg, id) { var m = cfg.payment.filter(function (p) { return p.id === id; })[0]; return m ? m.label : id; }

  // order = { lines, contact: { email, mobile, whatsapp }, address: { name, phone, pin, house, street, landmark, city, state },
  //           delivery, payment, couponCode }. Pure: returns the CartInput that handoff() sends, so it can be inspected and tested.
  function buildCartInput(order, variantIds, cfg) {
    var a = order.address, c = order.contact, n = splitName(a.name);
    var input = {
      lines: order.lines.map(function (l, i) { return { merchandiseId: variantIds[i], quantity: l.qty }; }),
      buyerIdentity: {
        email: c.email,
        phone: '+91' + normaliseMobile(c.mobile),
        countryCode: cfg.country.code,
        deliveryAddressPreferences: [{
          deliveryAddress: {
            firstName: n.firstName, lastName: n.lastName, phone: '+91' + normaliseMobile(a.phone || c.mobile),
            address1: a.house + ', ' + a.street, address2: a.landmark || '', city: a.city, province: a.state, zip: a.pin, country: cfg.country.code,
          },
        }],
      },
      attributes: [
        { key: 'Preferred payment', value: methodLabel(cfg, order.payment) },
        { key: 'WhatsApp updates', value: c.whatsapp ? 'Yes' : 'No' },
      ],
    };
    if (order.couponCode) input.discountCodes = [order.couponCode];
    return input;
  }

  // Resolves { checkoutUrl } or rejects with an Error whose .code is "not-connected" | "unavailable" | "shopify".
  function handoff(order, cfg) {
    var shop = cfg.shop;
    if (!connected(shop)) {
      return Promise.reject(fail('not-connected', 'Checkout isn’t connected to the payment service yet.'));
    }
    return findVariants(shop, order.lines).then(function (found) {
      var missing = found.filter(function (f) { return !f.variant; });
      if (missing.length) {
        var names = missing.map(function (m) { return m.line.name; });
        throw fail('unavailable', (names.length === 1 ? names[0] + ' isn’t' : names.join(', ') + ' aren’t') +
          ' available to order online yet. Remove ' + (names.length === 1 ? 'it' : 'them') + ' from your bag to continue, or contact us to order.');
      }
      var input = buildCartInput(order, found.map(function (f) { return f.variant.id; }), cfg);
      return storefront(shop, 'mutation Cart($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }', { input: input });
    }).then(function (data) {
      var res = data.cartCreate;
      if (res.userErrors && res.userErrors.length) throw fail('shopify', res.userErrors[0].message);
      return { checkoutUrl: res.cart.checkoutUrl };
    });
  }

  // Ask Shopify whether a code applies and by how much (only used when no local codes are configured).
  // NOTE: written against the Storefront API docs; it has not been run against a live store.
  function remoteCoupon(code, shop, lines) {
    return findVariants(shop, lines).then(function (found) {
      if (found.some(function (f) { return !f.variant; })) return { ok: false, message: 'Some sarees in your bag can’t be checked for a code yet.' };
      var input = { lines: found.map(function (f) { return { merchandiseId: f.variant.id, quantity: f.line.qty }; }), discountCodes: [code] };
      if (shop.country) input.buyerIdentity = { countryCode: shop.country };
      return storefront(shop, 'mutation Cart($input: CartInput!) { cartCreate(input: $input) { cart { discountCodes { code applicable } discountAllocations { discountedAmount { amount } } } userErrors { message } } }', { input: input })
        .then(function (data) {
          var cart = data.cartCreate && data.cartCreate.cart;
          var hit = cart && cart.discountCodes.filter(function (d) { return d.applicable; })[0];
          if (!hit) return { ok: false, message: 'That code isn’t valid for the sarees in your bag.' };
          var amount = (cart.discountAllocations || []).reduce(function (n, a) { return n + Math.round(Number(a.discountedAmount.amount) || 0); }, 0);
          return amount > 0 ? { ok: true, code: hit.code, label: hit.code, amount: amount } : { ok: false, message: 'That code doesn’t reduce your bag.' };
        });
    }).catch(function () { return { ok: false, message: 'We couldn’t check that code just now. Try again in a moment.' }; });
  }

  var api = {
    config: config, priceCart: priceCart, validate: validate, validateCoupon: validateCoupon, normaliseMobile: normaliseMobile,
    stateForPin: stateForPin, buildCartInput: buildCartInput, handoff: handoff, connected: connected, money: money, STATES: STATES,
  };
  root.SNCheckoutService = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
