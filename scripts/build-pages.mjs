import {copyFile,mkdir,rm} from "node:fs/promises";
const files=['index.html','gallery.css','relay-canopy-ui.js','llms.txt','llm.txt','LICENSE','docs/API.md','PHASES.md',...["vane","shutter","dew","rain","mist","lens","relay","gust"].flatMap(k=>[k+'/index.html',k+'/'+k+'.js'])];
await rm('site',{recursive:true,force:true});
for(const p of files){await mkdir('site/'+(p.includes('/')?p.slice(0,p.lastIndexOf('/')):''),{recursive:true});await copyFile(p,'site/'+p)}
