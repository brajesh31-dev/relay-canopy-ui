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
<rect x="44" y="43" width="202" height="25" rx="4" fill="#263d34" stroke="#758e77"/><text x="56" y="60" class="label" letter-spacing="2">RELAY / CANOPY STATION</text>
<path d="M49 290h623m-623 8h623" stroke="#b6d5ae" opacity=".24"/><rect x="232" y="81" width="256" height="191" rx="20" class="rim"/><rect x="244" y="94" width="232" height="164" rx="10" class="face"/><g class="fog"><ellipse cx="360" cy="159" rx="104" ry="56" fill="url(#coolglow)"/><path d="M265 120q63 19 97 62t92-49" stroke="#d3fce3" opacity=".5" fill="none" stroke-width="12"/></g><g fill="url(#water)" stroke="#d3fce3" stroke-width="1.4"><path class="bead bead0" d="M291 107q-20 29 0 31 20-2 0-31z"/><path class="bead bead1" d="M351 100q-24 33 0 36 24-3 0-36z"/><path class="bead bead2" d="M411 117q-19 24 0 27 19-3 0-27z"/></g><path d="M238 238h244v28H238z" fill="#253b34" stroke="url(#metal)" stroke-width="4"/><path class="pool" d="M244 239q53-6 115 0t117 0v19H244z" fill="url(#water)"/><path class="flash" d="M300 237q25-7 60-7t60 7" fill="none" stroke="#defff5" stroke-width="4" stroke-linecap="round"/><text x="49" y="322" class="label" letter-spacing="2">DEW POINT / 03</text></svg><div class="panel"><h2>Dew Cycle</h2><p>Collect morning condensation, pause the cycle, or clear the tray.</p><fieldset aria-label="Dew Cycle"><button id="a" type="button">Start condensation</button><button id="b" type="button">Clear tray</button><progress value="0" max="100" aria-label="Condensation progress"></progress></fieldset><output aria-hidden="true"></output></div></article>`;
    this.#graphic=this.shadowRoot.querySelector('svg');
    this.#fieldset=this.shadowRoot.querySelector('fieldset');
    this.#fields=[...this.#fieldset.querySelectorAll('input,button,select')];
    this.#output=this.shadowRoot.querySelector('output');
    const [a,b]=this.#fields;
    a.addEventListener('click',()=>{if(this.#running)this.#stop();else this.#run();this.#render()});b.addEventListener('click',()=>{this.#stop();this.#set(0,true)});
  }
  connectedCallback(){this.#reduced.addEventListener('change',this.#changed);this.#snap();this.#render()}
  disconnectedCallback(){this.#reduced.removeEventListener('change',this.#changed);this.#stop();this.#snap()}
  attributeChangedCallback(name,_,raw){if(name==='disabled'){if(this.disabled){this.#stop();this.#snap();}this.#render()}else this.value=raw===null?0:raw}
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(v){this.toggleAttribute('disabled',Boolean(v))}
  get value(){return this.#value}
  set value(v){this.#stop();this.#set(v,false)}
  #set(raw,emit){
    const previous=this.#value;
    this.#value=toNum(raw,previous,100);
    this.#valueTime=this.#value;
    this.#render();
    if(previous===this.#value){
      this.#valueTime=this.#value;this.#draw({});return;
    }
    if(!this.isConnected||this.#reduced.matches){this.#snap();}
    else {this.#valueTime=this.#value;this.#draw({});}
    if(emit)this.#emit();
  }
  #emit(){this.dispatchEvent(new CustomEvent('canopy-value-change',{detail:{value:this.value},bubbles:true,composed:true}))}
  #render(){
    const v=this.#value,out=this.#output,[a,b]=this.#fields;this.#fieldset.disabled=this.disabled;
    a.textContent=this.#running?'Pause condensation': v===0?'Start condensation':v===100?'Collect again':'Resume condensation';b.disabled=!this.#running&&!v;this.shadowRoot.querySelector('progress').value=v;out.value=v===100?'COLLECTION COMPLETE':v+'% · '+(this.#running?'COLLECTING':v?'PAUSED':'READY');
  }
  #draw(model){
    this.#model=model;
    const v=this.#value,visual=this.#valueTime,reduced=this.#reduced.matches;
    const q=n=>this.#graphic.querySelector(n),sty=n=>q(n).style;
    const t=visual;const wet=between(t,0,48);sty('.fog').opacity=String(wet*(1-between(t,63,95)));for(let i=0;i<3;i++){const n=between(t,14+i*8,89+i*3);const b=sty('.bead'+i);b.opacity=String(Math.sin(Math.PI*n)**2);b.transform=reduced?'':('translateY('+(n*n*(112-i*12))+'px)');}sty('.pool').opacity=String(between(t,44,100));sty('.flash').opacity=String(reduced?0:pulse(t,60,83));
  }
  #snap(){
    this.#draw({});
  }
  #animate(duration,make,final){
    cancelAnimationFrame(this.#motion);
    const at=performance.now();
    const tick=now=>{const time=Math.max(0,now-at);if(time>=duration){this.#motion=0;this.#draw(final());return}
      this.#draw(make(time));this.#motion=requestAnimationFrame(tick);};
    this.#motion=requestAnimationFrame(tick);
  }
  #stop(){cancelAnimationFrame(this.#motion);this.#motion=0;this.#running=false}
  #run(){
    if(this.#value===100){this.#value=0;this.#valueTime=0;}
    const from=this.#valueTime,at=performance.now();this.#running=true;
    const tick=now=>{
      if(!this.#running)return;
      const n=Math.min(100,from+(now-at)/32),done=n===100;
      this.#valueTime=n;const old=this.#value;this.#value=Math.floor(n);
      if(done)this.#stop();
      this.#draw({});
      if(this.#value!==old)this.#render();
      if(done)this.#emit();else this.#motion=requestAnimationFrame(tick);
    };
    this.#motion=requestAnimationFrame(tick);
  }
}
if(!customElements.get('canopy-dew'))customElements.define('canopy-dew',CanopyControl);
export {CanopyControl};
