import { ROLES, ALIASES, SUGGESTIONS } from './data.js';
import { searchRoles, queryToHash, hashToQuery, escapeHtml } from './search.js';
import { renderExperience } from './experience.js';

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

// Later modules register listeners before the first render.
export async function boot(extraSetup = []) {
  for (const fn of extraSetup) fn();
  setQuery(hashToQuery(location.hash));
}

boot();
