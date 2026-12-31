// Pure chart math, unit-tested in tests/scale.test.js.

export function makeScale(d0, d1, r0, r1) {
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

/** Step path through roles (oldest first, `end` resolved): flat along each role, then up to the next. */
export function stepPath(roles, x, y) {
  let d = `M${x(roles[0].start)},${y(roles[0].level)}`;
  roles.forEach((r, i) => {
    d += ` H${x(r.end)}`;
    if (roles[i + 1]) d += ` V${y(roles[i + 1].level)}`;
  });
  return d;
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function monthLabel(v) {
  const yr = Math.floor(v);
  return `${MONTHS[Math.min(11, Math.floor((v - yr) * 12))]} ${yr}`;
}
