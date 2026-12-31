import { escapeHtml } from './search.js';

const TABS = [['problem', 'Problem'], ['approach', 'Approach'], ['result', 'Result']];

/** Selected work: each case has Problem / Approach / Result tabs, defaulting to Result. */
export function renderCases(el, cases) {
  el.innerHTML = cases.map((c, i) => `
    <article class="case">
      <div class="k">${escapeHtml(c.kicker)}</div>
      <h3>${escapeHtml(c.title)}</h3>
      <div class="metric">${escapeHtml(c.metric)}</div>
      <div class="tabs" role="tablist" aria-label="${escapeHtml(c.title)}">
        ${TABS.map(([key, name]) => `<button type="button" role="tab" id="case${i}-${key}" aria-controls="case${i}-panel"
          aria-selected="${key === 'result'}" tabindex="${key === 'result' ? 0 : -1}" data-key="${key}">${name}</button>`).join('')}
      </div>
      <p role="tabpanel" id="case${i}-panel" aria-labelledby="case${i}-result">${escapeHtml(c.result)}</p>
    </article>`).join('');

  el.querySelectorAll('.case').forEach((card, i) => {
    const tabs = [...card.querySelectorAll('[role="tab"]')];
    const panel = card.querySelector('[role="tabpanel"]');
    const activate = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panel.textContent = cases[i][tab.dataset.key];
      panel.setAttribute('aria-labelledby', tab.id);
      if (focus) tab.focus();
    };
    tabs.forEach((t, j) => {
      t.addEventListener('click', () => activate(t, false));
      t.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); activate(tabs[(j + step + tabs.length) % tabs.length], true); }
      });
    });
  });
}
