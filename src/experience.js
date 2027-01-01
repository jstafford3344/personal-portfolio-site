import { escapeHtml } from './search.js';

/** Company name; roles with a `link` get a hover/focus preview card. */
export function companyHtml(role, index) {
  const name = escapeHtml(role.co);
  if (!role.link) return `<b>${name}</b>`;
  const url = escapeHtml(role.link.url);
  const host = escapeHtml(new URL(role.link.url).hostname.replace(/^www\./, ''));
  return `<span class="org-wrap"><a class="org" href="${url}" target="_blank" rel="noopener" aria-describedby="org${index}"><b>${name}</b><span aria-hidden="true"> ↗</span></a>`
    + `<span class="org-card" role="tooltip" id="org${index}"><span class="org-host">${host}</span>`
    + `<span class="org-name">${name}</span><span class="org-blurb">${escapeHtml(role.link.blurb)}</span>`
    + `<span class="org-go">Visit site ↗</span></span></span>`;
}

/** Render the experience list and match count for a searchRoles() result. */
export function renderExperience(listEl, countEl, result, query, total) {
  const q = query.trim();
  listEl.innerHTML = result.roles.length
    ? result.roles
        .map(({ index, role, bullets }) => `
      <article class="job" id="job${index}">
        <div class="when">${companyHtml(role, index)}${escapeHtml(role.dates)}</div>
        <div><h3>${escapeHtml(role.title)}</h3><ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul></div>
      </article>`)
        .join('')
    : `<div class="empty">No matches for “${escapeHtml(q)}”. Try a suggestion, or select a skill in the book above.</div>`;

  const n = result.matchedIndices.length;
  countEl.innerHTML = q
    ? `<span><b>${result.hits}</b> matching accomplishment${result.hits === 1 ? '' : 's'} in <b>${n}</b> role${n === 1 ? '' : 's'}</span><span>Esc to clear</span>`
    : `<span><b>${total}</b> roles · 2012 – present</span><span>Press / to search</span>`;
}
