import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyticsEnabled, pageContext, linkEvent } from '../../src/lib/analytics';

test('analytics uses published paths, approved campaigns and referrer origins only', () => {
  const context = pageContext('/work/', '?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio&email=private#x', 'https://example.org/private?q=name');
  assert.equal(context.page_location, 'https://dankurman.com/work/');
  assert.equal(context.page_referrer, 'https://example.org');
  assert.equal(context.campaign_source, 'linkedin');
  assert.equal(pageContext('/404', '?utm_source=private', '').campaign_source, undefined);
});

test('contact intent excludes message contents and distinguishes project resources', () => {
  assert.deepEqual(linkEvent(new URL('mailto:someone@example.org?body=private'), 'hero'), ['contact_click', { method: 'email', placement: 'hero' }]);
  assert.equal(linkEvent(new URL('https://www.linkedin.com/in/example'), 'resource')?.[0], 'resource_click');
});

test('first visits default on while saved refusals remain off, including old six-month choices', () => {
  assert.equal(analyticsEnabled(null), true);
  assert.equal(analyticsEnabled('{"value":"yes"}'), true);
  assert.equal(analyticsEnabled('{"value":"no","expires":1}'), false);
  assert.equal(analyticsEnabled('{"value":"no"}'), false);
  assert.equal(analyticsEnabled('broken'), false);
  assert.equal(analyticsEnabled('{}'), false);
});
