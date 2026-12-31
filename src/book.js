import { skillDepth, escapeHtml } from './search.js';

const MAX_DEPTH = 6;

/**
 * Skills order book. Depth = number of roles whose bullets match the skill.
 * Bids sort ascending toward the spread, asks descending away from it, like a real book.
 * Returns { press(query) } to sync the pressed level with the search box.
 */
export function renderBook(bidsEl, asksEl, book, roles, aliases, { onPick }) {
  const withDepth = (side) => side.map((s) => ({ ...s, depth: skillDepth(roles, s.query, aliases) }));
  const bids = withDepth(book.bids).sort((a, b) => a.depth - b.depth);
  const asks = withDepth(book.asks).sort((a, b) => b.depth - a.depth);
  const pct = (d) => Math.min(100, (d / MAX_DEPTH) * 100);
  const label = (s) => `${s.name}: used in ${s.depth} role${s.depth === 1 ? '' : 's'}. Search ${s.name}`;

  bidsEl.innerHTML = bids.map((s) => `
    <button type="button" class="lvl b" data-q="${escapeHtml(s.query)}" aria-pressed="false" aria-label="${escapeHtml(label(s))}">
      <i style="width:${pct(s.depth)}%"></i><span class="q">${s.depth}</span><span class="nm">${escapeHtml(s.name)}</span><span></span>
    </button>`).join('');
  asksEl.innerHTML = asks.map((s) => `
    <button type="button" class="lvl a" data-q="${escapeHtml(s.query)}" aria-pressed="false" aria-label="${escapeHtml(label(s))}">
      <i style="width:${pct(s.depth)}%"></i><span></span><span class="nm">${escapeHtml(s.name)}</span><span class="q r">${s.depth}</span>
    </button>`).join('');

  const all = () => [...bidsEl.children, ...asksEl.children];
  for (const el of all())
    el.addEventListener('click', () => onPick(el.getAttribute('aria-pressed') === 'true' ? '' : el.dataset.q));

  return {
    press(query) {
      const q = query.trim().toLowerCase();
      for (const el of all()) el.setAttribute('aria-pressed', String(!!q && el.dataset.q === q));
    },
  };
}
