import { escapeHtml } from './search.js';

/** Scrolling highlights tape. Each item runs a search. Static (wrapped, no loop) under reduced motion. */
export function renderTicker(wrapEl, trackEl, items, { onPick, reduceMotion = false }) {
  const html = (hidden) => items.map((t) => `
    <button type="button" data-q="${escapeHtml(t.query)}"${hidden ? ' tabindex="-1" aria-hidden="true"' : ''}>
      <em>${escapeHtml(t.label)}</em><b class="${t.tone === 'up' ? 'u' : ''}">${escapeHtml(t.value)}</b>
      <span class="${t.tone === 'up' ? 'u' : ''}">${escapeHtml(t.delta)}</span>
    </button>`).join('');
  trackEl.innerHTML = reduceMotion ? html(false) : html(false) + html(true);
  wrapEl.classList.toggle('static', reduceMotion);
  trackEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) onPick(b.dataset.q);
  });
}
