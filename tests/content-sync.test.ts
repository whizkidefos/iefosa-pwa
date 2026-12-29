import assert from 'node:assert/strict';
import test from 'node:test';
import { watchContentRevision } from '../lib/content-sync';

test('published changes refresh an already-open page, coalesce bursts and ignore repeated snapshots', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  let notify: (revision: string | null) => void = () => {};
  let refreshed = 0;
  let unsubscribed = false;
  const watcher = watchContentRevision({ subscribe: (callback) => { notify = callback; return () => { unsubscribed = true; }; }, refresh: () => { refreshed++; } });
  notify(null);
  context.mock.timers.tick(100);
  assert.equal(refreshed, 0);
  notify('published');
  notify('edited');
  context.mock.timers.tick(100);
  assert.equal(refreshed, 1);
  notify('edited');
  context.mock.timers.tick(100);
  assert.equal(refreshed, 1);
  notify('unpublished');
  context.mock.timers.tick(100);
  assert.equal(refreshed, 2);
  notify('deleted');
  watcher.stop();
  notify('late');
  context.mock.timers.tick(100);
  assert.equal(refreshed, 2);
  assert.equal(unsubscribed, true);
});

test('an initial revision refreshes SSR content to close the render/subscription race', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  let refreshed = 0;
  const watcher = watchContentRevision({ subscribe: (notify) => { notify('already-changed'); return () => {}; }, refresh: () => { refreshed++; } });
  context.mock.timers.tick(100);
  assert.equal(refreshed, 1);
  watcher.requestRefresh();
  context.mock.timers.tick(100);
  assert.equal(refreshed, 2);
  watcher.stop();
});
