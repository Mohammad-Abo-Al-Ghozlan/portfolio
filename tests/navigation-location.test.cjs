const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const js = read('script.js');
const source = js.slice(js.indexOf('// Active nav link on scroll'),js.indexOf('// Theme preference:'));

test('active section is announced and updated after initial load, scrolling and short final section',()=>{
 const ids=['home','about','experience','projects','skills','education','contact'];
 const positions=[0,600,1300,1900,2600,3100,3800];
 const window={scrollY:0,innerHeight:700,addEventListener(name,handler){events[name]=handler;},requestAnimationFrame(handler){frames.push(handler);return frames.length;}};
 const events={},frames=[];
 const entries=ids.map((id,i)=>{
   const state={};
   return {id,position:positions[i],state,link:{
     getAttribute:()=> '#'+id,
     classList:{toggle:(name,active)=>state.active=active},
     setAttribute:(name,value)=>state[name]=value,
     removeAttribute:name=>delete state[name]
   }};
 });
 let externalTouched=false;
 const external={getAttribute:()=> 'images/resume.pdf',classList:{toggle:()=>externalTouched=true}};
 const document={documentElement:{scrollHeight:4300},getElementById:id=>{
   const entry=entries.find(e=>e.id===id);
   return entry&&{getBoundingClientRect:()=>({top:entry.position-window.scrollY})};
 }};
 const header={getBoundingClientRect:()=>({height:84})};
 const assertCurrent=id=>{
   assert.deepEqual(entries.filter(x=>x.state.active).map(x=>x.id),[id]);
   assert.deepEqual(entries.filter(x=>x.state['aria-current']==='location').map(x=>x.id),[id]);
   assert.equal(externalTouched,false);
 };
 vm.runInNewContext(source,{document,window,header,navItems:[...entries.map(x=>x.link),external]});
 assertCurrent('home');
 window.scrollY=1850;events.scroll();events.scroll();assert.equal(frames.length,1);frames.shift()();assertCurrent('projects');
 window.scrollY=3600;events.scroll();frames.shift()();assertCurrent('contact');
 window.scrollY=600;events.hashchange();frames.shift()();assertCurrent('about');
 assert.ok(events.resize);assert.ok(events.load);
});

test('initial HTML provides an accessible home state before JavaScript',()=>{
 assert.match(read('index.html'),/<a href="#home" class="active" aria-current="location">Home<\/a>/);
});
