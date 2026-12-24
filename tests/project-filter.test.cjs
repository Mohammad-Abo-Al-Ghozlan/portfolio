const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const script = read('script.js');
const code = script.slice(script.indexOf('    // Project filtering:'), script.indexOf('    // Animate skill bars'));
const control = () => ({ value:'', hidden:true, handlers:{}, addEventListener(k, fn){ this.handlers[k]=fn; }, dispatch(k){ this.handlers[k](); } });
const buttons = ['all','web','mobile','ecommerce','none'].map(filter => ({
  dataset:{filter},attrs:{},classList:{toggle(){}},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.click=fn}
}));
const data = [
  ['web ecommerce','Café Store',['Laravel']],
  ['mobile','Flutter App',['Flutter']],
  ['webapp','Laravel Dashboard',['Laravel']],
  ['ecommerce','Shop',['Vue']],
  ['','Other',['VueJS']]
];
const cards = data.map(([category, title, tags]) => ({
  dataset:{category}, title,
  querySelector:()=>({textContent:title}),
  querySelectorAll:s=>(s==='.project-tech span'?tags:[title,...tags]).map(textContent=>({textContent}))
}));
const status={}, search=control(), tech=control(), order=control(), clear=control(), panel={hidden:true};
const options=[]; tech.append=el=>options.push(el); order.value='default';
let cardOrder=cards.slice(); const grid={append(card){cardOrder=cardOrder.filter(x=>x!==card);cardOrder.push(card)}};
const nodes={'project-results':status,'project-search':search,'project-search-control':panel,'project-technology':tech,'project-order':order,'project-clear':clear};
vm.runInNewContext(code,{document:{documentElement:{classList:{add(){}}},querySelectorAll:s=>s==='.filter-btn'?buttons:cards,querySelector:()=>grid,getElementById:id=>nodes[id],createElement:()=>({})}});
const shown=()=>cards.filter(x=>!x.hidden).map(x=>x.title);
assert.equal(panel.hidden,false);
assert.equal(status.textContent,'5 projects shown');
assert.deepEqual(options.map(x=>x.value),['flutter','laravel','vue','vuejs']);
buttons[1].click();assert.deepEqual(shown(),['Café Store']);
buttons[3].click();assert.deepEqual(shown(),['Café Store','Shop']);
search.value='  CAFE LARAVEL ';search.dispatch('input');assert.deepEqual(shown(),['Café Store']);
buttons[2].click();assert.equal(status.textContent,'No projects match your search.');
search.value='';search.dispatch('input');assert.deepEqual(shown(),['Flutter App']);
buttons[4].click();assert.equal(status.textContent,'No projects match this category.');
buttons[0].click();assert.equal(shown().length,5);
tech.value='vue';tech.dispatch('change');assert.deepEqual(shown(),['Shop']); // Exact tag, not substring of VueJS.
tech.value='laravel';tech.dispatch('change');assert.deepEqual(shown(),['Café Store','Laravel Dashboard']);
buttons[1].click();assert.deepEqual(shown(),['Café Store']);
order.value='name-desc';order.dispatch('change');
assert.deepEqual(cardOrder.map(c=>c.title),['Shop','Other','Laravel Dashboard','Flutter App','Café Store']);
clear.dispatch('click');assert.equal(status.textContent,'5 projects shown');assert.deepEqual(cardOrder,cards);assert.equal(tech.value,'');
assert.match(read('index.html'),/for="project-technology"/);assert.match(read('index.html'),/for="project-order"/);
assert.match(read('style.css'),/\.project-card\[hidden\]\s*\{\s*display: none !important/);
console.log('Project discovery: exact category and technology, normalized search, alphabetical order, counts and clear PASS');
