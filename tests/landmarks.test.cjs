const {test}=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('one main landmark wraps every content section with a focusable skip target',()=>{
const html=read('index.html');assert.equal((html.match(/<main\b/g)||[]).length,1);
const main=html.match(/<main id="main-content" tabindex="-1">([\s\S]*?)<\/main>/)[1];
for(const id of ['home','about','experience','projects','skills','education','contact'])assert.match(main,new RegExp('<section id="'+id+'"'));
assert.match(html,/<body>\s*<a class="skip-link" href="#main-content">Skip to main content<\/a>/);
assert.match(html,/<nav aria-label="Primary navigation">/);
assert.match(html,/<nav class="footer-nav" aria-label="Footer navigation">/);
assert.match(read('style.css'),/\.skip-link:focus\s*\{[\s\S]*?transform: translateY\(0\)/);
});
