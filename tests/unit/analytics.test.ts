import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyticsEnabled, pageContext, linkEvent } from '../../src/lib/analytics';

test('application forms retain platform and optional role separately from resume traffic', () => {
  for (const source of ['linkedin', 'indeed', 'company', 'other', 'job_application']) {
    const query = '?utm_source=' + source + '&utm_medium=application_form&utm_campaign=employment';
    const read = (suffix = '') => pageContext('/projects/blackville/', query + suffix, '');
    assert.equal(read().campaign_source, source);
    assert.equal(read().campaign_medium, 'application_form');
    assert.equal(read().campaign_content, undefined);
    assert.equal(read('&utm_content=ios').campaign_content, 'ios');
    assert.equal(read('&utm_content=contract').campaign_content, undefined);
    assert.equal(read('&utm_content=ios&job_id=123').page_location, 'https://dankurman.com/projects/blackville/');
  }
});

test('analytics uses published paths, approved campaigns and referrer origins only', () => {
  const context = pageContext('/work/', '?utm_source=linkedin&utm_medium=social&utm_campaign=portfolio&email=private#x', 'https://example.org/private?q=name');
  assert.equal(context.page_location, 'https://dankurman.com/work/');
  assert.equal(context.page_referrer, 'https://example.org');
  assert.equal(context.campaign_source, 'linkedin');
  assert.equal(pageContext('/404', '?utm_source=private', '').campaign_source, undefined);
});

test('contact intent excludes message contents and distinguishes project resources', () => {
  assert.equal(linkEvent(new URL("mailto:privacy@example.org"), "privacy"), undefined);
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

test('Firebase owns the production page view and only preview logs one manually', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../../src/scripts/analytics.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /record\(['"]page_view['"]\)/);
  assert.match(source, /send_page_view: true/);
  assert.match(source, /if \(local\) send\('page_view', context\)/);
});

test('placements retain approved intent or resume role only for the matching campaign', () => {
  const read = (query: string) => pageContext('/', '?' + query, '');
  const direct = 'utm_source=linkedin&utm_medium=messaging&utm_campaign=direct';
  assert.equal(read(direct + '&utm_content=employment').campaign_content, 'employment');
  assert.equal(read(direct + '&utm_content=ios').campaign_content, undefined);
  assert.equal(read(direct + '&utm_content=private').campaign_content, undefined);
  assert.equal(read(direct + '&utm_source=email').campaign_source, undefined);
  assert.equal(read('utm_source=resume&utm_medium=docx&utm_campaign=employment&utm_content=ios').campaign_content, 'ios');
  assert.equal(read('utm_source=outreach&utm_medium=email&utm_campaign=contract').campaign_name, 'contract');
  assert.equal(read('utm_source=upwork&utm_medium=social&utm_campaign=featured').campaign_name, undefined);
});
