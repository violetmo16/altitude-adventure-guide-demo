/* One function per screen. Each returns HTML from the current state. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const img = (file, alt = '', cls = '') => `<img src="assets/img/${file.includes('.') ? file : file + '.png'}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}>`;

/* Figma exports icons without their padding: [width, height, size of the box they were drawn for] */
const ICONS = {
  'chevron-left-20': [6.5, 11.5, 20], 'chevron-right': [7.5, 13.5, 24], 'arrow-prev': [7.5, 13.5, 24], 'arrow-next': [7.5, 13.5, 24],
  'chevron-left-white': [5, 9, 16], 'chevron-right-white': [5, 9, 16],
  'arrow-right-white': [15.5, 13.5, 24], 'arrow-right-white-20': [13.17, 11.5, 20],
  'check-16': [10.83, 7.83, 16], 'check-white': [12, 8.63, 18], pin: [15.5, 20, 24], close: [13.5, 13.5, 24], edit: [16.5, 16.5, 24],
  bookmark: [13.5, 17, 24], 'bookmark-filled': [13.5, 17, 24], 'bookmark-filled-white': [13.5, 17, 24],
  dashboard: [17.5, 17.5, 24], orders: [19.5, 19.5, 24], credits: [20.5, 12.5, 24], address: [19.5, 18, 24], settings: [19.5, 19.5, 24],
  'truck-22': [17.88, 12.83, 22], 'thumb-22': [16.53, 16.5, 22], 'box-22': [16.04, 17.88, 22], 'help-22': [17.88, 17.88, 22],
};
function icon(name, box = 24) {
  const [w, h, base] = ICONS[name] || [24, 24, 24];
  const k = box / base;
  return `<span class="icon" style="width:${box}px;height:${box}px"><img src="assets/icons/${name}.svg" alt="" width="${+(w * k).toFixed(2)}" height="${+(h * k).toFixed(2)}"></span>`;
}

/* ---------- Shared pieces ---------- */
/* No data-act means "not in the demo": the click handler shows the message. */
const button = (label, style, act = '', more = '') => `<button type="button" class="btn ${style}"${act ? ` data-act="${act}"` : ''} ${more}>${label}</button>`;
const link = (label, act = '', more = '') => `<button type="button" class="link"${act ? ` data-act="${act}"` : ''} ${more}>${label}</button>`;
const go = (label, style, hash, more = '') => `<a class="btn ${style}" href="${hash}" ${more}>${label}</a>`;
const backLink = (label, hash) => `<a class="back" href="${hash}">${icon('chevron-left-20', 20)}${label}</a>`;
const statusDot = (status) => `<span class="status ${status}">${status === 'ready' ? icon('check-white', 18) : status === 'saved' ? icon('bookmark-filled', 18) : ''}</span>`;
const STATUS_TEXT = { ready: 'ready', saved: 'saved, not bought yet', needed: 'needed' };
const demoNote = (text) => `<p class="demo-note"><strong>Demo limitation:</strong> ${text}</p>`;

function viewHeader() {
  return `
  <div class="announce">
    <button type="button" data-act="announce" data-step="-1" aria-label="Previous message">${icon('chevron-left-white', 16)}</button>
    <a href="#">${esc(DATA.announcements[state.announcement])}</a>
    <button type="button" data-act="announce" data-step="1" aria-label="Next message">${icon('chevron-right-white', 16)}</button>
  </div>
  <div class="bar">
    <a href="#/" class="logo" aria-label="Altitude Sports, homepage"><img src="assets/icons/logo.svg" width="108" height="40" alt=""></a>
    <button type="button" class="search">${icon('search')}<span>Search for a product, brand, or category</span></button>
    <button type="button" class="locale">${icon('locale')}CA(en)</button>
    <button type="button" class="account" data-act="account" aria-haspopup="dialog">${DATA.shopper}</button>
    <button type="button" class="bag" aria-label="Shopping bag">${icon('bag')}</button>
  </div>
  <nav class="topnav" aria-label="Main">${DATA.nav.map((n) => `<a href="#">${n}</a>`).join('')}</nav>`;
}

function viewFooter() {
  return `
  <div class="footer-in">
    <div class="footer-top">
      <div class="footer-brand">
        <img src="assets/icons/logo.svg" width="108" height="40" alt="Altitude Sports">
        <p>Canada’s leading online retailer for life in the city and the outdoors.</p>
        <div class="bcorp" role="img" aria-label="Certified B Corporation">
          ${[['41.49', '41.48', '8.35', '19.5'], ['41.4', '6.87', '8.4', '61.3'], ['41.51', '7.83', '8.4', '8.2'], ['41.52', '6.74', '8.4', '71.6']]
            .map(([w, h, l, t], i) => `<img src="assets/icons/bcorp-${i + 1}.svg" width="${w}" height="${h}" style="left:${l}px;top:${t}px" alt="">`).join('')}
        </div>
      </div>
      ${DATA.footer.map(([title, links]) => `<div class="footer-col"><h2>${title}</h2><ul>${links.map((l) => `<li><a href="#">${esc(l)}</a></li>`).join('')}</ul></div>`).join('')}
    </div>
    <div class="social">${['Instagram', 'YouTube', 'TikTok'].map((s) => `<a href="#" aria-label="${s}"><img src="assets/icons/${s.toLowerCase()}.svg" width="20" height="20" alt=""></a>`).join('')}</div>
    <div class="legal"><span>©2026 Altitude Sports.</span><a href="#">Terms of use</a><a href="#">Privacy Policy</a><a href="#">Cookies</a></div>
  </div>`;
}

/* ---------- Homepage ---------- */
const productCard = (p) => `
  <a href="#" class="product">
    <span class="product-photo">${img(p.img)}${p.off ? `<span class="off">${p.off}</span>` : ''}</span>
    <span class="product-info">
      <span class="thumbs">${p.thumbs.map((t) => `<span>${img(t)}</span>`).join('')}${p.more ? `<em>${p.more}</em>` : ''}</span>
      ${p.isNew ? '<span class="new">New</span>' : ''}
      <strong class="brand">${p.brand}</strong>
      <span class="name">${esc(p.name)}</span>
      <span class="price${p.was ? ' sale' : ''}">${money(p.price)}${p.was ? ` <s>${money(p.was)}</s>` : ''}</span>
      ${p.reviews ? `<span class="stars" aria-label="${p.reviews} reviews">${'<img src="assets/icons/star-12.svg" width="12" height="12" alt="">'.repeat(5)}<span>(${p.reviews})</span></span>` : ''}
    </span>
  </a>`;

const carousel = (title, key, items, { shopAll = false, gap = '' } = {}) => `
  <section class="carousel ${gap}" aria-label="${title}">
    <div class="section-head"><h2>${title}</h2>
      <div>${shopAll ? button('Shop all', 'soft') : ''}
        <span class="arrows">
          <button type="button" data-act="scroll" data-step="-1" data-target="${key}" aria-label="Previous" disabled>${icon('arrow-prev')}</button>
          <button type="button" data-act="scroll" data-step="1" data-target="${key}" aria-label="Next">${icon('arrow-next')}</button>
        </span>
      </div>
    </div>
    <div class="track" id="${key}">${items}</div>
  </section>`;

const promo = (file, title, text, buttons, cls = '') => `
  <div class="promo ${cls}">${img(file)}<div><h2>${title}</h2><p>${text}</p><div class="promo-actions">${buttons.map((b) => button(b, 'inverse')).join('')}</div></div></div>`;

const checklistPreview = () => `
  <a class="preview" href="#/checklist">
    <strong>${esc(tripName())}</strong>
    ${DATA.essentials.map((e) => `<span class="preview-row">${statusDot(statusOf(e.id))}<span>${e.name}<span class="sr">, ${STATUS_TEXT[statusOf(e.id)]}</span></span></span>`).join('')}
  </a>`;

function viewHome() {
  const visible = listVisible();
  return `<div class="home">
    <h1 class="sr">Altitude Sports homepage</h1>
    <section class="hero">
      <div class="hero-text"><div><h2>Holiday Gift Guide</h2><p>The art of winter gift-giving, with ideas for every adventurer and all personalities.</p></div>${button('Shop now', 'outline clear w120')}</div>
      <div class="hero-photo">${img('m-hero')}</div>
    </section>

    <section class="guide" aria-label="Adventure Guide">
      <div class="guide-text">
        <div><h2>${visible ? 'Pick up where you left off' : 'Not sure what to pack?'}</h2>
        <p>${visible ? homeMessage() : 'Tell us about your trip. We’ll build a checklist and help you choose the gear.'}</p></div>
        ${visible ? go('View my list', 'primary large w240', '#/checklist') : go('Plan my adventure', 'primary large w240', '#/activity')}
      </div>
      <div class="guide-photo">${img('a-hiking')}${visible ? checklistPreview() : ''}</div>
    </section>

    ${carousel('Our selection', 'selection', DATA.selection.map(productCard).join(''), { shopAll: true })}
    ${carousel('Shop by Category', 'categories', DATA.categories.map(([label, file]) => `<a href="#" class="category">${img(file)}<span class="category-label"><span>${esc(label)}</span><span class="pill">${icon('arrow-right-white')}</span></span></a>`).join(''), { gap: 'wide' })}

    <section class="promos gap40">
      ${promo('m-giftcard', 'Get a $20 credit when you buy a $100 gift card.', 'Giving pays off', ['Buy now'])}
      ${promo('m-early', 'Early Boxing Day Deals', 'Why wait? Get first picks on a wide selection of discounted items.', ['Shop now'])}
    </section>

    ${carousel('Top Picks For You', 'toppicks', DATA.topPicks.map(productCard).join(''))}

    <section class="story">
      <div class="story-photo">${img('m-story')}<img class="story-logo" src="assets/icons/tnf-story.svg" width="150" height="26" alt="Altitude Sports and The North Face"></div>
      <div class="story-text"><div><h2>From Newcomer to Natural Selection Contender</h2><p>Follow Mateo Massitti’s journey to take on some of the world’s best riders at Natural Selection.</p></div>${button('Watch the film', 'inverse')}</div>
    </section>

    <section class="promos">
      ${promo('m-boots', 'Winter Boots', 'Lightweight, well-insulated and comfortable, from the city to the trails.', ['Shop Women’s', 'Shop Men’s'])}
      ${promo('m-ski', 'Ski &amp; Snowboard', 'Clothing and gear for a full season in the mountains.', ['Shop now'])}
    </section>

    <section class="brands"><h2>Brands Spotlight</h2>
      <div>${DATA.brands.map(([name, file]) => `<a href="#" class="brand-tile">${img(file)}<img class="brand-logo" src="assets/icons/${file}.svg" alt="${name}"></a>`).join('')}</div>
    </section>

    <section class="services">${DATA.services.map(([file, title, text]) => `<a href="#"><span class="service-icon"><img src="assets/icons/${file}.svg" alt=""></span><strong>${title}</strong><span>${text}</span></a>`).join('')}</section>

    <section class="pills"><h2>Categories</h2><div>${DATA.categoryPills.map((c) => `<a href="#">${c}</a>`).join('')}</div></section>
  </div>`;
}

/* ---------- Step 1: activity ---------- */
const stepBar = (back, step) => `
  <div class="stepbar">${back}
    <div class="steps"><p>Step ${step} of 2</p><div><span class="on"></span><span${step === 2 ? ' class="on"' : ''}></span></div></div><span></span>
  </div>`;

function viewActivity() {
  return `<div class="page activity">
    ${stepBar(backLink('Homepage', '#/'), 1)}
    <h1>What are you planning?</h1>
    <div class="tiles">${DATA.activities.map((a) => `
      <a class="tile" href="${a.works ? '#/trip' : '#'}">${img(a.img)}<strong>${esc(a.label)}</strong><span class="pill">${icon('arrow-right-white-20', 20)}</span></a>`).join('')}</div>
  </div>`;
}

/* ---------- Step 2: trip details ---------- */
function options(name, values, { multi = false, selected, label, hint } = {}) {
  const chip = (v) => `<label class="chip"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${esc(v)}"${[].concat(selected).includes(v) ? ' checked' : ''}><span>${icon('check-16', 16)}${v}</span></label>`;
  const rows = Array.isArray(values[0]) ? values : [values];
  return `<fieldset><legend>${label}</legend>${hint ? `<p class="hint">${hint}</p>` : ''}${rows.map((r) => `<div class="chips">${r.map(chip).join('')}</div>`).join('')}</fieldset>`;
}

function viewTrip() {
  const f = state.tripForm, o = DATA.tripOptions;
  const editing = state.trip && !state.planningAnother;
  return `<div class="page trip">
    ${stepBar(editing ? backLink('Back to checklist', '#/checklist') : backLink('Activity', '#/activity'), 2)}
    <h1>Tell us about your hike</h1>
    <form id="trip-form" novalidate>
      <div class="field">
        <label for="destination">Destination</label>
        <div class="box">${icon('pin')}<input id="destination" name="destination" type="text" autocomplete="off" value="${esc(f.destination)}" aria-describedby="destination-error"></div>
        <p class="error" id="destination-error" hidden>Enter where you’re going.</p>
      </div>
      ${options('season', o.season, { selected: f.season, label: 'When are you going?' })}
      ${options('length', o.length, { selected: f.length, label: 'How long?' })}
      ${options('weather', [o.temperature, o.conditions], { multi: true, selected: f.weather, label: 'What weather do you expect?', hint: 'Choose all that apply.' })}
      ${options('sleeping', o.sleeping, { selected: f.sleeping, label: 'Where are you sleeping?' })}
      <div class="submit">
        <button type="submit" class="btn primary large">${editing ? 'Update my checklist' : 'Create my checklist'}</button>
        ${state.trip && state.planningAnother ? demoNote(`only one list is kept at a time, so this one replaces ${esc(tripName())}.`) : ''}
      </div>
    </form>
  </div>`;
}

/* ---------- Checklist ---------- */
function viewChecklist() {
  const jacket = savedJacket();
  return `<div class="page checklist">
    <div class="checklist-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/lists">My Lists</a><span>/</span><span>${esc(tripName())}</span></nav>
      ${renaming ? renameForm() : `<div class="title"><h1>${esc(tripName())}</h1><button type="button" class="pencil" data-act="rename" data-focus="rename" aria-label="Rename list">${icon('edit')}</button></div>`}
      <p>${esc(checklistIntro())}<br>Check off what you already own and use the specs below to narrow down the rest.</p>
      ${demoNote(DATA.checklistNote)}
    </div>
    <div class="columns">
      <div>
        <div class="list-head"><h2>Essentials</h2>${button('Fill from past orders', 'outline', 'fill', 'data-focus="fill"')}</div>
        <ul class="rows">${DATA.essentials.map(essentialRow).join('')}</ul>
        <h2 class="nice">Nice to have</h2>
        <ul class="rows">${DATA.niceToHave.map((n) => `
          <li class="row"><div class="row-main"><div class="row-text"><h3>${n.name}</h3><p>${n.desc}</p></div>
          <div class="row-actions">${link('Not needed')}${button('Add', 'outline')}</div></div></li>`).join('')}</ul>
      </div>
      <aside class="panel" aria-label="List progress">
        <div class="progress"><p><strong>${readyText()}</strong></p><div class="bars" aria-hidden="true">${DATA.essentials.map((_, i) => `<span${i < readyCount() ? ' class="on"' : ''}></span>`).join('')}</div>
        ${jacket ? `<p class="small">1 jacket saved, ${money(jacket.price)}</p>` : ''}</div>
        ${button('Edit trip', 'outline', 'edit-trip')}
        <div class="panel-help"><strong>Not sure about something?</strong>${link('Ask an expert')}</div>
      </aside>
    </div>
  </div>`;
}

function renameForm() {
  return `<form id="rename-form" novalidate>
    <h1 class="sr">${esc(tripName())}</h1>
    <div class="title"><input id="list-name" type="text" maxlength="40" autocomplete="off" value="${esc(renaming.draft)}" data-focus="list-name" aria-label="List name" aria-describedby="name-error"${renaming.error ? ' aria-invalid="true"' : ''}>
      <button type="submit" class="btn primary">Save</button>${link('Cancel', 'rename-cancel')}</div>
    <p class="error" id="name-error"${renaming.error ? '' : ' hidden'}>Enter a name for your list.</p>
  </form>`;
}

function essentialRow(e) {
  const status = statusOf(e.id);
  const order = state.have[e.id] === 'order' && DATA.orders.find((o) => o.item === e.id);
  const these = e.plural ? 'these' : 'this';
  const focus = `data-focus="${e.id}" data-id="${e.id}"`;
  const desc = status === 'ready' ? `You have ${these}.${order ? ` Ordered ${order.date}.` : ''}`
    : status === 'saved' ? 'Saved, not bought yet.'
    : e.id === 'jacket' ? jacketAdvice() : e.desc;
  const actions = status === 'ready' ? link('Undo', 'undo-have', `${focus} aria-label="Undo, ${e.name}"`)
    : status === 'saved' ? `<a class="link" href="#/picks">See other picks</a>`
    : link('I have this', 'have', `${focus} aria-label="I have this, ${e.name}"`)
      + button('Help me choose', 'outline', e.id === 'jacket' ? 'find-jacket' : '', `aria-label="Help me choose, ${e.name}"`);
  return `<li class="row"><div class="row-main">${statusDot(status)}
      <div class="row-text"><h3>${e.name}<span class="sr">, ${STATUS_TEXT[status]}</span></h3><p>${desc}</p></div>
      <div class="row-actions">${actions}</div></div>
    ${status === 'saved' ? savedProduct() : ''}</li>`;
}

function savedProduct() {
  const j = savedJacket(), url = `#/jacket/${state.jacket.id}`;
  return `<div class="saved-product">
    <div class="saved-card">
      <a class="saved-photo" href="${url}" aria-label="View ${esc(j.name)}">${img(j.img)}</a>
      <div class="saved-text"><strong class="brand">${j.brand}</strong><span class="name">${j.name}</span><span class="small">${j.colour}, size ${state.jacket.size}</span><strong class="price">${money(j.price)}</strong></div>
      <div class="saved-actions">${button('Add to bag', 'primary w120')}<div><a class="link" href="${url}">View product</a>${link('Remove', 'remove-jacket')}</div></div>
    </div>
    <div class="alert"><button type="button" class="toggle" role="switch" aria-checked="${state.priceAlert}" data-act="price-alert" data-focus="price-alert" aria-labelledby="alert-label"><span></span></button><span id="alert-label">Email me if the price drops</span></div>
  </div>`;
}

/* ---------- Preferences drawer ---------- */
const viewPrefsBar = (p) => isSavedPrefs(p) ? `<p>From your saved preferences</p>${link('Clear', 'prefs-clear', 'data-focus="prefs-bar"')}`
    : isEmptyPrefs(p) ? `<p>No preferences selected</p>${link('Use my saved preferences', 'prefs-restore', 'data-focus="prefs-bar"')}`
    : `<p>Changed for this trip</p><span>${link('Clear', 'prefs-clear', 'data-focus="prefs-clear"')}${link('Use my saved preferences', 'prefs-restore', 'data-focus="prefs-bar"')}</span>`;
function viewJacketDrawer() {
  const p = state.prefs, o = DATA.prefOptions, { min, max, step } = o.budget;
  const chip = (group, v, on, extra = '') => `<button type="button" class="chip-btn${on ? ' on' : ''} ${extra}" data-act="pref" data-group="${group}" data-value="${v}" data-focus="${group}-${v}" aria-pressed="${on}">`;
  return `<div class="sheet jacket-sheet" role="document">
    <div class="sheet-head"><h2 id="drawer-title" tabindex="-1" autofocus>Find your jacket</h2><button type="button" class="close" data-act="close" aria-label="Close">${icon('close')}</button></div>
    <div class="sheet-body">
      <div class="prefs-bar">${viewPrefsBar(p)}</div>
      <section><h3>Size</h3><div class="sizes">${o.size.map((s) => `${chip('size', s, p.size === s, 'size')}${s}</button>`).join('')}</div></section>
      <section><h3>Colours</h3><div class="chips">${o.colours.map((c) => `${chip('colours', c, p.colours.includes(c), 'colour')}<img src="assets/icons/swatch-${c.toLowerCase()}.svg" width="20" height="20" alt="">${c}${icon('check-16', 16)}</button>`).join('')}</div></section>
      <section><h3>Budget</h3>
        <div class="slider" style="${sliderStyle(p.budget)}"><span class="track-bg"></span><span class="track-on"></span>
          <input type="range" min="${min}" max="${max}" step="${step}" value="${p.budget[0]}" data-budget="0" aria-label="Lowest price" aria-valuetext="C$ ${p.budget[0]}">
          <input type="range" min="${min}" max="${max}" step="${step}" value="${p.budget[1]}" data-budget="1" aria-label="Highest price" aria-valuetext="C$ ${p.budget[1]}"></div>
        <p class="small" id="budget-text">${budgetText(p.budget)}</p></section>
      <section><h3>Must-haves</h3><div class="chips">${o.mustHaves.map((m) => `${chip('mustHaves', m, p.mustHaves.includes(m))}${icon('check-16', 16)}${m}</button>`).join('')}</div></section>
    </div>
    <div class="sheet-foot">${button('Show my picks', 'primary large', 'show-picks')}${link('Skip and see all picks', 'skip-picks')}</div>
  </div>`;
}
function sliderStyle([low, high]) {
  const { min, max } = DATA.prefOptions.budget;
  return `--low:${(low - min) / (max - min)};--high:${(high - min) / (max - min)}`;
}

/* ---------- Picks ---------- */
function viewPicks() {
  const set = picksSet();
  return `<div class="page picks">
    <div class="picks-head">${backLink('Back to checklist', '#/checklist')}
      <h1>Three waterproof jackets for your hike</h1>
      <div class="picks-prefs"><p>${esc(prefsText())}</p>${link('Adjust preferences', 'find-jacket')}</div>
      ${set === 'filtered' ? demoNote(DATA.picksNote) : ''}
    </div>
    <div class="picks-grid">${DATA.picks[set].map(pickCard).join('')}</div>
    <div class="picks-more">${button('See all jackets', 'soft')}${link('Ask an expert')}</div>
  </div>`;
}
function pickCard(id) {
  const j = DATA.jackets[id], url = j.gallery ? `#/jacket/${id}` : '#';
  const alertOn = Boolean(state.restock[id]);
  return `<article class="pick">
    <a class="pick-photo" href="${url}" tabindex="-1" aria-hidden="true">${img(j.img)}<span class="tag${j.soldOut ? ' light' : ''}">${j.tag}</span></a>
    <div class="pick-info"><div><strong class="brand">${j.brand}</strong><span class="reviews"><img src="assets/icons/star-14.svg" width="14" height="14" alt="">${j.reviews} reviews</span></div>
      <h2>${j.name}</h2><strong class="price">${money(j.price)}</strong></div>
    <dl><div><dt>Why it fits</dt><dd>${j.fits}</dd></div><div><dt>Keep in mind</dt><dd>${j.mind}</dd></div></dl>
    ${j.soldOut
      ? button(alertOn ? icon('check-16', 16) + 'Notification set' : 'Notify me', alertOn ? 'saved' : 'outline', 'restock', `data-id="${id}" data-focus="restock" aria-pressed="${alertOn}" aria-label="${alertOn ? 'Notification set' : 'Notify me'}, ${esc(j.name)}"`)
      : go('View jacket', 'outline', url, `aria-label="View jacket, ${esc(j.name)}"`)}
  </article>`;
}

/* ---------- Product page ---------- */
function viewProduct(id) {
  const j = DATA.jackets[id], size = sizeFor(id);
  const saved = state.jacket && state.jacket.id === id;
  const accordion = (title, body) => `<details><summary data-act="native">${title}<span aria-hidden="true"></span></summary><div>${body}</div></details>`;
  return `<div class="page product-page">
    ${backLink('Back to picks', '#/picks')}
    <div class="columns">
      <div>
        <div class="gallery">
          <div>${img(j.gallery[0], `${j.name}, front`)}</div><div>${img(j.gallery[1], `${j.name}, back`)}</div>
          <div class="detail">${img(j.gallery[2], `${j.name}, close-up of the hood and collar`).replace('<img ', `<img style="object-position:50% ${j.detailAt}" `)}</div>
        </div>
        <div class="accordions">
          ${accordion('Description', j.description.map((d) => `<p>${d}</p>`).join('') + `<ul>${j.features.map((f) => `<li>${f}</li>`).join('')}</ul>`)}
          ${accordion('Specifications', `<dl>${j.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`)}
          <button type="button" class="accordion-off">Reviews (${j.reviews})<span aria-hidden="true"></span></button>
        </div>
      </div>
      <div class="buy">
        <div class="why"><strong>Why we picked this</strong><p>${esc(pickReason(j))}</p></div>
        <div>
          <strong class="buy-brand">${j.brand}</strong><h1>${j.name}</h1><strong class="buy-price">${money(j.price)}</strong>
          <h2>Colour<span class="sr">: ${j.colour}</span></h2><div class="colour-thumb">${img(j.img)}</div>
          <div class="size-head"><h2>Size</h2>${link('Sizing Chart')}</div>
          <div class="sizes">${j.sizes.map((s) => `<button type="button" class="chip-btn size${s === size ? ' on' : ''}" data-act="size" data-id="${id}" data-value="${s}" data-focus="size-${s}" aria-pressed="${s === size}">${s}</button>`).join('')}</div>
          <div class="buy-actions">${button('Add to bag', 'primary large')}
          ${button(icon(saved ? 'bookmark-filled' : 'bookmark') + (saved ? 'Saved to list' : 'Save to list'), `large ${saved ? 'saved' : 'outline'}`, 'save-jacket', `data-id="${id}" data-focus="save" aria-pressed="${Boolean(saved)}"`)}</div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ---------- Account ---------- */
const accountNav = (current) => `
  <div class="account-menu"><h2>My account</h2>
    <ul>${DATA.accountMenu.map(([label, ic, url]) => `<li><a href="${url || '#'}"${label === current ? ' aria-current="page"' : ''}>${icon(ic)}${esc(label)}</a></li>`).join('')}</ul>
    ${button('Log out', 'outline')}</div>
  <div class="account-help"><h2>Need help?</h2><p>Contact us if you have any questions or need help with your order.</p>
    ${DATA.accountHelp.map(([label, ic]) => `<a href="#">${icon(ic, 22)}${label}</a>`).join('')}</div>`;

const viewAccountDrawer = () => `<div class="sheet account-sheet" role="document">
  <button type="button" class="close" data-act="close" aria-label="Close">${icon('close')}</button>${accountNav()}</div>`;

const accountPage = (title, sub, body) => `<div class="account-page"><div class="account-side">${accountNav(title)}</div>
  <div class="account-main"><div class="account-title"><h1>${title}</h1><p>${sub}</p></div>${body}</div></div>`;

function viewLists() {
  if (!listVisible()) {
    return accountPage('My Lists', 'Your trips and saved gear', `<div class="empty"><div><h2>No saved lists yet</h2><p>Save an item from a trip checklist and it’ll show up here.</p></div>${go('Plan my adventure', 'primary large w240', '#/activity')}</div>`);
  }
  const on = state.notifications;
  return accountPage('My Lists', 'Your trips and saved gear', `
    <div class="trip-card">
      <a href="#/checklist">${img('a-hiking')}<span><span class="name">${esc(tripName())}</span><span class="small grey">${esc(tripSummary())}</span><strong class="small">${readyText()}${state.jacket ? ', 1 jacket saved' : ''}</strong></span>${icon('chevron-right')}</a>
      <div class="trip-alert"><img src="assets/icons/bell.svg" width="20" height="20" alt=""><p>${on ? 'Notifications are on for this list' : 'Get emails about price drops and promotions'}</p>
      ${on ? link('Turn off', 'notify', 'data-focus="notify"') : button('Notify me', 'outline w120', 'notify', 'data-focus="notify"')}</div>
    </div>
    ${button('Plan another trip', 'soft', 'another-trip')}`);
}

function viewOrders() {
  return accountPage('Order History', 'Your past purchases', DATA.orders.map((o) => `
    <article class="order">
      <header><div><h2>Order ${o.number}</h2><p class="small grey">Ordered ${o.date}</p></div><span class="delivered">Delivered</span></header>
      <div class="order-item">${img(o.img)}<div><strong class="brand">${o.brand}</strong><span class="name">${o.name}</span><span class="small grey">${o.detail}</span><strong class="small">${money(o.price)}</strong></div></div>
      <footer>${state.trip && state.have[o.item] ? `<p class="small">${icon('check-16', 16)}Ready on <a href="#/checklist">${esc(tripName())}</a></p>` : '<p></p>'}${link('View order')}</footer>
    </article>`).join(''));
}
