import { ROLES, ALIASES, SUGGESTIONS, BOOK, TAPE, CASES, CONTACT } from './data.js';
import { searchRoles, queryToHash, hashToQuery, escapeHtml } from './search.js';
import { renderExperience } from './experience.js';
import { renderChart } from './chart.js';
import { renderBook } from './book.js';
import { renderTicker } from './ticker.js';
import { renderCases } from './cases.js';
import { renderContact } from './contact.js';

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

const input = $('q');
const sugg = $('sugg');
const listeners = [];

/** Subscribe to query changes: fn(query, result). */
export function onQueryChange(fn) {
  listeners.push(fn);
}

/** The single entry point every control uses to change the search. */
export function setQuery(q, { scroll = false } = {}) {
  input.value = q;
  const result = searchRoles(ROLES, q, ALIASES);
  renderExperience($('list'), $('count'), result, q, ROLES.length);
  const norm = q.trim().toLowerCase();
  sugg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent.toLowerCase() === norm)));
  listeners.forEach((fn) => fn(q, result));
  try {
    const h = queryToHash(q);
    history.replaceState(null, '', h ? `#${encodeURIComponent(h)}` : location.pathname + location.search);
  } catch { /* history can be unavailable in sandboxed frames */ }
  if (scroll && norm) document.querySelector('.search').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

sugg.insertAdjacentHTML('beforeend', SUGGESTIONS.map((s) => ` <button type="button" aria-pressed="false">${escapeHtml(s)}</button>`).join(''));
sugg.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) setQuery(b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent);
});
input.addEventListener('input', () => setQuery(input.value));
addEventListener('keydown', (e) => {
  const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
  if (e.key === '/' && !typing) {
    e.preventDefault();
    input.focus();
  }
  if (e.key === 'Escape' && document.activeElement === input) setQuery('');
});

addEventListener('hashchange', () => setQuery(hashToQuery(location.hash)));

function tickClock() {
  const t = new Date().toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false });
  $('clock').textContent = `Greater Philadelphia · ${t} ET`;
}
tickClock();
setInterval(tickClock, 15000);

// ---- instruments ----
const chart = renderChart($('chart'), ROLES, {
  reduceMotion,
  onSelect(i) {
    setQuery('');
    requestAnimationFrame(() => {
      const el = $(`job${i}`);
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 1400);
    });
  },
});
onQueryChange((q, result) => {
  chart.highlight(result.matchedIndices);
  const n = result.matchedIndices.length;
  $('legend').innerHTML = q.trim()
    ? `<mark>${escapeHtml(q.trim())}</mark> used in ${n} role${n === 1 ? '' : 's'}, highlighted on the chart`
    : 'Search highlights the periods where a skill was used.';
});

const pick = (q) => setQuery(q, { scroll: true });
const book = renderBook($('bids'), $('asks'), BOOK, ROLES, ALIASES, { onPick: pick });
onQueryChange((q) => book.press(q));
renderTicker($('tape-wrap'), $('tape'), TAPE, { onPick: pick, reduceMotion });
renderCases($('cases'), CASES);
renderContact($('contact'), CONTACT);

setQuery(hashToQuery(location.hash));
