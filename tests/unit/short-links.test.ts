import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pageContext } from '../../src/lib/analytics';

test('short links deliver approved campaigns directly to the canonical page', () => {
  const rules = readFileSync('public/_redirects', 'utf8').split('\n');
  const paths = new Set<string>();
  for (const row of rules.filter(line => line.endsWith(' 302'))) {
    const [path, destination] = row.split(' ');
    assert.ok(!paths.has(path), path);
    paths.add(path);
    const url = new URL(destination, 'https://dankurman.com');
    const context = pageContext(url.pathname, url.search, '');
    assert.equal(context.page_location, url.origin + url.pathname);
    for (const [key, value] of Object.entries({
      source: context.campaign_source, medium: context.campaign_medium,
      campaign: context.campaign_name, content: context.campaign_content,
    })) {
      if (key !== 'content') assert.ok(value, path);
      assert.equal(value, url.searchParams.get('utm_' + key) ?? undefined, path);
    }
  }
  assert.ok(paths.size >= 1576);
  assert.ok(paths.has('/u/proposal/blackville'));
  assert.ok(paths.has('/c/letter/ios/blackville'));
  for (const profile of ['/j/hh', '/j/wellfound']) {
    assert.ok(paths.has(profile));
    assert.ok(!paths.has(profile + '/ios'));
  }
  assert.ok(!paths.has('/f/portfolio'));
});
