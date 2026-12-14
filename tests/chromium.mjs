import {spawn} from "node:child_process";
import {mkdir,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve,sep} from "node:path";
import {createServer} from "node:http";
import assert from "node:assert/strict";
const browserPath=process.env.CHROMIUM_BIN||"chromium";
const root=resolve("site"),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dir=await mkdtemp(join(tmpdir(),"canopy-browser-"));
const server=createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,"http://localhost").pathname;
  let path=resolve(root,"."+decodeURIComponent(pathname)+(pathname.endsWith("/")?"index.html":""));
  if(!path.startsWith(root+sep))return res.writeHead(403).end();
  const body=await readFile(path);
  const types={html:"text/html",css:"text/css",js:"text/javascript"};
  res.writeHead(200,{"Content-Type":types[path.split(".").pop()]||"text/plain"}).end(body);
 }catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const browser=spawn(browserPath,["--no-sandbox","--headless","--disable-dev-shm-usage","--user-data-dir="+dir,"--remote-debugging-port=0","about:blank"],{stdio:"ignore"});
let socket,seq=0;const slots=new Map(),errors=[];
try{
 const port=await (async()=>{for(let j=0;j<100;j++){try{return (await readFile(join(dir,"DevToolsActivePort"),"utf8")).split("\n")[0]}catch{await sleep(70)}}throw Error("Chromium did not start")})();
 const [tab]=await(await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",fail,{once:true})});
 socket.addEventListener("message",e=>{const m=JSON.parse(e.data);if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.text);if(slots.has(m.id)){const [ok,fail]=slots.get(m.id);slots.delete(m.id);m.error?fail(Error(m.error.message)):ok(m.result)}});
 const cdp=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;slots.set(id,[ok,fail]);socket.send(JSON.stringify({id,method,params}))});
 const expr=async expression=>{const r=await cdp("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 const go=async (route,tag)=>{await cdp("Page.navigate",{url:base+route});for(let j=0;j<100;j++){try{if(await expr("location.pathname==="+JSON.stringify(route)+" && !!customElements.get("+JSON.stringify(tag)+") && !!document.querySelector("+JSON.stringify(tag)+")?.shadowRoot"))return}catch{}await sleep(40)}throw Error("Route not ready: "+route)};
 const key=async(key,code=key,v=0)=>{for(const type of ["keyDown","keyUp"])await cdp("Input.dispatchKeyEvent",{type,key,code,windowsVirtualKeyCode:v,nativeVirtualKeyCode:v})};
 const inspect=(m,s)=>expr("(()=>{const e=document.querySelector('canopy-"+m+"');const b=e.shadowRoot.querySelector('input,button,select');return "+s+"})()");


 const evidence=process.env.RELAY_CANOPY_EVIDENCE;
 if(evidence)await mkdir(evidence,{recursive:true});
 const snapshot=async(name,tag)=>{
  if(!evidence)return;
  const clip=await expr("(()=>{const r=document.querySelector("+JSON.stringify(tag)+").getBoundingClientRect();return {x:scrollX+r.x,y:scrollY+r.y,width:r.width,height:r.height,scale:1}})()");
  const shot=await cdp("Page.captureScreenshot",{format:"png",captureBeyondViewport:true,clip});
  await writeFile(join(evidence,name+".png"),Buffer.from(shot.data,"base64"));
 };
 const modes=["vane","shutter","dew","rain","mist","lens","relay","gust"];
 const deep=(m,s)=>expr("(async()=>{const e=document.querySelector('canopy-"+m+"');const rt=e.shadowRoot;const q=n=>rt.querySelector(n);"+s+"})()");
 const state=(m,s,p)=>deep(m,"return getComputedStyle(q("+JSON.stringify(s)+"))."+p);
 const op=async(m,s)=>Number(await state(m,s,"opacity"));
 const awaitPeak=async(m,s,wait=950)=>{let n=0;const until=Date.now()+wait;while(Date.now()<until){n=Math.max(n,await op(m,s));await sleep(24)}return n};
 await cdp("Runtime.enable");
 await cdp("Emulation.setDeviceMetricsOverride",{width:1280,height:960,deviceScaleFactor:1,mobile:false});
 await go("/","canopy-vane");
 assert.equal(await expr("document.querySelectorAll('main>section').length"),8);
 // Chromium can skip most of the first animation after a cold start.
 // Drive just these vane frames on a controlled clock, and sample the
 // real computed SVG matrices and latch opacity at each rendered pose.
 const vane=await deep("vane",`
  const raf=window.requestAnimationFrame, caf=window.cancelAnimationFrame;
  const originalNow=Object.getOwnPropertyDescriptor(performance,"now");
  let now=performance.now(),id=0;
  const jobs=new Map(),needle=q(".needle"),ring=q(".impact");
  const read=()=>{
   const css=getComputedStyle(needle).transform;
   if(!css.startsWith("matrix("))throw Error("missing vane SVG transform: "+css);
   const m=new DOMMatrixReadOnly(css);
   const angle=Math.atan2(m.m12,m.m11)*180/Math.PI;
   if(!Number.isFinite(angle))throw Error("invalid vane matrix: "+css);
   return {angle,impact:Number(getComputedStyle(ring).opacity)};
  };
  const move=target=>{
   e.value=target;
   const frames=[];
   for(let i=0;i<55&&jobs.size;i++){
    now+=16;
    const active=[...jobs.values()];jobs.clear();active.forEach(fn=>fn(now));
    frames.push(read());
   }
   if(jobs.size||frames.length<15)throw Error("vane did not schedule and settle its intermediate frames");
   return frames;
  };
  try{
   window.requestAnimationFrame=fn=>{jobs.set(++id,fn);return id};
   window.cancelAnimationFrame=i=>jobs.delete(i);
   Object.defineProperty(performance,"now",{value:()=>now,configurable:true});
   const initial=move(350),crossed=move(5),long=move(190);
   return {ready:initial.at(-1).angle,crossed,long};
  }finally{
   window.requestAnimationFrame=raf;window.cancelAnimationFrame=caf;
   if(originalNow)Object.defineProperty(performance,"now",originalNow);
   else delete performance.now;
  }
 `);
 assert.ok(Math.abs(vane.ready+10)<.02,"first bearing should settle at 350°");
 const path=vane.crossed.map(frame=>frame.angle);
 assert.ok(path.every(angle=>angle>=-11&&angle<=10),"vane crossed the long way: "+JSON.stringify(path));
 assert.ok(path.some(angle=>angle>-9&&angle<4),"no computed intermediate across north");
 assert.ok(Math.abs(path.at(-1)-5)<.02,"vane settles at 5° after crossing north");
 const quiet=Math.max(...vane.crossed.map(frame=>frame.impact));
 const loud=Math.max(...vane.long.map(frame=>frame.impact));
 assert.ok(quiet<.2&&loud>.55&&loud>quiet+.4,"latch impact must scale with swing length");
 assert.equal(vane.long.at(-1).impact,0);
 if(evidence){
  await deep("vane","e.value=5");
  await sleep(805);
  await deep("vane","e.value=190");
  for(let i=0;i<40;i++){
   if(await op("vane",".impact")>.52){await snapshot("01-vane-desktop-latch","canopy-vane");break}
   await sleep(26);
  }
 }
 await go("/shutter/","canopy-shutter");
 await deep("shutter","window.points=[];e.addEventListener('canopy-value-change',x=>points.push(x.detail.value));q('#a').focus()");
 await cdp("Input.dispatchKeyEvent",{type:"keyDown",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 await sleep(560);
 assert.equal(await inspect("shutter","e.value"),0);
 const holding=await state("shutter",".charge","transform");
 assert.match(holding,/matrix\(1, 0, 0, (?:0\.9\d+|1), 0, 0\)/);
 await snapshot("02-shutter-desktop-preload","canopy-shutter");
 await cdp("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
 assert.equal(await inspect("shutter","e.value"),1);
 await sleep(180);
 assert.equal(await op("shutter",".burst"),0);
 await sleep(425);
 assert.ok(await op("shutter",".burst")>.65);
 await snapshot("03-shutter-desktop-threshold","canopy-shutter");
 await sleep(450);
 assert.equal(await op("shutter",".burst"),0);
 await snapshot("04-shutter-desktop-rest","canopy-shutter");
 await key(" ","Space",32);await sleep(800);
 await key(" ","Space",32);
 assert.ok(await awaitPeak("shutter",".burst")<.56,"a tap peaks below a held activation");
 assert.deepEqual(await expr("points"),[1,0,1]);
 await go("/dew/","canopy-dew");
 await deep("dew","window.points=[];e.addEventListener('canopy-value-change',x=>points.push(x.detail.value));q('#a').focus()");
 await key(" ","Space",32);await sleep(2050);
 assert.ok(await op("dew",".bead0")>.18);
 assert.ok(await op("dew",".flash")>.18);
 await snapshot("05-dew-desktop-collection","canopy-dew");
 await key(" ","Space",32);
 const paused=await inspect("dew","e.value"), dropPose=await state("dew",".bead0","transform");
 await sleep(240);
 assert.equal(await inspect("dew","e.value"),paused);
 assert.equal(await state("dew",".bead0","transform"),dropPose);
 await key(" ","Space",32);
 for(let i=0;i<45&&await inspect("dew","e.value")!==100;i++)await sleep(75);
 assert.equal(await inspect("dew","e.value"),100);
 assert.equal(await op("dew",".bead0"),0);
 assert.deepEqual(await expr("points"),[100]);
 await deep("dew","q('#b').focus()");await key(" ","Space",32);
 assert.deepEqual(await expr("points"),[100,0]);
 await cdp("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:2,mobile:true});
 await cdp("Emulation.setTouchEmulationEnabled",{enabled:true,maxTouchPoints:1});
 await go("/shutter/","canopy-shutter");
 await deep("shutter","q('#a').scrollIntoView({block:'center'})");
 const pt=await deep("shutter","const r=q('#a').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}");
 await cdp("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});
 await sleep(155);
 await cdp("Input.dispatchTouchEvent",{type:"touchCancel",touchPoints:[]});
 assert.equal(await inspect("shutter","e.value"),0);
 await sleep(240);
 assert.equal(await state("shutter",".charge","transform"),"matrix(1, 0, 0, 0, 0, 0)");
 await cdp("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[pt]});
 await cdp("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 assert.equal(await inspect("shutter","e.value"),1);
 await sleep(620);
 assert.ok(await op("shutter",".burst")>.15);
 await snapshot("06-shutter-mobile-threshold","canopy-shutter");
 await cdp("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 for(const m of modes){
  await go("/"+m+"/","canopy-"+m);
  assert.equal(await expr("document.documentElement.scrollWidth <= innerWidth"),true,m);
  assert.equal(await expr(JSON.stringify(modes)+".filter(m=>customElements.get('canopy-'+m)).length"),1,m);
  await deep(m,"q('#a').focus()");
  if(m==="vane"){await key("End","End",35);assert.equal(await inspect(m,"e.value"),359);assert.equal(await op(m,".impact"),0);}
  if(m==="shutter"){await key(" ","Space",32);assert.equal(await inspect(m,"e.value"),1);assert.equal(await op(m,".burst"),0);assert.match(await state(m,".left","transform"),/-156/);await snapshot("07-shutter-mobile-reduced","canopy-shutter");}
  if(m==="dew"){await deep(m,"e.value=66");assert.equal(await deep(m,"return q('progress').value"),66);assert.equal(await state(m,".bead0","transform"),"none");assert.equal(await op(m,".flash"),0);}
  if(m==="rain"){for(let i=0;i<4;i++)await key(" ","Space",32);assert.equal(await inspect(m,"e.value"),4);assert.equal(await deep(m,"return q('#a').disabled"),true);}
  if(m==="mist"){await key("End","End",35);assert.deepEqual(await inspect(m,"e.value"),[68,68]);await deep(m,"q('#b').focus()");await key("End","End",35);assert.deepEqual(await inspect(m,"e.value"),[68,100]);}
  if(m==="lens"){await key("End","End",35);await key("Enter","Enter",13);assert.equal(await inspect(m,"e.value"),2);assert.equal(await state(m,".views","transitionDuration"),"0s");}
  if(m==="relay"){await key(" ","Space",32);assert.equal(await inspect(m,"e.value"),0);await deep(m,"rt.querySelectorAll('input[data-bit]')[2].focus()");await key(" ","Space",32);assert.equal(await inspect(m,"e.value"),4);}
  if(m==="gust"){await key("End","End",35);assert.equal(await inspect(m,"e.value"),100);assert.equal(await op(m,".gust-lamp"),1);}
 }
 assert.deepEqual(errors,[]);
 console.log("Chromium: nine routes, eight standalone controls, 390px keyboard/touch/reduced-motion, shortest-arc vane, hold-scaled shutter peak, dew pause/resume/clear.");
}finally{
 socket?.close();browser.kill();server.close();await sleep(200);await rm(dir,{recursive:true,force:true,maxRetries:3});
}
