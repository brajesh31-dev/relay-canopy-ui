import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,readdirSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const modes=['vane', 'shutter', 'dew', 'rain', 'mist', 'lens', 'relay', 'gust'];
test('site entry and independently addressable component documents',()=>{
 const root=readFileSync('index.html','utf8');
 for(const m of modes){
   assert.ok(root.includes('<canopy-'+m+'>'));
   assert.ok(readFileSync(m+'/index.html','utf8').includes('./'+m+'.js'));
 }
 assert.ok(!readdirSync('.').includes('src'));
 for(const f of ['llms.txt','llm.txt','LICENSE','docs/API.md','PHASES.md'])assert.ok(readFileSync(f,'utf8').length>50);
});
function pack(dir,modesExpected){
 const t=mkdtempSync(join(tmpdir(),'canopy-'));
 try{
  const npm=(args,cwd)=>execFileSync('npm',args,{cwd,encoding:'utf8'});
  const [report]=JSON.parse(npm(['pack','--json','--pack-destination',t],dir));
  assert.ok(report.files.some(f=>f.path==='LICENSE'));
  assert.ok(!report.files.some(f=>f.path.startsWith('tests/')||f.path.endsWith('.html')));
  const pkg=join(t,'consumer'); mkdirSync(pkg);
  npm(['install','--offline','--ignore-scripts','--no-audit','--no-fund','--no-save',join(t,report.filename)],pkg);
  const script='globalThis.HTMLElement=class {};const tags=[];globalThis.customElements={get:t=>tags.includes(t),define:t=>tags.push(t)};await import('+JSON.stringify(report.name)+');process.stdout.write(JSON.stringify(tags))';
  const tags=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script],{cwd:pkg,encoding:'utf8'}));
  assert.deepEqual(tags,modesExpected.map(m=>'canopy-'+m));
 }finally{rmSync(t,{recursive:true,force:true})}
}
for(const m of modes)test(m+' offline package registers only its own tag',()=>pack(m,[m]));
test('umbrella offline package registers all eight tags',()=>pack('.',modes));
