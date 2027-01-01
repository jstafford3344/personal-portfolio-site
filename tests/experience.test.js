import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES } from '../src/data.js';
import { companyHtml } from '../src/experience.js';

test('City Year has a clean link with no tracking parameters', () => {
  const cy = ROLES.find((r) => r.co === 'City Year');
  assert.equal(cy.link.url, 'https://www.cityyear.org/about');
  assert.ok(cy.link.blurb.length > 20);
});

test('companyHtml renders a linked name with a preview card for roles with a link', () => {
  const cy = ROLES.find((r) => r.co === 'City Year');
  const html = companyHtml(cy, 7);
  assert.match(html, /<a class="org" href="https:\/\/www\.cityyear\.org\/about" target="_blank" rel="noopener"/);
  assert.match(html, /aria-describedby="org7"/);
  assert.match(html, /role="tooltip" id="org7"/);
  assert.match(html, /cityyear\.org/);
});

test('companyHtml renders plain escaped text for roles without a link', () => {
  assert.equal(companyHtml({ co: 'A & B' }, 0), '<b>A &amp; B</b>');
});
