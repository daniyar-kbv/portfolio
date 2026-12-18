// Run against a local Cloudflare Pages preview. Never generate production traffic.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = 'http://127.0.0.1:4399';
const rules = (await readFile('dist/_redirects', 'utf8')).split('\n').filter(row => row.endsWith(' 302'));
assert.ok(rules.length, 'No short links found');
const request = path => fetch(origin + path, { redirect: 'manual' });
for (const row of rules) {
  const [path, target] = row.split(' ');
  const response = await request(path);
  assert.equal(response.status, 302, path);
  assert.equal(response.headers.get('location'), target, path);
  assert.doesNotMatch(await response.text(), /<script/i, path);
  const page = await request(target);
  assert.equal(page.status, 200, target);
  assert.equal((await page.text()).match(/<script[^>]*src="[^"]*PrivacySettings[^"]*"/g)?.length, 1, target);
}
for (const path of ['/u/proposal/invalid-project', '/l/contact/blackville', '/f/portfolio', '/e/dm/invalid',
                    '/j/hh/ios', '/j/wellfound/blackville', '/c/letter/invalid/blackville']) {
  const response = await request(path);
  assert.equal(response.status, 404, path);
  await response.body.cancel();
}
const extra = await request('/l/dm/job?utm_source=unknown&next=https://example.org');
assert.equal(extra.headers.get('location'), '/?utm_source=linkedin&utm_medium=messaging&utm_campaign=direct&utm_content=employment');
await extra.body.cancel();
console.log(`Checked ${rules.length} short links and their destinations in local Cloudflare Pages.`);
