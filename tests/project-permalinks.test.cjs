const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('every listed project has a unique stable permalink and focus target',()=>{
 const html=read('index.html');
 const ids=Array.from(html.matchAll(/<div id="(project-[a-z0-9-]+)" tabindex="-1" class="project-card reveal-up"/g),m=>m[1]);
 assert.equal(ids.length,12);assert.equal(new Set(ids).size,ids.length);
 for(const id of ids)assert.match(html,new RegExp('<a class="project-permalink" href="#'+id+'"'));
 assert.equal((html.match(/class="project-share-status" role="status"/g)||[]).length,ids.length);
 const js=read('script.js');
 assert.match(js,/new URL\(location.pathname, location.origin\)/);
 assert.match(js,/navigator.clipboard.writeText\(destination.href\)/);
 assert.match(js,/location.hash = card.id/);
});
