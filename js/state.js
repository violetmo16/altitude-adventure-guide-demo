/* Saved state. Every change is written to the browser's storage straight away
   and stays there until "Reset demo". */
const STORE_KEY = 'altitude-adventure-guide-demo';
const clone = (v) => JSON.parse(JSON.stringify(v));

const freshState = () => ({
  tripForm: clone(DATA.defaultTrip), // what the trip form shows
  trip: null,                        // the trip the checklist was made for
  planningAnother: false,            // "Plan another trip" was pressed
  have: {},                          // { boots: 'hand' | 'order' }
  jacket: null,                      // { id, size }
  priceAlert: true,
  listName: null,                    // a name typed by hand; null means it follows the trip
  listSaved: false,                  // list shows on the homepage and in My Lists
  notifications: false,
  restock: {},                       // { jacketId: true } when "Notify me" is on
  prefs: clone(DATA.savedPrefs),     // what the drawer shows
  applied: null,                     // what the picks page used; { skipped: true } when skipped
  sizes: {},                         // size chosen on each product page
  announcement: 0,
});

let state = load();
let renaming = null; // { draft, error } while the list name is being edited; not saved

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    return saved && typeof saved === 'object' ? { ...freshState(), ...saved } : freshState();
  } catch { return freshState(); }
}
function save(changes) {
  Object.assign(state, changes);
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private window: lasts until the tab closes */ }
}
function resetState() {
  try { localStorage.removeItem(STORE_KEY); } catch { /* nothing stored */ }
  state = freshState();
}

/* ---------- Text helpers ---------- */
const NUMBERS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const money = (n) => 'C$ ' + n.toFixed(2);
const orList = (items) => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' or ' + items.at(-1);
const andList = (items) => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);

/* ---------- Trip ---------- */
const trip = () => state.trip || state.tripForm;
const place = () => trip().destination.split(',')[0].trim();
const tripKind = () => ({ 'Day trip': 'day trip', '2–3 days': 'weekend' })[trip().length] || 'trip';
const autoName = () => `${place()} ${tripKind()}`;
const tripName = () => state.listName || autoName();
const renameList = (name) => save({ listName: name === autoName() ? null : name });
const tripSummary = () => `Hiking in ${trip().season.toLowerCase()}, ${trip().length.toLowerCase()}`;
const expects = (w) => trip().weather.includes(w);

function checklistIntro() {
  const mood = ['Rainy', 'Snowy', 'Icy', 'Windy', 'Humid', 'Sunny', 'Cold', 'Cool', 'Mild', 'Warm', 'Hot'].find(expects);
  const what = trip().sleeping === 'In a tent' ? 'hikes and nights in a tent' : 'day hikes';
  return `For ${mood ? mood.toLowerCase() + ' ' : ''}${trip().season.toLowerCase()} ${what} around ${place()}, our hiking experts recommend these six essentials.`;
}
function jacketAdvice() {
  const likely = [expects('Rainy') && 'rain', expects('Snowy') && 'snow', expects('Windy') && 'wind'].filter(Boolean);
  if (!likely.length) return 'Mountain weather can turn fast. Look for sealed seams.';
  const text = andList(likely);
  return `${text[0].toUpperCase()}${text.slice(1)} ${likely.length > 1 ? 'are' : 'is'} likely. Look for sealed seams.`;
}
/* "Underarm vents and a two-way hood for a wet, windy weekend in Mont-Tremblant." */
function pickReason(jacket) {
  const words = [['Rainy', 'wet'], ['Snowy', 'snowy'], ['Icy', 'icy'], ['Windy', 'windy'], ['Humid', 'humid'], ['Sunny', 'sunny']]
    .filter(([w]) => expects(w)).map(([, word]) => word).slice(0, 2);
  const lead = words.length ? words.join(', ') + ' ' : '';
  return `${jacket.reason} for ${lead.startsWith('icy') ? 'an' : 'a'} ${lead}${tripKind()} ${tripKind() === 'weekend' ? 'in' : 'to'} ${place()}.`;
}

/* ---------- Checklist ---------- */
const statusOf = (id) => state.have[id] ? 'ready' : id === 'jacket' && state.jacket ? 'saved' : 'needed';
const readyCount = () => DATA.essentials.filter((e) => statusOf(e.id) === 'ready').length;
const leftCount = () => DATA.essentials.filter((e) => statusOf(e.id) === 'needed').length;
const readyText = () => `${readyCount()} of 6 ready`;
const savedJacket = () => state.jacket && DATA.jackets[state.jacket.id];
const listVisible = () => Boolean(state.trip && state.listSaved);

function homeMessage() {
  const left = leftCount(), ready = readyCount();
  const leftText = `${NUMBERS[left]} essential${left === 1 ? '' : 's'} left to choose.`;
  if (ready === 6) return 'All six essentials are ready. You’re set to go.';
  if (state.jacket) return left ? `Your jacket is saved. ${leftText}` : 'Your jacket is saved, and everything else is ready.';
  return ready ? `${NUMBERS[ready]} essential${ready === 1 ? ' is' : 's are'} ready. ${NUMBERS[left]} left to choose.` : leftText;
}

function setHave(id, have) {
  const next = { ...state.have };
  if (have) next[id] = 'hand'; else delete next[id];
  save({ have: next, listSaved: state.listSaved || have });
}

/* Ticks whatever was bought before and isn't ticked yet.
   Returns a function that puts things back exactly as they were, or null if there was nothing to add. */
function fillFromOrders() {
  const added = DATA.orders.map((o) => o.item).filter((id) => statusOf(id) === 'needed');
  if (!added.length) return null;
  const wasSaved = state.listSaved;
  save({ have: { ...state.have, ...Object.fromEntries(added.map((id) => [id, 'order'])) }, listSaved: true });
  const undo = () => {
    const have = { ...state.have };
    added.forEach((id) => { if (have[id] === 'order') delete have[id]; });
    save({ have, listSaved: wasSaved || Object.keys(have).length > 0 || Boolean(state.jacket) });
  };
  undo.count = added.length;
  return undo;
}

/* "Edit trip" keeps progress. "Plan another trip" starts a new checklist. */
function submitTrip() {
  if (state.planningAnother) save({ have: {}, jacket: null, listName: null, listSaved: false, notifications: false, priceAlert: true, planningAnother: false, sizes: {} });
  save({ trip: clone(state.tripForm) });
}

function saveJacket(id) {
  const have = { ...state.have };
  delete have.jacket;
  save({ jacket: { id, size: sizeFor(id) }, have, listSaved: true, priceAlert: state.jacket ? state.priceAlert : true });
}

/* ---------- Preferences ---------- */
const prefsKey = (p) => JSON.stringify([p.size, [...p.colours].sort(), p.budget, [...p.mustHaves].sort()]);
const isSavedPrefs = (p) => !p.skipped && prefsKey(p) === prefsKey(DATA.savedPrefs);
const isEmptyPrefs = (p) => prefsKey(p) === prefsKey(DATA.emptyPrefs);
const appliedPrefs = () => state.applied || DATA.savedPrefs;
const picksSet = () => isSavedPrefs(appliedPrefs()) ? 'saved' : 'filtered';

function budgetText([low, high]) {
  const { min, max } = DATA.prefOptions.budget;
  if (low === min && high === max) return 'Any price';
  if (low === min) return `Up to C$ ${high}`;
  if (high === max) return `C$ ${low} and up`;
  return `C$ ${low} to C$ ${high}`;
}
function prefsText() {
  const p = appliedPrefs();
  if (p.skipped) return 'You skipped the filters';
  if (isEmptyPrefs(p)) return 'No filters chosen';
  const parts = [
    p.size && `size ${p.size}`,
    p.colours.length && orList(p.colours.map((c) => c.toLowerCase())),
    budgetText(p.budget) !== 'Any price' && budgetText(p.budget).replace(/^Up/, 'up'),
    // Figma's line for the saved preferences stops at the budget
    !isSavedPrefs(p) && p.mustHaves.length && andList(p.mustHaves.map((m) => m.toLowerCase())),
  ].filter(Boolean).join(', ');
  return parts[0].toUpperCase() + parts.slice(1);
}

const sizeFor = (id) => {
  const { sizes } = DATA.jackets[id];
  return [state.sizes[id], state.applied && state.applied.size, DATA.savedPrefs.size].find((s) => s && sizes.includes(s));
};
