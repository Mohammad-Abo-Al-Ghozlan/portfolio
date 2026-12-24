const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const expected={
  "images/momento-occasions.png": [
    1911,
    943
  ],
  "images/portfolio.png": [
    1254,
    1254
  ],
  "images/atcc.png": [
    1900,
    937
  ],
  "images/pos.png": [
    1920,
    889
  ],
  "images/swisslife.png": [
    1894,
    889
  ],
  "images/schol.png": [
    1897,
    891
  ],
  "images/ecom.png": [
    1894,
    886
  ],
  "images/gms.jpg": [
    1366,
    657
  ],
  "images/sns.png": [
    1891,
    895
  ],
  "images/app.png": [
    606,
    1024
  ],
  "images/imaa-pos.png": [
    1901,
    911
  ],
  "images/imaa-acc-sys.png": [
    1918,
    907
  ],
  "images/reservations.png": [
    1902,
    912
  ]
};
test('hero is eager and project images lazy with measured intrinsic dimensions',()=>{
  const allImages=Array.from(html.matchAll(/<img\b[^>]*>/g),m=>m[0]);
  const deferred=allImages.filter(tag=>tag.includes('id="project-detail-image"'));
  assert.equal(deferred.length,1);
  assert.doesNotMatch(deferred[0],/\bsrc=/);
  assert.match(deferred[0],/\bhidden\b/);
  const images=allImages.filter(tag=>!deferred.includes(tag));
  assert.equal(images.length,Object.keys(expected).length);
  const seen=new Set();
  for(const tag of images){
    const get=key=>tag.match(new RegExp('\\b'+key+'="([^"]+)"'))?.[1];
    const src=get('src');
    assert.ok(expected[src],src); assert.ok(!seen.has(src)); seen.add(src);
    assert.deepEqual([Number(get('width')),Number(get('height'))],expected[src]);
    if(src==='images/portfolio.png'){
      assert.equal(get('loading'),'eager');assert.equal(get('fetchpriority'),'high');
    }else{
      assert.equal(get('loading'),'lazy');assert.equal(get('decoding'),'async');
      assert.equal(get('fetchpriority'),undefined);
    }
  }
});
