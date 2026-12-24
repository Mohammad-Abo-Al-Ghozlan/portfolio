const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const js=read('script.js');
const code=js.slice(js.indexOf('    // Theme preference:'),js.indexOf('    // Back to top button'));
function harness(saved,systemDark,blocked=false){
 let dark=false,attrs={},handlers={},media={},writes=[];
 const button={setAttribute:(k,v)=>attrs[k]=v,addEventListener:(k,f)=>handlers[k]=f};
 const body={classList:{toggle:(k,v)=>dark=v,contains:()=>dark}};
 const localStorage={getItem(){if(blocked)throw Error('blocked');return saved},setItem(k,v){if(blocked)throw Error('blocked');writes.push(v)}};
 const window={matchMedia:()=>({matches:systemDark,addEventListener:(k,f)=>media[k]=f})};
 vm.runInNewContext(code,{document:{body,querySelector:()=>button,documentElement:{classList:{add(){}}}},localStorage,window});
 return {dark:()=>dark,attrs,click:()=>handlers.click(),system:v=>media.change({matches:v}),writes};
}
let a=harness(null,true);assert.equal(a.dark(),true);assert.equal(a.attrs['aria-pressed'],'true');a.system(false);assert.equal(a.dark(),false);a.click();assert.equal(a.dark(),true);assert.deepEqual(a.writes,['dark']);a.system(false);assert.equal(a.dark(),true);
let b=harness('light',true);assert.equal(b.dark(),false);b.click();assert.equal(b.dark(),true);
let c=harness(null,false,true);c.click();assert.equal(c.dark(),true);assert.equal(c.attrs['aria-pressed'],'true');
assert.match(read('index.html'),/<button type="button" class="theme-toggle" aria-label="Dark theme" aria-pressed="false">/);
assert.match(read('index.html'),/class="theme-symbol" aria-hidden="true">☾/);
assert.match(code,/theme-symbol.*☀/);
assert.match(read('style.css'),/\.theme-toggle\s*\{[\s\S]*?min-width: 44px;[\s\S]*?min-height: 44px;/);
console.log('Theme: system fallback/change, explicit preference, storage denial, accessible state PASS');
