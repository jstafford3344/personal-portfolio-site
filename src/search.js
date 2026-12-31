// Pure search logic: no DOM access, unit-tested in tests/search.test.js.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Global, case-insensitive pattern with one capture group, or null for a blank query. */
export function buildPattern(query, aliases) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return null;
  // spaces and hyphens are interchangeable, so 'right sizing' (as restored from a #right-sizing link) matches 'right-sizing'
  const source = Object.hasOwn(aliases, q) ? aliases[q] : escapeRegex(q).replace(/[\s-]+/g, '[\\s-]+');
  return new RegExp(`(${source})`, 'gi');
}

function matches(re, text) {
  re.lastIndex = 0;
  const hit = re.test(text);
  re.lastIndex = 0;
  return hit;
}

/** Split raw text on the pattern and escape each piece, so marks never land inside an entity. */
function highlight(re, text) {
  return text
    .split(re)
    .map((part, i) => (i % 2 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
}

export function searchRoles(roles, query, aliases) {
  const re = buildPattern(query, aliases);
  if (!re) {
    return {
      roles: roles.map((role, index) => ({ index, role, bullets: role.bullets.map(escapeHtml) })),
      hits: 0,
      matchedIndices: [],
    };
  }
  const out = [];
  let hits = 0;
  roles.forEach((role, index) => {
    const bullets = role.bullets.filter((b) => matches(re, b)).map((b) => highlight(re, b));
    if (bullets.length) {
      out.push({ index, role, bullets });
      hits += bullets.length;
    }
  });
  return { roles: out, hits, matchedIndices: out.map((r) => r.index) };
}

export function rolesMatching(roles, query, aliases) {
  return searchRoles(roles, query, aliases).matchedIndices;
}

export function skillDepth(roles, query, aliases) {
  return rolesMatching(roles, query, aliases).length;
}

export function queryToHash(q) {
  return String(q ?? '').trim().toLowerCase().replace(/\s+/g, '-');
}

const SAFE_QUERY = /^[a-z0-9 +./$-]{1,40}$/i;

/** Never throws; returns '' for anything that isn't a plain, short query. */
export function hashToQuery(hash) {
  let raw = String(hash ?? '').replace(/^#/, '');
  try {
    raw = decodeURIComponent(raw);
  } catch {
    return '';
  }
  const q = raw.replace(/-/g, ' ').trim();
  return SAFE_QUERY.test(q) ? q : '';
}
