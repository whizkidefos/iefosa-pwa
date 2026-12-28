import assert from 'node:assert/strict';
import test from 'node:test';
import { pageMetadata, serializeJsonLd } from '../lib/seo';
import { parsePage } from '../lib/pagination';
import robots from '../app/robots';

test('metadata includes canonical and share data', () => {
  const metadata = pageMetadata('Example', 'Description', '/blog/example');
  assert.equal(metadata.alternates?.canonical, '/blog/example');
  assert.equal(metadata.title, 'Example');
  assert.equal(metadata.description, 'Description');
  assert.ok(metadata.openGraph);
});

test('JSON-LD cannot break out of the script element', () => {
  const serialized = serializeJsonLd({ name: '</script><script>bad()</script>' });
  assert.doesNotMatch(serialized, /<\/script>/);
  assert.equal(JSON.parse(serialized).name, '</script><script>bad()</script>');
});

test('pagination accepts only safe positive integer pages', () => {
  for (const value of [undefined, ['2'], '-1', '0', '1.5', 'NaN', '999999999999999999999']) assert.equal(parsePage(value), 1);
  assert.equal(parsePage('2'), 2);
});

test('private routes are excluded from crawler discovery', () => {
  const rules = robots().rules;
  assert.ok(!Array.isArray(rules) && rules.disallow?.includes('/admin'));
});
