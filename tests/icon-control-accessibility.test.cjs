const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');

test('each social destination has an accessible name and its icon is decorative', () => {
  const links = [...html.matchAll(/<a\b([^>]*\bclass="social-link"[^>]*)>([\s\S]*?)<\/a\s*>/g)];
  assert.equal(links.length, 12);
  for (const [, attributes, body] of links) {
    const href = attributes.match(/href="([^"]+)"/)[1];
    const name = attributes.match(/aria-label="([^"]+)"/)?.[1];
    const expected = {'wa.me':'WhatsApp','www.linkedin.com':'LinkedIn','github.com':'GitHub','www.instagram.com':'Instagram'}[new URL(href).hostname];
    assert.equal(name, expected);
    assert.ok(expected);
    assert.match(body, /<i\b[^>]*aria-hidden="true"/);
  }
});

test('back-to-top button is keyboard-operable and places focus on visible top content', () => {
  assert.match(html, /<button\b[^>]*type="button"[^>]*class="back-to-top"[^>]*aria-label="Back to top"/);
  assert.match(html, /<h1\b[^>]*id="page-title"[^>]*tabindex="-1"/);
  const script = read('script.js');
  const source = script.slice(script.indexOf('// Back to top button'), script.indexOf('// Scroll reveal animations'));
  assert.ok(source.includes('backToTop'));
  const callbacks = {};
  let visible = false;
  let focused = false;
  let scrolled = false;
  const reducedMotion = {matches:false};
  const behaviors = [];
  const document = {
    querySelector: () => ({classList:{add: () => visible=true, remove: () => visible=false},addEventListener:(name,handler)=>callbacks[name]=handler}),
    getElementById: id => {assert.equal(id, 'page-title');return {focus: options=>{assert.equal(options.preventScroll,true);focused=true;}};}
  };
  const window = {scrollY:0,addEventListener:(name,handler)=>callbacks[name]=handler,scrollTo:options=>{assert.equal(options.top,0);assert.ok(focused);behaviors.push(options.behavior);scrolled=true;}};
  vm.runInNewContext(source,{window,document,reducedMotion});
  window.scrollY=600;callbacks.scroll();assert.ok(visible);
  callbacks.click();assert.ok(scrolled);
  reducedMotion.matches=true;callbacks.click();
  assert.deepEqual(behaviors,['smooth','instant']);
  window.scrollY=0;callbacks.scroll();assert.ok(!visible);
});
