const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('skill evidence uses exact existing project tags and no numeric proficiency ratings',()=>{
 const html=read('index.html'),script=read('script.js');
 const skills=html.slice(html.indexOf('<section id="skills"'),html.indexOf('<section id="education"'));
 assert.equal((skills.match(/data-skill-tags=/g)||[]).length,26);
 assert.doesNotMatch(skills,/data-progress=|\b\d+%/);
 const functionCode=script.slice(script.indexOf('    function projectsForSkill('),script.indexOf('    for (const skill of'));
 const entries=[{name:'A',technologies:['reactjs','html']},{name:'B',technologies:['reactive','c#']},{name:'C',technologies:['c','javascript']}];
 const ctx={normalizeSearch:s=>s.toLowerCase().trim(),entries};
 vm.createContext(ctx);vm.runInContext(functionCode,ctx);
 assert.deepEqual(Array.from(vm.runInContext('projectsForSkill("react|reactjs",entries)',ctx),x=>x.name),['A']);
 assert.deepEqual(Array.from(vm.runInContext('projectsForSkill("c",entries)',ctx),x=>x.name),['C']);
 assert.deepEqual(Array.from(vm.runInContext('projectsForSkill("python",entries)',ctx)),[]);
 assert.match(script,/link.href = '#' \+ entry.card.id/);
});
