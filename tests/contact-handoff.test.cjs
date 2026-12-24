const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('contact drafts validate required values, encode both destinations, and copy only when requested',async()=>{
 const script=read('script.js');
 const code=script.slice(script.indexOf('    // WhatsApp contact handoff'),script.indexOf('    // Initialize particles.js'));
 const defaults={name:'  A & B  ',email:'hello@example.test',phone:'+961 01 234',subject:'R&D? #100%',message:'مرحبا\nA+B'};
 const fields=Object.fromEntries(Object.entries(defaults).map(([id,value])=>[id,{value,validation:'',events:{},setCustomValidity(m){this.validation=m},addEventListener(k,fn){this.events[k]=fn}}]));
 let callback,valid=true,destination,calls=0,clipboard='';
 const copyButton={}, status={}, count={};
 const form={querySelector:()=>copyButton,reportValidity:()=>valid&&Object.values(fields).every(f=>!f.validation),addEventListener:(event,fn)=>{assert.equal(event,'submit');callback=fn}};
 const nodes={contactForm:form,'contact-draft-status':status,'message-count':count,...fields};
 vm.runInNewContext(code,{document:{getElementById:id=>nodes[id],documentElement:{classList:{add(){}}}},URL,encodeURIComponent,navigator:{clipboard:{writeText:async t=>{clipboard=t}}},window:{location:{assign:url=>{destination=url;calls++}}}});
 const submit=channel=>callback({preventDefault(){},submitter:{value:channel}});
 await submit('whatsapp');assert.equal(calls,1);
 let target=new URL(destination);assert.equal(target.origin,'https://wa.me');assert.equal(target.pathname,'/96181985614');
 for(const value of Object.values(defaults))assert(target.searchParams.get('text').includes(value.trim()));
 await submit('email');assert.equal(calls,2);target=new URL(destination);
 assert.equal(target.protocol,'mailto:');assert.equal(target.pathname,'abo.al.ghozlan.mohammad@gmail.com');
 assert.equal(target.searchParams.get('subject'),defaults.subject);assert(target.searchParams.get('body').includes('مرحبا\r\nA+B'));
 await submit('copy');assert.equal(calls,2);assert(clipboard.includes('A & B'));assert.match(status.textContent,/Nothing has been sent/);
 assert.equal(count.textContent,defaults.message.length+' / 1200 characters');
 for(const key of ['name','subject','message']){
  const field=fields[key],previous=field.value;field.value='   ';await submit('whatsapp');assert.equal(calls,2);assert.match(field.validation,/not just spaces/);field.value=previous;field.events.input();assert.equal(field.validation,'');
 }
 fields.email.value='';fields.phone.value='';await submit('whatsapp');assert.equal(calls,3);
 assert(!new URL(destination).searchParams.get('text').includes('Phone:'));
 fields.message.value='x'.repeat(1201);await submit('email');assert.equal(calls,3);assert.match(fields.message.validation,/1200/);
 fields.message.value=defaults.message;fields.message.events.input();valid=false;await submit('copy');assert.equal(calls,3);
 const html=read('index.html');
 for(const [id,max] of Object.entries({name:100,email:254,phone:40,subject:120,message:1200})){
  const tag=html.match(new RegExp('<(?:input|textarea)\\b[^>]*id="'+id+'"[^>]*>'))[0];assert.match(tag,new RegExp('maxlength="'+max+'"'));
 }
 assert.match(html,/id="name" autocomplete="name"/);assert(html.includes('Continue to WhatsApp'));assert(!code.includes('.reset('));
});
