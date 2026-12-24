const {test}=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('details preserve original data and use an accessible native dialog',()=>{
 const html=read('index.html'),js=read('script.js');
 assert.match(html,/<dialog id="project-detail"[^>]*aria-labelledby="project-detail-title"/);
 assert.match(html,/id="project-detail-title" tabindex="-1"/);
 assert.match(js,/card\.querySelector\('\.project-info > p'\)/);
 assert.match(js,/card\.querySelectorAll\('\.project-links a\[href\]'\)/);
 assert.match(js,/projectDialog\.showModal\(\)/);
 assert.match(js,/dialogOpener\?\.isConnected/);
 assert.match(js,/relatedEntries\(entry\)/);
 assert.doesNotMatch(js.slice(js.indexOf('// Project details reuse'),js.indexOf('// Animated stats are optional')), /\.innerHTML\s*=/);
});
