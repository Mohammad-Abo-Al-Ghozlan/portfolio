const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
test('print media styles keep the full profile readable without controls or animations',()=>{
  const css=fs.readFileSync(path.join(__dirname,'../style.css'),'utf8');
  const print=css.slice(css.lastIndexOf('@media print'));
  assert.match(print,/\.project-card, \.project-card\[hidden\]\s*\{[\s\S]*?display: block !important/);
  assert.match(print,/\.contact-form, \.back-to-top,[\s\S]*?display: none !important/);
  assert.match(print,/animation: none !important/);
  assert.match(print,/break-inside: avoid/);
});
