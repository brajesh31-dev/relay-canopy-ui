const cap=(v,a,b)=>Math.min(b,Math.max(a,v));
const between=(t,a,b)=>cap((t-a)/(b-a),0,1);
const ease=t=>1-(1-t)**3;
const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*between(t,a,b))**2;
const blend=(a,b,t)=>a+(b-a)*t;
const shortArc=(a,b)=>((b-a+540)%360+360)%360-180;
const toNum=(v,last,max)=>typeof v==='number'||(typeof v==='string'&&v.trim()!=='')?Number.isFinite(Number(v))?cap(Math.round(Number(v)),0,max):last:last;
class CanopyControl extends HTMLElement{
  static observedAttributes=['value','disabled'];
  #value=0;
  #fields;#fieldset;#graphic;#output;
  #reduced=matchMedia('(prefers-reduced-motion: reduce)');
  #motion=0;#model={};
  #valueTime=0;#running=false;
  #prime=NaN;#ready=-Infinity;#strength=.46;
  #changed=()=>this.#snap();
  constructor(){
    super();
    this.attachShadow({mode:'open'});
    this.shadowRoot.innerHTML=`<style>:host{display:block;color:#eff8e9;font:500 .94rem/1.45 system-ui,sans-serif}article{overflow:hidden;border:1px solid #758e77;border-radius:15px;background:linear-gradient(150deg,#354c3f,#182c28 70%)}svg{display:block;width:100%;aspect-ratio:2/1;background:#20352e}.label{fill:#d6eac7;font:13px monospace}.rim{fill:url(#metal);stroke:#b8c49d;stroke-width:2}.face{fill:url(#glass);stroke:#253e36;stroke-width:2}.panel{padding:1rem 1.12rem}h2{font:600 1.42rem/1.15 Georgia,serif;margin:0}p{color:#d5e6d0;margin:.35rem 0 .75rem}fieldset{display:flex;min-inline-size:0;flex-wrap:wrap;gap:.45rem .8rem;align-items:center;border:0;padding:0;margin:0}label{display:flex;align-items:center;gap:.44rem}input{accent-color:#b1e4a3;max-width:100%;min-height:44px}input[type=range]{width:clamp(88px,30vw,145px)}button,select{background:#172c28;border:1px solid #90ad8a;border-radius:7px;min-height:44px;padding:.4rem .65rem;color:#f1f9eb;font:inherit}button:disabled{opacity:.55}progress{max-width:100%;accent-color:#b1e4a3}:is(button,select,input):focus-visible{outline:3px solid #ffda95;outline-offset:3px}output{display:block;margin-top:.5rem;letter-spacing:.08em;color:#e5efd2;font-size:.82rem}.needle{transform-origin:360px 174px}.charge{transform-origin:0 212px}.fill{transition:transform 480ms cubic-bezier(.19,.8,.22,1);transform-origin:360px 257px}.views{transition:transform 620ms cubic-bezier(.19,.78,.24,1)}.branch{transition:opacity 320ms ease}.drop,.flash{pointer-events:none}@media(prefers-reduced-motion:reduce){.fill,.views,.branch{transition:none}}</style><article><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" aria-hidden="true"><defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#283f3c"/><stop offset="1" stop-color="#111f21"/></linearGradient>
<linearGradient id="metal"><stop stop-color="#3c4f45"/><stop offset=".31" stop-color="#b9c8a1"/><stop offset=".51" stop-color="#6b7d67"/><stop offset="1" stop-color="#99895f"/></linearGradient>
<linearGradient id="glass" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#182e2b"/><stop offset=".46" stop-color="#466f62"/><stop offset=".54" stop-color="#2f5148"/><stop offset="1" stop-color="#90ab8a"/></linearGradient>
<linearGradient id="forest" x2="0" y2="1"><stop stop-color="#46786b"/><stop offset=".35" stop-color="#cfbe7a"/><stop offset="1" stop-color="#2b5440"/></linearGradient>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="#d9fff6"/><stop offset=".41" stop-color="#8bd5d1"/><stop offset="1" stop-color="#26717c"/></linearGradient>
<linearGradient id="amber"><stop stop-color="#775d3e"/><stop offset=".45" stop-color="#ffe59a"/><stop offset="1" stop-color="#997445"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe69b" stop-opacity=".79"/><stop offset="1" stop-color="#fceb92" stop-opacity="0"/></radialGradient>
<radialGradient id="coolglow"><stop stop-color="#d6ffe6" stop-opacity=".72"/><stop offset="1" stop-color="#adf6ff" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 .5h14m-13.5 0v14" stroke="#d4e9bc" opacity=".16"/></pattern>
<pattern id="slats" width="15" height="19" patternUnits="userSpaceOnUse"><path d="M0 2h15m-15 14h15" stroke="#b7c295" stroke-opacity=".47"/><path d="M0 5h15m-15 1h15" stroke="#152d28" opacity=".65"/></pattern>
<clipPath id="bay"><rect x="204" y="92" width="312" height="173" rx="8"/></clipPath>
<clipPath id="lens"><circle cx="360" cy="174" r="90"/></clipPath>
<clipPath id="cup"><path d="M302 175h116l-13 83h-90z"/></clipPath>
</defs><rect x="4" y="4" width="712" height="352" rx="18" fill="url(#night)" stroke="#86a38c" stroke-width="2"/><rect x="17" y="17" width="686" height="326" rx="12" fill="url(#grid)" stroke="#74907a" stroke-opacity=".7"/>
<path d="M31 81V31h52m554 0h52v50m0 197v52h-52m-554 0H31v-52" stroke="#d2b67b" stroke-width="2" fill="none"/>
<path d="M17 296l67-68 39 35 42-66 48 99 40-64 53 64 39-51 45 58 45-41 35 28 27-50 92 68 45-90 69 57v50H17z" fill="#122d28" opacity=".55"/>
<path d="M17 313l50-31 38 16 50-33 56 42 68-15 49 13 35-13 82 26 35-22 85 20 36-39 89 10v42H17z" fill="#172820" opacity=".56"/>
<rect x="44" y="43" width="237" height="25" rx="4" fill="#263d34" stroke="#758e77"/><text x="56" y="60" class="label" letter-spacing="2">RELAY / CANOPY STATION</text>
<path d="M49 290h623m-623 8h623" stroke="#b6d5ae" opacity=".24"/><rect x="195" y="83" width="330" height="191" rx="14" class="rim"/><rect x="204" y="92" width="312" height="173" rx="8" fill="url(#forest)"/><g class="clearance" clip-path="url(#bay)"><defs><linearGradient id="haze" x2="0" y2="1"><stop stop-color="#ebd795" stop-opacity=".05"/><stop offset=".68" stop-color="#f3d88b" stop-opacity=".48"/><stop offset="1" stop-color="#2a5a4b" stop-opacity=".19"/></linearGradient><path id="tree" d="M0-34l6 12H3l9 13H6l11 9h-34l11-9h-6l9-13h-3Z"/><path id="longtree" d="M0-49l5 13H2l8 14H5l11 15H8l14 7h-44l14-7h-8l11-15h-5l8-14h-3Z"/></defs>
<path d="M198 241q49-51 62-62l13-6 18-14 22 29 19 8 16-15 17-19 15-8 14-15 14 11 15 8 14 25 35 13 43 52Z" fill="#5c7c68"/>
<path d="M198 260q41-45 77-55t54 3q39-34 50-35l17 5 24-18 11 8 11 17 34 8 39 66z" fill="#336657"/>
<path d="M196 252q33-22 65-25 41 2 71-18t71 5q51 6 113-11v63H196z" fill="#254e44"/>
<rect x="201" y="139" width="315" height="105" fill="url(#haze)"/>
<g opacity=".78" fill="#304d3e">
<use href="#tree" transform="translate(211 232) scale(0.420)"/><use href="#tree" transform="translate(226 235) scale(0.524)"/><use href="#tree" transform="translate(241 238) scale(0.628)"/><use href="#tree" transform="translate(256 241) scale(0.732)"/><use href="#tree" transform="translate(271 244) scale(0.836)"/><use href="#tree" transform="translate(286 234) scale(0.940)"/><use href="#tree" transform="translate(301 237) scale(0.472)"/><use href="#tree" transform="translate(316 240) scale(0.576)"/><use href="#tree" transform="translate(331 243) scale(0.680)"/><use href="#tree" transform="translate(346 233) scale(0.784)"/><use href="#tree" transform="translate(361 236) scale(0.888)"/><use href="#tree" transform="translate(376 239) scale(0.420)"/><use href="#tree" transform="translate(391 242) scale(0.524)"/><use href="#tree" transform="translate(406 232) scale(0.628)"/><use href="#tree" transform="translate(421 235) scale(0.732)"/><use href="#tree" transform="translate(436 238) scale(0.836)"/><use href="#tree" transform="translate(451 241) scale(0.940)"/><use href="#tree" transform="translate(466 244) scale(0.472)"/><use href="#tree" transform="translate(481 234) scale(0.576)"/><use href="#tree" transform="translate(496 237) scale(0.680)"/>
</g>
<path d="M202 244q48 3 77-7t81 3 91-1 63-1m-310-22q41-10 74-6m65 10q40 5 80-3m31 6 27-6" stroke="#caddb5" opacity=".36" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<g fill="#17372e">
<use href="#longtree" transform="translate(208 267) scale(0.520)"/><use href="#longtree" transform="translate(232 274) scale(0.610)"/><use href="#longtree" transform="translate(256 273) scale(0.700)"/><use href="#longtree" transform="translate(280 272) scale(0.790)"/><use href="#longtree" transform="translate(304 271) scale(0.880)"/><use href="#longtree" transform="translate(328 270) scale(0.970)"/><use href="#longtree" transform="translate(352 269) scale(1.060)"/><use href="#longtree" transform="translate(376 268) scale(0.565)"/><use href="#longtree" transform="translate(400 267) scale(0.655)"/><use href="#longtree" transform="translate(424 274) scale(0.745)"/><use href="#longtree" transform="translate(448 273) scale(0.835)"/><use href="#longtree" transform="translate(472 272) scale(0.925)"/><use href="#longtree" transform="translate(496 271) scale(1.015)"/>
</g>
<g class="burst"><ellipse cx="395" cy="108" rx="132" ry="92" fill="url(#glow)"/><path d="M381 93h20l79 93-41-24zM374 93h22l-44 101-7-27zM384 94h30l95 45-35-5z" fill="#fff0ad" opacity=".37"/><path d="M385 100l71 60m-76-62l-23 65m34-64l83 37m-63-16l39 30" fill="none" stroke="#fff4c5" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>
<g class="left"><path d="M198 91h164v177H198z" fill="url(#metal)"/><path d="M207 101h147v153H207z" fill="#2f4b41"/><path d="M204 101h150v153H204z" fill="url(#slats)"/><path d="M355 92v172" stroke="#edbe71" stroke-width="6"/></g><g class="right"><path d="M359 91h164v177H359z" fill="url(#metal)"/><path d="M367 101h147v153H367z" fill="#2f4b41"/><path d="M367 101h147v153H367z" fill="url(#slats)"/><path d="M366 92v172" stroke="#edbe71" stroke-width="6"/></g></g><path d="M195 278h330" stroke="#e3c782" opacity=".85"/><rect x="549" y="101" width="47" height="127" rx="9" fill="#182e29" stroke="#acb991"/><rect x="555" y="113" width="35" height="102" rx="5" fill="#112a26" stroke="#769989"/><path class="charge" d="M558 117h29v95h-29z" fill="url(#amber)"/><text x="549" y="249" class="label">AIR</text><text x="49" y="322" class="label" letter-spacing="2">PRESSURE / 02</text></svg><div class="panel"><h2>Canopy Shutter</h2><p>Hold to build air pressure, then release to open the canopy.</p><fieldset aria-label="Canopy Shutter"><button id="a" type="button" aria-pressed="false">Open shutter</button></fieldset><output aria-hidden="true"></output></div></article>`;
    this.#graphic=this.shadowRoot.querySelector('svg');
    this.#fieldset=this.shadowRoot.querySelector('fieldset');
    this.#fields=[...this.#fieldset.querySelectorAll('input,button,select')];
    this.#output=this.shadowRoot.querySelector('output');
    const [a,b]=this.#fields;
    a.addEventListener('pointerdown',()=>this.#preload());a.addEventListener('keydown',ev=>{if(ev.key===' '||ev.key==='Enter')this.#preload()});
    for(const type of ['pointercancel','blur'])a.addEventListener(type,()=>this.#abort());
    a.addEventListener('pointerleave',()=>{if(Number.isFinite(this.#prime))this.#abort()});
    for(const type of ['pointerup','keyup'])a.addEventListener(type,()=>this.#arm());
    a.addEventListener('click',()=>this.#set(1-this.#value,true));
  }
  connectedCallback(){this.#reduced.addEventListener('change',this.#changed);this.#snap();this.#render()}
  disconnectedCallback(){this.#reduced.removeEventListener('change',this.#changed);this.#stop();this.#snap()}
  attributeChangedCallback(name,_,raw){if(name==='disabled'){if(this.disabled){this.#stop();this.#snap();}this.#render()}else this.value=raw===null?0:raw}
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(v){this.toggleAttribute('disabled',Boolean(v))}
  get value(){return this.#value}
  set value(v){this.#set(v,false)}
  #set(raw,emit){
    const previous=this.#value;
    this.#value=toNum(raw,previous,1);
    this.#render();
    if(previous===this.#value){
      return;
    }
    if(!this.isConnected||this.#reduced.matches){this.#snap();}
    else {if(Number.isFinite(this.#prime)){this.#strength=.46+.54*between(performance.now()-this.#prime,0,520);this.#ready=performance.now();this.#prime=NaN;}
      const effort=performance.now()-this.#ready<=245?this.#strength:.46,start={...this.#model};this.#ready=-Infinity;
      const opening=Boolean(this.#value);
      this.#animate(opening?980:740,ms=>{
        const movement=ease(between(ms,opening?105:0,opening?580:490));
        return {open:blend(start.open??previous,this.#value,movement),charge:blend(start.charge??0,0,between(ms,0,330)),burst:opening?blend(start.burst??0,0,between(ms,0,270))+(effort*.91)*pulse(ms,403,909):blend(start.burst??0,0,between(ms,0,260))};
      },()=>({open:this.#value,charge:0,burst:0}));}
    if(emit)this.#emit();
  }
  #emit(){this.dispatchEvent(new CustomEvent('canopy-value-change',{detail:{value:this.value},bubbles:true,composed:true}))}
  #render(){
    const v=this.#value,out=this.#output,[a,b]=this.#fields;this.#fieldset.disabled=this.disabled;
    a.setAttribute('aria-pressed',String(Boolean(v)));a.textContent=v?'Close shutter':'Open shutter';out.value=v?'SHUTTER OPEN':'SHUTTER CLOSED';
  }
  #draw(model){
    this.#model=model;
    const v=this.#value,visual=this.#valueTime,reduced=this.#reduced.matches;
    const q=n=>this.#graphic.querySelector(n),sty=n=>q(n).style;
    const o=model.open??v;sty('.left').transform='translateX('+(-o*156)+'px)';sty('.right').transform='translateX('+(o*156)+'px)';sty('.charge').transform='scaleY('+(model.charge??0)+')';sty('.burst').opacity=String(model.burst??0);
  }
  #snap(){
    cancelAnimationFrame(this.#motion);this.#motion=0;this.#prime=NaN;this.#draw({});
  }
  #animate(duration,make,final){
    cancelAnimationFrame(this.#motion);
    const at=performance.now();
    const tick=now=>{const time=Math.max(0,now-at);if(time>=duration){this.#motion=0;this.#draw(final());return}
      this.#draw(make(time));this.#motion=requestAnimationFrame(tick);};
    this.#motion=requestAnimationFrame(tick);
  }
  #stop(){cancelAnimationFrame(this.#motion);this.#motion=0;this.#running=false}
  #preload(){
    if(this.disabled||this.#value||this.#reduced.matches||Number.isFinite(this.#prime))return;
    const at=performance.now();this.#prime=at;
    const pulseCharge=now=>{if(this.#prime!==at)return;const charge=between(now-at,0,520);this.#draw({...this.#model,charge});if(charge<1)requestAnimationFrame(pulseCharge)};
    requestAnimationFrame(pulseCharge);
  }
  #arm(){if(!Number.isFinite(this.#prime))return;const start=this.#prime;this.#strength=.46+.54*between(performance.now()-start,0,520);this.#ready=performance.now();this.#prime=NaN;const ready=this.#ready;setTimeout(()=>{if(this.#ready===ready&&!this.#value){this.#ready=-Infinity;this.#draw({...this.#model,charge:0})}},255);}
  #abort(){if(!Number.isFinite(this.#prime))return;const charge=this.#model.charge??0;this.#prime=NaN;this.#ready=-Infinity;if(!this.#motion)this.#animate(205,ms=>({...this.#model,charge:charge*(1-between(ms,0,205))}),()=>({open:this.#value,charge:0,burst:0}));}
}
if(!customElements.get('canopy-shutter'))customElements.define('canopy-shutter',CanopyControl);
export {CanopyControl};
