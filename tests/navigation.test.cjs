const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function element() {const classes=new Set(), handlers={}, attrs={}; return {handlers,attrs,focusCount:0,focus(){this.focusCount++},contains:()=>false,addEventListener(k,fn){(handlers[k]??=[]).push(fn)},dispatch(k,e={}){for(const fn of handlers[k]??[])fn(e)},getAttribute(k){return attrs[k]??null},setAttribute(k,v){attrs[k]=v},classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k),toggle(k,v){v?classes.add(k):classes.delete(k)}}};}
const path = require('node:path');
const get = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const js=get('script.js'); const menu=js.slice(js.indexOf('    // Mobile navigation disclosure.'),js.indexOf('    // Active nav link on scroll'));
const btn=element(),nav=element(),first=element(),doc=element(),media=element();btn.setAttribute('aria-expanded','false');
doc.documentElement={classList:{add(){}}};doc.querySelector=s=>s==='.hamburger'?btn:nav;doc.querySelectorAll=()=>[first];
vm.runInNewContext(menu,{document:doc,window:{matchMedia:()=>media}});
btn.dispatch('click',{detail:0});assert.equal(btn.attrs['aria-expanded'],'true');assert(nav.classList.contains('active'));assert.equal(first.focusCount,0);
doc.dispatch('keydown',{key:'Escape'});assert.equal(btn.attrs['aria-expanded'],'false');assert.equal(btn.focusCount,1);
btn.dispatch('click',{detail:1});first.dispatch('click');assert.equal(btn.attrs['aria-expanded'],'false');
btn.dispatch('click',{detail:1});media.dispatch('change');assert.equal(btn.attrs['aria-expanded'],'false');
assert(get('index.html').indexOf('<button class="hamburger"') < get('index.html').indexOf('<ul class="nav-links"')); 
assert.match(get('index.html'),/<button class="hamburger" type="button" aria-label="Toggle navigation"\s+aria-controls="primary-navigation" aria-expanded="false">/);
assert.match(get('style.css'),/right: -100%;\s+visibility: hidden;/);
assert.match(get('style.css'),/\.nav-links\.active \{\s+right: 0;\s+visibility: visible;/);
console.log('Portfolio: keyboard activation logic, Escape, focus restoration, link close, resize reset, markup and visibility rules PASS');
