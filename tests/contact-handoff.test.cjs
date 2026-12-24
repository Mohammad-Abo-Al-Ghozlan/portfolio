const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const script = read('script.js');
const code = script.slice(script.indexOf('    // WhatsApp contact handoff'), script.indexOf('    // Initialize particles.js'));
const defaults = {name:'  A & B  ', email:'hello@example.test', phone:'+961 01 234', subject:'R&D? #100%', message:'مرحبا\nA+B'};
const fields=Object.fromEntries(Object.entries(defaults).map(([id,value])=>[id,{
 value, validation:'', events:{}, setCustomValidity(message){this.validation=message;},
 addEventListener(name,fn){this.events[name]=fn;}
}]));
let callback, valid = true, destination, calls = 0;
const form = {reportValidity:()=>valid && Object.values(fields).every(f=>!f.validation), addEventListener:(event,fn)=>{assert.equal(event,'submit');callback=fn}};
const document = {getElementById:id=>id==='contactForm'?form:fields[id]};
vm.runInNewContext(code,{document,URL,window:{location:{assign:url=>{destination=url;calls++}}}});
const submit=()=>callback({preventDefault(){}});
submit();assert.equal(calls,1);
const result = new URL(destination);
assert.equal(result.origin,'https://wa.me');
assert.equal(result.pathname,'/96181985614');
const text=result.searchParams.get('text');
for (const value of Object.values(defaults)) assert(text.includes(value.trim()));
for (const key of Object.keys(fields)) {
 const field=fields[key],previous=field.value;
 field.value='   ';submit();assert.equal(calls,1);assert.match(field.validation,/not just spaces/);
 field.value=previous;field.events.input();assert.equal(field.validation,'');
}
fields.message.value='x'.repeat(1201);submit();assert.equal(calls,1);assert.match(fields.message.validation,/1200/);
fields.message.value=defaults.message;fields.message.events.input();assert.equal(fields.message.validation,'');
valid=false;submit();assert.equal(calls,1);
const html=read('index.html');
for(const [id,max] of Object.entries({name:100,email:254,phone:40,subject:120,message:1200})){
 const tag=html.match(new RegExp('<(?:input|textarea)\\b[^>]*id="'+id+'"[^>]*>'))[0];
 assert.match(tag,new RegExp('maxlength="'+max+'"'));
}
assert.match(html, /id="name" autocomplete="name"/);
assert.match(html, /id="email" autocomplete="email"/);
assert(html.includes('Continue to WhatsApp'));
assert(!code.includes('alert('));assert(!code.includes('.reset('));
console.log('Contact handoff: trimmed required fields, length limits, encoding, validity and truthful status PASS');
