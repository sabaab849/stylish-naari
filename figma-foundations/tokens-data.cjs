// Stylissh Naari — design tokens, extracted from the implementation. SINGLE SOURCE for both outputs of generate.cjs:
//   DESIGN-TOKENS-AND-COMPONENT-SPECS.md   (the written spec)
//   plugin/code.js                         (the Figma plugin that builds the FOUNDATIONS page)
// Every value below was read from homepage/assets/css/tokens.css, homepage.css, shop.css, checkout.css and brand-guidelines.md.
// Nothing here is estimated from a screenshot. "Proposed" is used only where the site has no value, and is labelled.

const C = (name, hex, css, role, note = '') => ({ name, hex, css, role, note });

module.exports = {
  brand: {
    name: 'Stylissh Naari',
    spellingNote: 'Spelt "Stylissh Naari" (double s) everywhere on the site (client, 18 Nov 2026). brand-guidelines.md still says "Stylish Naari".',
    essence: 'Banarasi, in the present tense.',
    words: [
      ['Woven', 'Real Banarasi craft: silk, zari, motifs made on a loom. The craft gives the brand its authority.'],
      ['Coloured', 'Jewel tones and bold contrast borders. Colour is the signature, and it comes from the cloth, not the UI.'],
      ['Current', 'Styled, shot and presented as fashion, not as heritage costume.'],
    ],
    isNot: 'Not a bridal house, a heritage museum, a palace fantasy or a discount marketplace.',
    personality: [
      ['Modern', 5], ['Contemporary', 5], ['Minimal', 5], ['Premium', 5], ['Editorial', 4], ['Colourful (imagery only)', 5],
      ['Traditional', 3], ['Heritage', 3], ['Luxury', 2], ['Playful', 2], ['Ornate', 1], ['Decorative UI', 1],
    ],
    principles: [
      'Restraint over ornament: premium comes from scale, space and craft, never decoration. No motifs, frames, dividers or pattern fills in the UI.',
      'The sarees carry the colour. The UI is Ivory, Stone and Ink. Rule of thumb: remove the photography and the site should feel empty.',
      'Colour ratio on any screen: about 75% Ivory/Stone, 20% photography, 5% Ink.',
      'No gold anywhere in the UI. Gold appears only as zari inside photographs.',
      'Corners: 0 for images and sections, 2px for buttons and inputs. No shadows; hairlines instead.',
      'Headings in Title Case, buttons in sentence case, UPPERCASE only for eyebrows and approved campaign headlines.',
    ],
    logo: 'assets/images/logo-dark.png (ink, for the Ivory header) and logo.png (white, over the hero). Emblem + script wordmark, centred in the header, 62px tall on tablet and up, 54px on phones.',
  },

  // role: how each token answers the brief's categories. "—" = the site has no such colour (not invented).
  colours: {
    foundation: [
      C('color/bg', '#F6F1EA', '--color-bg', 'Primary background', 'Ivory. The page.'),
      C('color/surface', '#EDE5DA', '--color-surface', 'Secondary background', 'Stone.'),
      C('color/warm-white', '#FAF8F5', '--color-warm-white', 'Elevated surface', 'Warm White. Raised surfaces on Ivory: the floating header.'),
      C('color/surface-2', '#E2D7C8', '--color-surface-2', 'Surface hover / skeleton', 'Sand.'),
      C('color/text', '#1F1A16', '--color-text', 'Primary text', 'Ink.'),
      C('color/text-secondary', '#4A413A', '--color-text-secondary', 'Secondary text', 'Umber.'),
      C('color/text-muted', '#6E645B', '--color-text-muted', 'Muted text', 'Taupe Grey. AA on Ivory.'),
      C('color/border', '#DDD3C6', '--color-border', 'Border and divider', 'Linen hairline. Same token for borders and dividers.'),
      C('color/border-strong', '#B9AB9A', '--color-border-strong', 'Strong border', 'Clay Line. Never used for text.'),
      C('color/ivory', '#F6F1EA', '--color-ivory', 'Text on image or dark', ''),
      C('color/ink', '#1F1A16', '--color-ink', 'Dark section background', ''),
      C('color/ink-muted', '#A89C90', '--color-ink-muted', 'Muted text on ink', ''),
      C('color/ink-border', '#3A332D', '--color-ink-border', 'Hairline on ink', ''),
    ],
    interactive: [
      C('color/accent', '#1F1A16', '--color-accent', 'Primary / accent (the accent is ink)', 'Buttons.'),
      C('color/accent-hover', '#3D342D', '--color-accent-hover', 'Button hover', ''),
      C('color/accent-contrast', '#F6F1EA', '--color-accent-contrast', 'Text on accent', ''),
      C('color/focus', '#1F1A16', '--color-focus', 'Focus', ''),
    ],
    functional: [
      C('color/error', '#A3302A', '--color-error', 'Error', ''),
      C('color/success', '#3F5B3A', '--color-success', 'Success', ''),
    ],
    studio: [
      C('studio/clay', '#C99E7A', '--color-studio-clay', 'Campaign backgrounds only', ''),
      C('studio/plaster', '#E4CBA8', '--color-studio-plaster', 'Campaign backgrounds only', ''),
      C('studio/umber', '#6A4A36', '--color-studio-umber', 'Campaign backgrounds only', ''),
    ],
    story: [
      C('story/rani', '#A3175F', '--story-rani', 'Colour Story only', ''), C('story/marigold', '#D9531E', '--story-marigold', 'Colour Story only', ''),
      C('story/chartreuse', '#B3A21A', '--story-chartreuse', 'Colour Story only', ''), C('story/rose', '#C9607E', '--story-rose', 'Colour Story only', ''),
      C('story/wine', '#4A0E1C', '--story-wine', 'Colour Story only', ''), C('story/indigo', '#1E2150', '--story-indigo', 'Colour Story only', ''),
      C('story/sindoor', '#8E1B2C', '--story-sindoor', 'Colour Story only', ''), C('story/pink', '#DE9A91', '--story-pink', 'Colour Story only', 'Second shoot'),
      C('story/coral', '#D5603B', '--story-coral', 'Colour Story only', 'Second shoot'), C('story/lavender', '#B48CC6', '--story-lavender', 'Colour Story only', 'Second shoot'),
      C('story/olive', '#8E8960', '--story-olive', 'Colour Story only', 'Second shoot'), C('story/plum', '#4B2040', '--story-plum', 'Colour Story only', 'Second shoot'),
      C('story/emerald', '#12382D', '--story-emerald', 'Colour Story only', 'Second shoot'), C('story/ivory', '#E3CDB4', '--story-ivory', 'Colour Story only', 'Second shoot'),
      C('story/black', '#1C1616', '--story-black', 'Colour Story only', 'Second shoot'),
    ],
    // Page-scoped: checkout.css redefines the tokens on body.co (client, Dec 2026). Same names, warmer values.
    checkout: [
      C('checkout/bg', '#F6F0E7', '--color-bg', 'Checkout page background', 'Overrides color/bg on body.co.'),
      C('checkout/surface', '#EFE7DA', '--color-surface', 'Order summary, selected rows', 'Champagne.'),
      C('checkout/surface-2', '#E3D8C8', '--color-surface-2', 'Thumbnails, disabled, skeleton', ''),
      C('checkout/input', '#F4EEE4', '--co-input', 'Input fill, unselected option row', 'A whisper off the page ivory. Inside the summary panel, fields use checkout/bg.'),
      C('checkout/hover', '#EFE7DA', '--co-hover', 'Option row hover', 'Champagne.'),
      C('checkout/border', '#D8CABB', '--color-border', 'Input border, dividers', ''),
      C('checkout/border-strong', '#A79785', '--color-border-strong', 'Focus and selected border', ''),
      C('checkout/text', '#302820', '--color-text', 'Espresso: text, button fill', ''),
      C('checkout/text-secondary', '#5A4E43', '--color-text-secondary', 'Secondary text', ''),
      C('checkout/text-muted', '#70655A', '--color-text-muted', 'Muted text (4.6:1 on Champagne)', ''),
      C('checkout/accent-hover', '#473C32', '--color-accent-hover', 'Primary button hover', ''),
    ],
  },
  notDefined: ['Warning', 'Information', 'Gold (deliberately absent from the UI)', 'Dark mode (the site has none)'],

  fonts: [
    { token: '--font-display', family: 'Inter Tight', weights: 'Regular 400, Medium 500, Semi Bold 600 (header navigation only)', use: 'Headlines, product names, navigation, buttons, eyebrows, labels' },
    { token: '--font-body', family: 'Inter', weights: 'Regular 400, Medium 500', use: 'Paragraphs, descriptions, captions, form text' },
    { token: '--font-accent', family: 'Instrument Serif', weights: 'Italic 400 only', use: 'One or two words of emphasis in a headline; the PDP name meaning' },
  ],
  // d = desktop (1440) px, m = phone (390) px. Sizes are fluid clamp() values on the site; these are the rendered ends.
  type: [
    { key: 'Display', fam: 'display', w: 'Regular', d: 104, m: 52, lh: 0.95, ls: -0.035, upper: false, use: 'Rare, very large statements', css: '--font-size-display' },
    { key: 'H1', fam: 'display', w: 'Regular', d: 64, m: 36, lh: 1.0, ls: -0.03, upper: false, use: 'Page titles (collection, product name)', css: '--font-size-h1' },
    { key: 'Headline Caps', fam: 'display', w: 'Regular', d: 60, m: 32, lh: 0.98, ls: -0.015, upper: true, use: 'Uppercase campaign headlines: hero, banners', css: '--font-size-headline-caps' },
    { key: 'H2', fam: 'display', w: 'Regular', d: 40, m: 28, lh: 1.08, ls: -0.02, upper: false, use: 'Section headings', css: '--font-size-h2' },
    { key: 'H3', fam: 'display', w: 'Medium', d: 21, m: 18, lh: 1.25, ls: -0.01, upper: false, use: 'Card titles, sub-headings, footer heading', css: '--font-size-h3' },
    { key: 'Body Large', fam: 'body', w: 'Regular', d: 19, m: 17, lh: 1.6, ls: 0, upper: false, use: 'Intro paragraphs, banner lines (CLAUDE.md says 1.5 to 1.6)', css: '--font-size-body-lg' },
    { key: 'Body', fam: 'body', w: 'Regular', d: 16, m: 15, lh: 1.6, ls: 0, upper: false, use: 'Body copy', css: '--font-size-body' },
    { key: 'Product Name', fam: 'display', w: 'Medium', d: 15, m: 14, lh: 1.3, ls: 0, upper: false, use: 'Product card name', css: '--font-size-product' },
    { key: 'Product Descriptor', fam: 'body', w: 'Regular', d: 15, m: 14, lh: 1.4, ls: 0, upper: false, use: 'Product card descriptor (muted)', css: '--font-size-product' },
    { key: 'Product Price', fam: 'body', w: 'Regular', d: 15, m: 14, lh: 1.3, ls: 0, upper: false, use: 'Price, tabular numerals', css: '--font-size-product' },
    { key: 'Header Nav', fam: 'display', w: 'Semi Bold', d: 15, m: 14, lh: 1.2, ls: 0, upper: false, use: 'Header links (hidden on phones). 14px on tablet, 15px from 1280', css: '--font-size-header-nav' },
    { key: 'Nav and Button', fam: 'display', w: 'Medium', d: 14, m: 14, lh: 1.2, ls: 0.01, upper: false, use: 'Filter and sort controls, form labels, buttons, text links', css: '--font-size-nav / --font-size-button' },
    { key: 'Caption', fam: 'body', w: 'Regular', d: 13, m: 12, lh: 1.45, ls: 0, upper: false, use: 'Captions, notes, legal', css: '--font-size-caption' },
    { key: 'Eyebrow', fam: 'display', w: 'Medium', d: 12, m: 11, lh: 1.2, ls: 0.14, upper: true, use: 'Uppercase eyebrows and labels', css: '--font-size-eyebrow' },
    { key: 'Accent Serif Italic', fam: 'serif', w: 'Italic', d: 40, m: 28, lh: 1.08, ls: -0.02, upper: false, use: 'Emphasis words inside a headline (size follows the headline it sits in)', css: '--font-accent' },
  ],
  typeNotDefined: 'H4, H5 and H6 are not defined: the site uses H3 for every sub-heading. Input fields are 16px so phones do not zoom. Body text never goes below 15px; no text below 11px.',

  // fixed steps, then the fluid scale (min = phone, max = desktop)
  spacingFixed: [['spacing/1', 4], ['spacing/2', 8], ['spacing/3', 12], ['spacing/4', 16], ['spacing/5', 24], ['spacing/6', 32], ['spacing/7', 40], ['spacing/8', 48], ['spacing/9', 64], ['spacing/10', 96, '64 to 96, fluid'], ['spacing/11', 112, '80 to 112, fluid'], ['spacing/12', 160]],
  spacingFluid: [['space/2xs', 4, 4], ['space/xs', 12, 8], ['space/sm', 16, 12], ['space/md', 24, 16], ['space/lg', 32, 24], ['space/xl', 48, 32], ['space/2xl', 64, 40], ['space/3xl', 80, 48], ['space/section', 96, 56], ['space/section-header-gap', 32, 20]],
  spacingUse: {
    'space/2xs': 'Hairline offsets, icon to label', 'space/xs': 'Gallery gaps, tight stacks', 'space/sm': 'Label to value, image to caption', 'space/md': 'Component padding, card text',
    'space/lg': 'Between groups inside a section', 'space/xl': 'Heading block to content, panel padding', 'space/2xl': 'Large internal breaks', 'space/3xl': 'Page-title blocks',
    'space/section': 'Between sections, every page', 'space/section-header-gap': 'Section heading to its content',
  },
  // the brief's reference scale vs what the site has
  spacingCompare: [[4, 'spacing/1 and space/2xs'], [8, 'spacing/2 and space/xs (min)'], [12, 'spacing/3 and space/sm (min)'], [16, 'spacing/4, space/sm (max) and space/md (min)'], [24, 'spacing/5, space/md (max) and space/lg (min)'], [32, 'spacing/6, space/lg (max) and space/xl (min)'], [40, 'spacing/7 and space/2xl (min)'], [48, 'spacing/8, space/xl (max) and space/3xl (min)'], [64, 'spacing/9 and space/2xl (max)'], [80, 'space/3xl (max) and spacing/11 (min). Not a fixed step']],

  layout: {
    container: 1440, headerHeight: [76, 64], headerCompact: [56, 48], announcement: 36,
    breakpoints: [
      ['Phone', '0 to 767', 4, 16, 12, 'Page margin 16, 4 columns'],
      ['Tablet', '768 to 1023', 8, 32, 16, '8 columns'],
      ['Laptop', '1024 to 1279', 12, 40, 20, '12 columns'],
      ['Desktop', '1280 and up', 12, 48, 24, 'Container 1440 + 2 x 48 margin (1536 max), centred'],
    ],
    other: ['Extra breakpoints in use: 479, 519 (checkout options), 640, 1600.', 'Product grids: homepage New Arrivals 2 columns on phone, 3 on tablet, 4 from 1024 with every second card dropped 40px; shop page 3 columns beside the filter sidebar from 1024, 2 on phone.', 'Checkout: form column up to 40rem, summary 360 to 440px, 1200px frame; summary sticky from 1024.'],
  },

  radius: [['radius/none', 0, 'Images, sections, cards'], ['radius/sm', 2, 'Buttons, inputs, the default'], ['radius/checkout', 3, 'Checkout inputs, rows, panel (page-scoped)'], ['radius/full', 999, 'Circles: detail circles, badges, radio, avatar-style chips']],
  borders: [['1px color/border', 'Inputs, header on scroll, drawer edges. Never around cards or images'], ['1px color/border-strong', 'Selected / focus borders, checkboxes, outline controls'], ['1px color/ink', 'Outline button']],
  elevation: [
    ['None', 'No box-shadow on cards, buttons, images (brand rule).'],
    ['Hairline ring', '0 0 0 1px color/border. Drawers, modals, floating header.'],
    ['Overlay', 'Ink at 30% behind drawers: rgba(31, 26, 22, 0.30).'],
    ['Focus ring (site)', 'Border becomes Ink + 2px ring (brand guideline 12.9).'],
    ['Focus halo (checkout)', '0 0 0 3px rgba(112, 101, 90, 0.38) with border #A79785.'],
  ],

  crops: [
    ['Full-body vertical', 3, 4, 'Product cards, PDP main, New Arrivals'],
    ['Medium portrait', 4, 5, 'Shop by Edit (large), PDP secondary'],
    ['Textile detail', 1, 1, 'Edit tiles (small), card hover, detail circles'],
    ['Textile detail wide', 5, 4, 'Border meeting body, pallu fall'],
    ['Textile macro', 3, 5, 'Colour Story, Art of Banarasi'],
    ['Wide campaign', 16, 9, 'Hero, campaign banners (21:9 ultra-wide)'],
    ['Film / reel', 9, 16, 'Product reels, phone hero film'],
  ],
  imagery: [
    'Saree photography: real Banarasi sarees styled as fashion, jewel colour in the cloth, warm studio light. Full drape and hem visible.',
    'AI model photography: 1024 x 1536 originals, first slide of a product, captioned "Styled imagery for representation". Real photos are captioned "Actual product photograph".',
    'Detail close-ups: fabric, border, motif and "as styled", cut as 720 x 720 circles (radius full).',
    'Product video: portrait 9:16 reels, 1080 x 1920, 25fps, light stabilisation, no sound unless supplied.',
    'object-fit: cover everywhere; never crop through the face, hands or the hem border; never cut a motif in half at the frame edge.',
    'Image placeholder / backing colour: color/surface (Stone). Image radius: 0. Hover: scale 1.03 over 1200ms.',
  ],

  icons: {
    family: 'Lucide-style outline icons, drawn inline as SVG.',
    stroke: '1.5px stroke, round caps and joins (header icons 1.25px at 18px).',
    sizes: '20px in the UI (18px in the header), on a 24px viewBox, 44px touch targets.',
    set: [
      ['Search', '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>', 'Navigation'],
      ['Wishlist', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', 'Navigation'],
      ['Account', '<circle cx="12" cy="8" r="4.5"/><path d="M20 21a8 8 0 0 0-16 0"/>', 'Navigation'],
      ['Bag', '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>', 'Commerce'],
      ['Menu', '<path d="M3 7h18M3 12h18M3 17h18"/>', 'Navigation'],
      ['Close', '<path d="M18 6 6 18M6 6l12 12"/>', 'Utility'],
      ['Chevron', '<path d="m6 9 6 6 6-6"/>', 'Utility'],
      ['Arrow left', '<path d="M19 12H5M11 6l-6 6 6 6"/>', 'Utility'],
      ['Lock', '<rect x="4.5" y="10.5" width="15" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', 'Commerce (checkout)'],
    ],
  },

  motion: [['--duration-fast', '200ms'], ['--duration-base', '400ms'], ['--duration-slow', '800ms'], ['--duration-slower', '1200ms'], ['--ease-out', 'cubic-bezier(0.22, 1, 0.36, 1)'], ['--ease-in-out', 'cubic-bezier(0.65, 0, 0.35, 1)'], ['--hover-zoom', '1.03']],

  // Component specs (homepage.css, shop.css, checkout.css, brand-guidelines 12.x)
  components: [
    { name: 'Button, filled', spec: ['Height 48, padding 0 24, radius 2', 'Fill color/accent, text color/accent-contrast', 'Type: Nav and Button (Inter Tight 500, 14px, +0.01em), sentence case', 'Hover: color/accent-hover (200ms ease-out)', 'Disabled: fill color/surface-2, text color/text-muted', 'Commerce actions only: Add to bag, Checkout, newsletter submit. One per view'] },
    { name: 'Button, outline', spec: ['Same size as filled; 1px color/ink border, transparent fill', 'Checkout theme: 1px checkout/border-strong, hover fill ink at 6%'] },
    { name: 'Text link', spec: ['Nav and Button type, Ink, arrow glyph after with 6px gap', 'Hover: 1px underline from left (400ms), arrow nudges 4px', 'Underlined variant: 1px underline, 3px offset', 'Minimum touch target 44 x 44'] },
    { name: 'Input', spec: ['Height 48, padding 12 16, 1px color/border, radius 2, fill color/bg, 16px text', 'Hover: border color/text-muted', 'Focus: border Ink + ring (site)',
      'Checkout: underline-only fields, no fill and no box: 1px bottom line checkout/border-strong, hover and focus line checkout/text-muted (2px on focus), error line color/error; +91 prefix sits on the same line behind a short hairline', 'Error: 1px color/error + message below in Caption, color/error', 'Label above: Nav and Button type'] },
    { name: 'Checkout option row (payment, delivery)', spec: ['Rows inside one 1px checkout/border frame, radius 3, hairline between rows', 'Default fill checkout/input; hover checkout/hover; selected checkout/surface with inset 1px checkout/border-strong', 'Radio 18px, 1px border-strong, 8px espresso dot when selected; logos right-aligned'] },
    { name: 'Product card', spec: ['No container: the image is the card. Image 3:4, radius 0, color/surface backing', 'Text 16px below: title (Product Name) , 4px, descriptor (muted), 8px, price (tabular)', 'Hover: image scale 1.03 over 1200ms. Wishlist heart top-right on a flat ivory chip; Quick add across the foot on hover (touch: always)'] },
    { name: 'Header', spec: ['Height 76 (64 phone), solid color/bg, hairline below; logo centred 62px (54 phone)', 'Left: Shop, Edits, Craft, About (Header Nav, 600). Right: Search + icons 18px / 1.25 stroke, 40px targets', 'Over the hero it is see-through with white logo until the page scrolls'] },
    { name: 'Announcement bar', spec: ['Height 36, Eyebrow type, uppercase, tracked, color/text-muted on color/bg', 'Homepage: absolute over the hero, ivory words on a soft top shade (0.44 to 0 over 140px)'] },
    { name: 'Order summary (checkout)', spec: ['Panel checkout/surface, 1px checkout/border, radius 3, padding 24 to 32', 'Lines: 64px 3:4 thumbnail, name (Product Name), descriptor, qty stepper (1px border, 32px buttons), price right', 'Total in H3 size, Inter Tight 500'] },
  ],

  states: [
    ['Hover', 'Subtle only: border or fill moves one step; links underline in; images scale 1.03. Never a dramatic colour shift.'],
    ['Focus', 'Always visible. Site: Ink border + 2px ring. Checkout: taupe border + soft halo; keyboard focus on rows and links is a 2px taupe outline.'],
    ['Selected', 'Checkout rows: champagne fill + 1px strong border + espresso dot. Filters: Ink checkbox with ivory tick.'],
    ['Disabled', 'color/surface-2 fill, color/text-muted text, not-allowed cursor.'],
    ['Error', '1px color/error border, message below in Caption and color/error, plain language.'],
  ],

  unverified: [
    'Computed styles of the live deployed site were not read (the Figma tool limit was hit before any live inspection). Every value comes from the repository CSS, which is what the deploy is built from.',
    'The logo is an image; the plugin draws a labelled placeholder frame. Photography is not embedded either: the crop frames are placeholders.',
    'Body Large line-height: tokens say 1.6, CLAUDE.md says 1.5 to 1.6. 1.6 is used.',
    'Fluid type sizes are shown at their two rendered ends (390px and 1440px); intermediate widths are clamp() values.',
    'brand-guidelines.md says no card-brand logos and no filled-chip extras in places the shipped site has since added (payment logos, wishlist heart, filters). The built site is treated as the truth.',
  ],
};
