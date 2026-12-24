const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');

test('canonical and social-preview metadata identify a single portfolio URL', () => {
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.equal(canonical.length,1);
  const url = new URL(canonical[0][1]);
  assert.equal(url.protocol,'https:');
  assert.equal(url.pathname,'/');
  const getMeta = name => {
    const matches = [...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]+)"/g)].filter(m=>m[1]===name);
    assert.equal(matches.length,1,name);
    return matches[0][2];
  };
  assert.equal(getMeta('og:url'),url.href);
  assert.equal(getMeta('og:type'),'website');
  assert.equal(getMeta('og:title'),html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(getMeta('og:description'),getMeta('description'));
  assert.ok(getMeta('description').length>=50 && getMeta('description').length<=160);
  const image=new URL(getMeta('og:image'));
  assert.equal(image.origin,url.origin);
  assert.match(html, /<img\b[^>]*src="images\/portfolio.png"[^>]*width="1254"[^>]*height="1254"/);
  assert.equal(image.pathname,'/images/portfolio.png');
  assert.equal(getMeta('og:image:width'),'1254');
  assert.equal(getMeta('og:image:height'),'1254');
  assert.ok(getMeta('og:image:alt').trim());
  assert.equal(getMeta('twitter:card'),'summary');
  assert.equal(read('sitemap.xml').match(/<loc>([^<]+)<\/loc>/)[1],url.href);
  assert.ok(read('robots.txt').includes('Sitemap: '+new URL('sitemap.xml',url).href));
});
