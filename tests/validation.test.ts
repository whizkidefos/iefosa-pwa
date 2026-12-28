import assert from 'node:assert/strict';
import test from 'node:test';
import { contactSchema, postSchema, projectSchema } from '../lib/validation';
import { renderContent } from '../lib/content';

const contact = { name: 'Client', email: 'client@example.com', message: 'I need help building an application.' };
const post = { slug: 'example-post', title: 'Example post', excerpt: 'An example article', content: '<p>Hello</p>', contentType: 'html', date: '2026-12-28', image: '/icon.svg', readTime: 5, tags: ['Web'], published: false };

test('contact data is trimmed and rejects invalid, oversized and non-string input', () => {
  assert.equal(contactSchema.parse({ ...contact, name: ' Client ' }).name, 'Client');
  assert.equal(contactSchema.parse({ ...contact, email: ' CLIENT@example.com ' }).email, 'client@example.com');
  for (const bad of [{ email: 'bad' }, { name: {} }, { message: 'x'.repeat(5001) }, { email: 'a@b.com\r\nBcc: other@example.com' }]) {
    assert.equal(contactSchema.safeParse({ ...contact, ...bad }).success, false);
  }
});

test('posts require safe slugs, real dates, supported images and bounded read times', () => {
  assert.equal(postSchema.safeParse(post).success, true);
  for (const bad of [{ slug: '../admin' }, { slug: 'UPPER case' }, { date: '2026-02-30' }, { readTime: 0 }, { image: 'https://untrusted.example.com/a.png' }]) {
    assert.equal(postSchema.safeParse({ ...post, ...bad }).success, false);
  }
});

test('projects reject executable URLs', () => {
  const project = { title: 'App', description: 'A useful application', image: '/icon.svg', tags: [], link: 'https://example.com', order: 0, featured: true };
  assert.equal(projectSchema.safeParse(project).success, true);
  assert.equal(projectSchema.safeParse({ ...project, link: 'javascript:alert(1)' }).success, false);
});

test('HTML and markdown are sanitized before rendering', () => {
  const html = renderContent('<script>alert(1)</script><p onclick="bad()">Safe</p><a href="javascript:bad()">link</a>', 'html');
  assert.ok(html.includes('<p>Safe</p>'));
  assert.doesNotMatch(html, /<script|onclick|javascript:/);
  assert.match(renderContent('## Heading\n\n**Bold**', 'markdown'), /<h2>Heading<\/h2>/);
  assert.doesNotMatch(renderContent('<img src=x onerror=alert(1)>', 'markdown'), /onerror/);
});
