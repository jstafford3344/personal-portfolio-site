import { makeScale, stepPath, monthLabel } from './scale.js';
import { escapeHtml } from './search.js';

const W = 700, H = 260, L = 30, R = 16, T = 18, B = 30;
const X0 = 2012, X1 = 2027.2;

const nowYear = () => {
  const d = new Date();
  return d.getFullYear() + d.getMonth() / 12;
};

/**
 * Draw the career step chart into an <svg viewBox="0 0 700 260">.
 * Returns { highlight(indices), select(index) }.
 */
export function renderChart(svg, roles, { onSelect, reduceMotion = false }) {
  const now = Math.min(nowYear(), X1 - 0.05);
  const x = makeScale(X0, X1, L, W - R);
  const y = makeScale(0, 8.8, H - B, T);
  const asc = roles.map((r, i) => ({ ...r, i, end: r.end ?? now })).reverse();
  const d = stepPath(asc, x, y);
  const top = roles[0];

  let g = '';
  for (const r of asc) g += `<rect class="hit" data-i="${r.i}" x="${x(r.start)}" y="${T}" width="${x(r.end) - x(r.start)}" height="${H - B - T}"/>`;
  for (let yr = 2012; yr <= 2026; yr += 2)
    g += `<line class="grid" x1="${x(yr)}" x2="${x(yr)}" y1="${T}" y2="${H - B}"/><text class="ax" x="${x(yr)}" y="${H - 10}" text-anchor="middle">${yr}</text>`;
  g += `<path class="area" d="${d} V${H - B} H${x(asc[0].start)} Z"/><path class="ln" d="${d}"/>`;
  for (const r of asc) {
    const cx = x(r.start), cy = y(r.level), left = r.level >= 6;
    g += `<g class="pt" data-i="${r.i}" tabindex="0" role="button" aria-label="${escapeHtml(`${r.title}, ${r.co}, ${r.dates}`)}">
      <circle cx="${cx}" cy="${cy}" r="13" fill="transparent"/><circle class="o" cx="${cx}" cy="${cy}" r="4.5"/>
      ${r.short ? `<text class="lbl" x="${cx + (left ? -8 : 8)}" y="${cy - 10}" text-anchor="${left ? 'end' : 'start'}">${escapeHtml(r.short)}</text>` : ''}</g>`;
  }
  const pulse = reduceMotion ? '' : '<animate attributeName="r" values="4;8;4" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/>';
  g += `<circle class="now" cx="${x(now)}" cy="${y(top.level)}" r="4">${pulse}</circle>`;
  g += `<g class="xh" visibility="hidden"><line y1="${T}" y2="${H - B}"/><rect y="${T}" width="200" height="20"/><text y="${T + 14}"></text></g>`;
  svg.innerHTML = g;

  const ln = svg.querySelector('.ln');
  if (!reduceMotion && ln.getTotalLength) {
    const len = ln.getTotalLength();
    ln.style.strokeDasharray = len;
    ln.style.strokeDashoffset = len;
    ln.getBoundingClientRect();
    ln.style.transition = 'stroke-dashoffset 1.6s ease-out';
    ln.style.strokeDashoffset = 0;
  }

  // Hover crosshair
  const xh = svg.querySelector('.xh'), xhLine = xh.querySelector('line'), xhRect = xh.querySelector('rect'), xhText = xh.querySelector('text');
  const pt = svg.createSVGPoint();
  svg.addEventListener('mousemove', (e) => {
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const v = X0 + ((p.x - L) / (W - R - L)) * (X1 - X0);
    const r = asc.find((r) => v >= r.start && v < r.end);
    if (!r) return xh.setAttribute('visibility', 'hidden');
    xhLine.setAttribute('x1', p.x); xhLine.setAttribute('x2', p.x);
    const rx = Math.min(p.x + 6, W - R - 200);
    xhRect.setAttribute('x', rx); xhText.setAttribute('x', rx + 7);
    xhText.textContent = `${monthLabel(v)} · ${r.co.replace(' Fixed Income', '').toUpperCase()}`;
    xh.setAttribute('visibility', 'visible');
  });
  svg.addEventListener('mouseleave', () => xh.setAttribute('visibility', 'hidden'));

  const select = (i) => svg.querySelectorAll('.pt').forEach((p) => p.classList.toggle('sel', +p.dataset.i === i));
  const fire = (el) => { const i = +el.dataset.i; select(i); onSelect(i); };
  svg.addEventListener('click', (e) => { const p = e.target.closest('.pt'); if (p) fire(p); });
  svg.addEventListener('keydown', (e) => {
    const p = e.target.closest('.pt');
    if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fire(p); }
  });

  return {
    highlight: (indices) => svg.querySelectorAll('.hit').forEach((h) => h.classList.toggle('on', indices.includes(+h.dataset.i))),
    select,
  };
}
