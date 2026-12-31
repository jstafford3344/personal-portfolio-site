import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const DOMAIN = 'jstafford.xyz';

test('CNAME file names the custom domain', () => {
  assert.equal(readFileSync(new URL('../CNAME', import.meta.url), 'utf8').trim(), DOMAIN);
});

test('canonical, og and twitter URLs use the custom domain', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /github\.io/);
  for (const re of [/rel="canonical" href="([^"]+)"/, /property="og:url" content="([^"]+)"/, /property="og:image" content="([^"]+)"/, /name="twitter:image" content="([^"]+)"/])
    assert.match(html.match(re)[1], /^https:\/\/jstafford\.xyz\//);
});
