// The checkout page, /checkout (client brief, Dec 2026). A focused page with no site navigation: a slim header (back, logo,
// "Secure checkout"), the form on the left, the order summary on the right (a collapsible bar on phones), a quiet footer.
//
// The server renders the form and the static choices (states, delivery, payment); the bag itself is filled in by the browser,
// because the cart lives in the shopper's localStorage (assets/js/bag.js, read through window.SNBag):
//   assets/js/checkout-service.js   pricing, validation, coupons, delivery and payment options, the Shopify hand-off
//   assets/js/checkout.js           the page: summary, fields, errors, the final button
// Styles: assets/css/checkout.css (field styles are shared with the contact form: info.css → .field). Guest checkout only.
import { esc, paymentMethods } from './pdp.mjs';

const lock = '<svg class="co-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
const chevron = '<svg class="co-icon co-icon--chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';
const arrowLeft = '<svg class="co-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

// A text field in the contact form's pattern (label, input, a hidden error line). `extra` goes on the <input>.
function field({ name, label, type = 'text', autocomplete = '', inputmode = '', optional = false, hint = '', extra = '', cls = '', prefix = '' }) {
  const id = `co-${name}`;
  const input = `<input class="field__input" id="${id}" name="${name}" type="${type}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${inputmode ? ` inputmode="${inputmode}"` : ''}${optional ? '' : ' required'} aria-describedby="${id}-error${hint ? ` ${id}-hint` : ''}"${extra ? ` ${extra}` : ''}>`;
  return `
          <div class="field ${cls}" data-field>
            <label class="field__label" for="${id}">${esc(label)}${optional ? ' <span class="field__optional">(optional)</span>' : ''}</label>
            ${prefix ? `<div class="co-prefixed"><span class="co-prefixed__code" aria-hidden="true">${prefix}</span>${input}</div>` : input}${hint ? `
            <p class="field__hint co-hint" id="${id}-hint">${hint}</p>` : ''}
            <p class="field__error" id="${id}-error" data-error hidden></p>
          </div>`;
}

const section = (n, id, title, inner) => `
        <section class="co-section" aria-labelledby="${id}">
          <header class="co-section__head"><span class="co-section__num" aria-hidden="true">${n}</span><h2 class="co-section__title" id="${id}">${esc(title)}</h2></header>${inner}
        </section>`;

export function renderCheckoutPage(data) {
  const support = data.store?.support || {};
  const methods = data.store?.checkout?.methods || [];
  const email = support.email ? esc(support.email) : '';

  const contact = section(1, 'co-contact-title', 'Contact', `
          <p class="co-section__lead">No account needed. We’ll send your order confirmation and tracking here.</p>
          <div class="co-grid">${field({ name: 'email', label: 'Email address', type: 'email', autocomplete: 'email', inputmode: 'email', cls: 'co-span' })}${field({ name: 'mobile', label: 'Mobile number', type: 'tel', autocomplete: 'tel-national', inputmode: 'tel', prefix: '+91', cls: 'co-span', extra: 'maxlength="16"' })}
          </div>
          <label class="co-check">
            <input type="checkbox" name="whatsapp" data-co-whatsapp>
            <span class="co-check__box" aria-hidden="true"></span>
            <span class="co-check__text">Send my order updates on WhatsApp too</span>
          </label>`);

  const address = section(2, 'co-address-title', 'Delivery address', `
          <div class="co-grid">${field({ name: 'name', label: 'Full name', autocomplete: 'name', cls: 'co-span' })}
          <label class="co-check co-span">
            <input type="checkbox" name="samePhone" checked data-co-samephone>
            <span class="co-check__box" aria-hidden="true"></span>
            <span class="co-check__text">Use my mobile number for delivery updates</span>
          </label>${field({ name: 'phone', label: 'Phone number for delivery', type: 'tel', autocomplete: 'tel-national', inputmode: 'tel', prefix: '+91', cls: 'co-span co-phone', extra: 'maxlength="16"' })}${field({ name: 'pin', label: 'PIN code', autocomplete: 'postal-code', inputmode: 'numeric', extra: 'maxlength="6" pattern="[0-9]*"' })}${field({ name: 'house', label: 'House or flat number', autocomplete: 'address-line1' })}${field({ name: 'street', label: 'Street, society or area', autocomplete: 'address-line2', cls: 'co-span' })}${field({ name: 'landmark', label: 'Landmark', optional: true, cls: 'co-span', extra: 'autocomplete="off"' })}${field({ name: 'city', label: 'City or town', autocomplete: 'address-level2' })}
            <div class="field" data-field>
              <label class="field__label" for="co-state">State</label>
              <select class="field__input field__select" id="co-state" name="state" autocomplete="address-level1" required aria-describedby="co-state-error" data-co-state><option value="">Select a state</option></select>
              <p class="field__error" id="co-state-error" data-error hidden></p>
            </div>
            <div class="field co-span">
              <label class="field__label" for="co-country">Country</label>
              <input class="field__input co-readonly" id="co-country" name="country" value="India" readonly aria-describedby="co-country-hint">
              <p class="field__hint co-hint" id="co-country-hint">We deliver across India.${email ? ` Ordering from abroad? Write to <a class="co-inline" href="mailto:${email}">${email}</a> and we’ll quote the shipping.` : ''}</p>
            </div>
          </div>`);

  const delivery = section(3, 'co-delivery-title', 'Delivery method', `
          <fieldset class="co-options" data-co-delivery>
            <legend class="visually-hidden">Delivery method</legend>
          </fieldset>`);

  const payment = section(4, 'co-payment-title', 'Payment', `
          <p class="co-section__lead">Choose how you’d like to pay. You’ll enter the details on our secure payment page: this site never sees or stores them.</p>
          <fieldset class="co-options" data-co-payment>
            <legend class="visually-hidden">Payment method</legend>
          </fieldset>`);

  const body = `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="co-header">
    <a class="co-header__back" href="/sarees" data-co-back>${arrowLeft}<span>Back<span class="co-header__back-long"> to shopping</span></span></a>
    <a class="co-header__logo" href="/" aria-label="Stylissh Naari, home"><img src="/assets/images/logo-dark.png" width="225" height="300" alt="" decoding="async"></a>
    <p class="co-header__secure">${lock}<span>Secure <span class="co-header__secure-long">checkout</span></span></p>
  </header>

  <main id="main" class="co-main">
    <h1 class="visually-hidden">Checkout</h1>
    <noscript><p class="co-notice">Checkout needs JavaScript, which seems to be switched off. Please turn it on and reload, or write to us${email ? ` at <a class="co-inline" href="mailto:${email}">${email}</a>` : ''} to order.</p></noscript>

    <div class="co-state" data-co-loading role="status"><span class="co-spinner" aria-hidden="true"></span><p>Loading your bag…</p></div>

    <div class="co-state co-state--empty" data-co-empty hidden>
      <h2 class="t-h2">Your bag is empty</h2>
      <p>Add a saree to your bag and it will wait for you here.</p>
      <a class="button button--filled" href="/sarees">Explore the sarees</a>
    </div>

    <div class="co-state co-state--error" data-co-error hidden role="alert">
      <h2 class="t-h2">We couldn’t load your bag</h2>
      <p>Check your connection and try again. Your bag is safe.</p>
      <button class="button button--outline" type="button" data-co-retry>Try again</button>
    </div>

    <div class="co-layout" data-co-layout hidden>
      <form class="co-form" data-co-form novalidate aria-label="Checkout details">${contact}${address}${delivery}${payment}
        <div class="co-submit">
          <div class="co-status" data-co-status tabindex="-1" hidden></div>
          <button class="button button--filled button--block co-submit__btn" type="submit" data-co-submit>Continue to payment</button>
          <p class="co-submit__note">${lock}<span>Payment is taken on our secure payment page. We never see or store your card or UPI details.</span></p>
          <p class="co-submit__legal">By continuing you agree to our <a class="co-inline" href="/terms" target="_blank" rel="noopener">Terms</a> and <a class="co-inline" href="/privacy" target="_blank" rel="noopener">Privacy policy</a>. Please read our <a class="co-inline" href="/exchanges" target="_blank" rel="noopener">Returns and exchange policy</a>: we offer exchanges for damage or misprints, within 14 days.</p>
        </div>
      </form>

      <aside class="co-summary" data-co-summary aria-labelledby="co-summary-title">
        <button class="co-summary__toggle" type="button" aria-expanded="false" aria-controls="co-summary-body" data-co-summary-toggle>
          <span class="co-summary__toggle-label">${'<span data-co-toggle-text>Show order summary</span>'}${chevron}</span>
          <span class="co-summary__toggle-total" data-co-toggle-total></span>
        </button>
        <div class="co-summary__body" id="co-summary-body" data-co-summary-body>
          <div class="co-summary__head">
            <h2 class="co-summary__title" id="co-summary-title">Order summary</h2>
            <a class="co-summary__edit" href="/sarees" data-co-edit-bag>Edit bag</a>
          </div>
          <ul class="co-lines" data-co-lines></ul>

          <form class="co-coupon" data-co-coupon novalidate>
            <label class="field__label" for="co-coupon-code">Discount code</label>
            <div class="co-coupon__row">
              <input class="field__input" id="co-coupon-code" name="coupon" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="co-coupon-msg">
              <button class="button button--outline co-coupon__apply" type="submit" data-co-coupon-apply>Apply</button>
            </div>
            <p class="co-coupon__msg" id="co-coupon-msg" data-co-coupon-msg role="status" aria-live="polite" hidden></p>
          </form>

          <dl class="co-totals" data-co-totals></dl>
          <div class="co-summary__pay">${paymentMethods(methods)}</div>
        </div>
      </aside>
    </div>
  </main>

  <footer class="co-footer">
    <nav class="co-footer__links" aria-label="Policies">
      <a href="/exchanges" target="_blank" rel="noopener">Returns and exchanges</a>
      <a href="/shipping" target="_blank" rel="noopener">Shipping</a>
      <a href="/privacy" target="_blank" rel="noopener">Privacy policy</a>
      <a href="/terms" target="_blank" rel="noopener">Terms</a>
    </nav>
    <p class="co-footer__help">Need help? ${email ? `<a class="co-inline" href="mailto:${email}">${email}</a>` : ''}${support.phone ? `${email ? ' · ' : ''}<a class="co-inline" href="tel:${esc(support.phone.replace(/[^+\d]/g, ''))}">${esc(support.phone)}</a>` : ''}</p>
  </footer>`;

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Checkout | Stylissh Naari</title>
  <meta name="description" content="Check out securely at Stylissh Naari.">
  <meta name="robots" content="noindex">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/homepage.css">
  <link rel="stylesheet" href="/assets/css/shop.css">
  <link rel="stylesheet" href="/assets/css/info.css">
  <link rel="stylesheet" href="/assets/css/checkout.css">
  <script>document.documentElement.classList.add('js');</script>
</head>
<body class="co">${body}

  <script src="/assets/js/bag.js" defer></script>
  <script src="/assets/js/checkout-service.js" defer></script>
  <script src="/assets/js/checkout.js" defer></script>
</body>
</html>
`;
}
