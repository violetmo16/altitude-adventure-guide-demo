/* Navigation, clicks, drawers and messages. */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const main = $('#main'), drawer = $('#drawer'), resetDialog = $('#reset'), toasts = $('#toasts');

/* ---------- Navigation ---------- */
const routes = {
  '': ['Altitude Sports', viewHome],
  activity: ['What are you planning?', viewActivity],
  trip: ['Tell us about your hike', viewTrip],
  checklist: [() => tripName(), viewChecklist],
  picks: ['Jackets for your hike', viewPicks],
  jacket: [(id) => DATA.jackets[id].name, viewProduct],
  lists: ['My Lists', viewLists],
  orders: ['Order History', viewOrders],
};
const needsTrip = ['checklist', 'picks', 'jacket'];
const currentRoute = () => location.hash.replace(/^#\/?/, '').split('/');
const go_ = (hash) => { location.hash = hash; };

const scrollPositions = {};
let lastHash = location.hash, clickedLink = false;

function render() {
  let [name, id] = currentRoute();
  const unknown = !routes[name] || (name === 'jacket' && !(DATA.jackets[id] && DATA.jackets[id].gallery));
  if (unknown || (needsTrip.includes(name) && !state.trip)) {
    history.replaceState(null, '', '#/');
    name = ''; id = undefined;
  }
  const [title, view] = routes[name];
  const focusKey = document.activeElement && document.activeElement.dataset.focus;
  const open = $$('details', main).map((d) => d.open);
  main.innerHTML = view(id);
  $$('details', main).forEach((d, i) => { d.open = Boolean(open[i]); });
  document.title = `${typeof title === 'function' ? title(id) : title} | Adventure Guide demo`;
  if (focusKey) refocus(main, focusKey);
  $$('.track').forEach((t) => t.addEventListener('scroll', () => updateArrows(t), { passive: true }));
}
const refocus = (root, key) => { const el = $(`[data-focus="${CSS.escape(key)}"]`, root); if (el) el.focus({ preventScroll: true }); };

window.addEventListener('hashchange', () => {
  scrollPositions[lastHash] = lastScroll;
  lastHash = location.hash;
  if (drawer.open) drawer.close();
  clearToast();
  renaming = null;
  main.innerHTML = '';
  render();
  window.scrollTo(0, clickedLink ? 0 : scrollPositions[location.hash] || 0);
  clickedLink = false;
  main.focus({ preventScroll: true });
});
let lastScroll = 0;
window.addEventListener('scroll', () => { if (location.hash === lastHash) lastScroll = window.scrollY; }, { passive: true });

function navigate(hash) {
  clickedLink = true;
  if (location.hash === hash) { if (drawer.open) drawer.close(); window.scrollTo(0, 0); render(); clickedLink = false; } else go_(hash);
}

/* ---------- Messages ---------- */
let toastTimer;
function clearToast() { clearTimeout(toastTimer); toasts.innerHTML = ''; }
function toast(text, { iconName = '', actions = [], time = actions.length ? 10000 : 5000 } = {}) {
  clearTimeout(toastTimer);
  // While a drawer is open the rest of the page is inactive, so the message goes inside the drawer.
  const host = [resetDialog, drawer].find((d) => d.open) || document.body;
  if (toasts.parentElement !== host) host.append(toasts);
  toasts.innerHTML = '';
  const box = document.createElement('div');
  box.className = `toast${actions.length ? ' wide' : ''}`;
  box.innerHTML = `${iconName ? icon(iconName) : ''}<p></p>`;
  $('p', box).textContent = text;
  actions.forEach(({ label, style, run }) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = style; b.textContent = label; b.dataset.act = 'toast-action';
    b.addEventListener('click', () => { clearToast(); run(); });
    box.append(b);
  });
  toasts.append(box);
  const start = () => { clearTimeout(toastTimer); toastTimer = setTimeout(clearToast, time); };
  box.addEventListener('mouseenter', () => clearTimeout(toastTimer));
  box.addEventListener('mouseleave', start);
  box.addEventListener('focusin', () => clearTimeout(toastTimer));
  box.addEventListener('focusout', start);
  start();
}

/* ---------- Drawers ---------- */
function releaseToasts() { if (toasts.parentElement !== document.body) { clearToast(); document.body.append(toasts); } }
function openDrawer(view, labelled) {
  clearToast();
  releaseToasts();
  drawer.innerHTML = view();
  if (labelled) { drawer.setAttribute('aria-labelledby', labelled); drawer.removeAttribute('aria-label'); }
  else { drawer.setAttribute('aria-label', 'My account'); drawer.removeAttribute('aria-labelledby'); }
  drawer.showModal();
}
/* Updates the preferences in place, so nothing in the drawer moves, scrolls or animates again. */
function refreshPrefs() {
  const p = state.prefs;
  $$('[data-act="pref"]', drawer).forEach((chip) => {
    const on = [].concat(p[chip.dataset.group]).includes(chip.dataset.value);
    chip.classList.toggle('on', on);
    chip.setAttribute('aria-pressed', on);
  });
  $$('[data-budget]', drawer).forEach((input, i) => {
    input.value = p.budget[i];
    input.setAttribute('aria-valuetext', `C$ ${p.budget[i]}`);
  });
  $('.slider', drawer).style.cssText = sliderStyle(p.budget);
  $('#budget-text').textContent = budgetText(p.budget);
  const hadFocus = $('.prefs-bar', drawer).contains(document.activeElement);
  $('.prefs-bar', drawer).innerHTML = viewPrefsBar(p);
  if (hadFocus) refocus(drawer, 'prefs-bar');
}
drawer.addEventListener('close', () => { if (!drawer.open) releaseToasts(); });
[drawer, resetDialog].forEach((d) => d.addEventListener('mousedown', (e) => { if (e.target === d) d.close(); }));

/* ---------- Carousels ---------- */
function updateArrows(track) {
  const [prev, next] = $$(`[data-target="${track.id}"]`);
  if (!next) return;
  prev.disabled = track.scrollLeft < 2;
  next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 2;
}

/* ---------- Everything that works ---------- */
const setPrefs = (changes) => { save({ prefs: { ...state.prefs, ...changes } }); refreshPrefs(); };
const showPicks = (applied) => { save({ applied }); navigate('#/picks'); };

const actions = {
  skip: (el, e) => { e.preventDefault(); main.focus(); },
  native: () => {},
  'toast-action': () => {},
  close: () => drawer.close(),
  account: () => openDrawer(viewAccountDrawer),
  announce: (el) => {
    const n = DATA.announcements.length;
    save({ announcement: (state.announcement + Number(el.dataset.step) + n) % n });
    $('.announce a').textContent = DATA.announcements[state.announcement];
  },
  scroll: (el) => {
    const track = $('#' + el.dataset.target);
    track.scrollBy({ left: Number(el.dataset.step) * 309 * 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  },

  // Checklist
  have: (el) => { setHave(el.dataset.id, true); render(); },
  'undo-have': (el) => { setHave(el.dataset.id, false); render(); },
  fill: () => {
    const undo = fillFromOrders();
    render();
    const viewOrders = { label: 'View orders', style: 'btn inverse', run: () => navigate('#/orders') };
    if (!undo) return toast('Your past orders are already on this list', { actions: [viewOrders] });
    toast(`${undo.count} item${undo.count === 1 ? '' : 's'} added from your past orders`, {
      iconName: 'check-white',
      actions: [{ label: 'Undo', style: 'link', run: () => { undo(); render(); refocus(main, 'fill'); } }, viewOrders],
    });
  },
  'edit-trip': () => { save({ tripForm: clone(state.trip), planningAnother: false }); navigate('#/trip'); },
  'another-trip': () => { save({ tripForm: clone(DATA.defaultTrip), planningAnother: true }); navigate('#/activity'); },
  rename: () => { renaming = { draft: tripName() }; render(); $('#list-name').select(); },
  'rename-cancel': () => stopRenaming(),
  'price-alert': () => { save({ priceAlert: !state.priceAlert }); render(); },
  'remove-jacket': () => { save({ jacket: null }); render(); refocus(main, 'jacket'); },

  // Preferences
  'find-jacket': () => openDrawer(viewJacketDrawer, 'drawer-title'),
  pref: (el) => {
    const { group, value } = el.dataset, now = state.prefs[group];
    if (group === 'size') return setPrefs({ size: now === value ? null : value });
    const order = DATA.prefOptions[group];
    setPrefs({ [group]: (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).sort((a, b) => order.indexOf(a) - order.indexOf(b)) });
  },
  'prefs-clear': () => setPrefs(clone(DATA.emptyPrefs)),
  'prefs-restore': () => setPrefs(clone(DATA.savedPrefs)),
  'show-picks': () => showPicks(clone(state.prefs)),
  'skip-picks': () => showPicks({ skipped: true }),

  // Picks
  restock: (el) => {
    const { id } = el.dataset, on = !state.restock[id];
    save({ restock: { ...state.restock, [id]: on } });
    render();
    if (on) toast('Your notification alert is now set', { iconName: 'bell-white' }); else clearToast();
  },

  // Product page
  size: (el) => {
    const { id, value } = el.dataset;
    save({ sizes: { ...state.sizes, [id]: value } });
    if (state.jacket && state.jacket.id === id) save({ jacket: { id, size: value } });
    render();
  },
  'save-jacket': (el) => {
    const { id } = el.dataset;
    if (state.jacket && state.jacket.id === id) { save({ jacket: null }); render(); return clearToast(); }
    saveJacket(id);
    render();
    toast(`Saved to ${tripName()}`, { iconName: 'bookmark-filled-white', actions: [
      { label: 'Change', style: 'link', run: () => navigate('#/lists') },
      { label: 'View my list', style: 'btn inverse', run: () => navigate('#/checklist') },
    ] });
  },

  // My Lists
  notify: () => {
    save({ notifications: !state.notifications });
    render();
    if (state.notifications) toast('Your notification alert is now set', { iconName: 'bell-white' }); else clearToast();
  },

  // Demo controls
  'reset-open': () => resetDialog.showModal(),
  'reset-cancel': () => resetDialog.close(),
  'reset-confirm': () => {
    resetState();
    resetDialog.close();
    clearToast();
    $('#header').innerHTML = viewHeader();
    Object.keys(scrollPositions).forEach((k) => delete scrollPositions[k]);
    navigate('#/');
  },
};

/* One handler for every click. Anything without an action is not part of the demo. */
document.addEventListener('click', (e) => {
  const el = e.target.closest('a, button, summary');
  if (!el) return;
  if (el.dataset.act) return actions[el.dataset.act](el, e);
  if (el.type === 'submit') return;
  const href = el.getAttribute('href') || '';
  if (href.startsWith('#/')) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    return navigate(href);
  }
  e.preventDefault();
  toast(DATA.notInDemo);
});

/* ---------- Trip form: answers are saved as they change ---------- */
function readTrip(form) {
  const data = new FormData(form);
  return { destination: data.get('destination').trim(), season: data.get('season'), length: data.get('length'), weather: data.getAll('weather'), sleeping: data.get('sleeping') };
}
const showDestinationError = (show) => {
  $('#destination-error').hidden = !show;
  $('#destination').toggleAttribute('aria-invalid', show);
};
main.addEventListener('input', (e) => {
  const form = e.target.closest('#trip-form');
  if (!form) return;
  save({ tripForm: readTrip(form) });
  if (state.tripForm.destination) showDestinationError(false);
});
main.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'rename-form') return saveName();
  if (!readTrip(e.target).destination) { showDestinationError(true); return $('#destination').focus(); }
  submitTrip();
  navigate('#/checklist');
});

/* ---------- Renaming the list ---------- */
function stopRenaming() { renaming = null; render(); refocus(main, 'rename'); }
function saveName() {
  const name = renaming.draft.trim();
  if (!name) { renaming.error = true; render(); return $('#list-name').focus(); }
  renameList(name);
  stopRenaming();
}
main.addEventListener('input', (e) => {
  if (e.target.id !== 'list-name') return;
  renaming.draft = e.target.value;
  if (renaming.error && renaming.draft.trim()) {
    renaming.error = false;
    $('#name-error').hidden = true;
    e.target.removeAttribute('aria-invalid');
  }
});
main.addEventListener('keydown', (e) => { if (e.key === 'Escape' && e.target.closest('#rename-form')) stopRenaming(); });

/* ---------- Budget slider ---------- */
drawer.addEventListener('input', (e) => {
  const i = e.target.dataset.budget;
  if (i === undefined) return;
  const budget = [...state.prefs.budget], gap = 25;
  budget[i] = i === '0' ? Math.min(Number(e.target.value), budget[1] - gap) : Math.max(Number(e.target.value), budget[0] + gap);
  save({ prefs: { ...state.prefs, budget } });
  refreshPrefs();
});

/* ---------- Start ---------- */
history.scrollRestoration = 'manual';
$('#header').innerHTML = viewHeader();
$('#footer').innerHTML = viewFooter();
render();
