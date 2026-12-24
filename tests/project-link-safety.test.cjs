const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
test('project links marked unavailable cannot navigate or receive tab focus',()=>{
  const disabled=Array.from(html.matchAll(/<[^>]+class="[^"]*\bdis-btn\b[^"]*"[^>]*>/g),m=>m[0]);
  assert.ok(disabled.length>0);
  for(const tag of disabled){
    assert.match(tag,/^<span\b/);
    assert.match(tag,/role="link"/);
    assert.match(tag,/aria-disabled="true"/);
    assert.doesNotMatch(tag,/\b(?:href|tabindex|onclick)=/i);
  }
});
test('all links opening a new tab isolate window.opener',()=>{
  const external=Array.from(html.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/g),m=>m[0]);
  assert.ok(external.length>0);
  for(const tag of external){
    assert.match(tag,/\brel="[^"]*\bnoopener\b[^"]*"/);
    assert.doesNotMatch(tag,/href="#"/);
  }
});
