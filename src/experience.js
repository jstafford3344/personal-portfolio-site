import { escapeHtml } from './search.js';

/** Render the experience list and match count for a searchRoles() result. */
export function renderExperience(listEl, countEl, result, query, total) {
  const q = query.trim();
  listEl.innerHTML = result.roles.length
    ? result.roles
        .map(({ index, role, bullets }) => `
      <article class="job" id="job${index}">
        <div class="when"><b>${escapeHtml(role.co)}</b>${escapeHtml(role.dates)}</div>
        <div><h3>${escapeHtml(role.title)}</h3><ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul></div>
      </article>`)
        .join('')
    : `<div class="empty">No matches for “${escapeHtml(q)}”. Try a suggestion, or select a skill in the book above.</div>`;

  const n = result.matchedIndices.length;
  countEl.innerHTML = q
    ? `<span><b>${result.hits}</b> matching accomplishment${result.hits === 1 ? '' : 's'} in <b>${n}</b> role${n === 1 ? '' : 's'}</span><span>Esc to clear</span>`
    : `<span><b>${total}</b> roles · 2012 – present</span><span>Press / to search</span>`;
}
