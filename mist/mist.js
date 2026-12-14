const cap=(v,a,b)=>Math.min(b,Math.max(a,v));
const between=(t,a,b)=>cap((t-a)/(b-a),0,1);
const ease=t=>1-(1-t)**3;
const pulse=(t,a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*between(t,a,b))**2;
const blend=(a,b,t)=>a+(b-a)*t;
const shortArc=(a,b)=>((b-a+540)%360+360)%360-180;
const toNum=(v,last,max)=>typeof v==='number'||(typeof v==='string'&&v.trim()!=='')?Number.isFinite(Number(v))?cap(Math.round(Number(v)),0,max):last:last;
class CanopyControl extends HTMLElement{
  static observedAttributes=['value','disabled'];
  #value=[25,68];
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
<path d="M49 290h623m-623 8h623" stroke="#b6d5ae" opacity=".24"/><rect x="180" y="92" width="360" height="170" rx="15" class="rim"/><rect x="188" y="101" width="344" height="152" rx="8" fill="url(#glass)"/><path d="M189 242l71-100 40 42 55-62 66 66 51-50 60 102H188z" fill="#4e6b5d"/><path d="M190 251l52-68 33 32 67-45 59 36 42-27 88 70z" fill="#223f35"/><rect class="band" x="189" y="139" width="342" height="60" fill="url(#water)" opacity=".55"/><path class="lo" d="M188 240h344" stroke="#defff4" stroke-width="2" stroke-dasharray="5 6"/><path class="hi" d="M188 240h344" stroke="#f8daa2" stroke-width="2" stroke-dasharray="5 6"/><path d="M200 109h18m-18 21h11m-11 21h18m-18 21h11m-11 21h18m-18 21h11m-11 21h18" stroke="#e2ebca" opacity=".68"/><text x="49" y="322" class="label" letter-spacing="2">ALTITUDE / 05</text></svg><div class="panel"><h2>Mist Limits</h2><p>Bound the mist layer between two non-crossing altitude sliders.</p><fieldset aria-label="Mist Limits"><label>Lower <input id="a" type="range" min="0" max="100" value="25"></label><label>Upper <input id="b" type="range" min="0" max="100" value="68"></label></fieldset><output aria-hidden="true"></output></div></article>`;
    this.#graphic=this.shadowRoot.querySelector('svg');
    this.#fieldset=this.shadowRoot.querySelector('fieldset');
    this.#fields=[...this.#fieldset.querySelectorAll('input,button,select')];
    this.#output=this.shadowRoot.querySelector('output');
    const [a,b]=this.#fields;
    a.addEventListener('input',()=>this.#set([+a.value,this.#value[1]],true));b.addEventListener('input',()=>this.#set([this.#value[0],+b.value],true));
  }
  connectedCallback(){this.#reduced.addEventListener('change',this.#changed);this.#snap();this.#render()}
  disconnectedCallback(){this.#reduced.removeEventListener('change',this.#changed);this.#stop();this.#snap()}
  attributeChangedCallback(name,_,raw){if(name==='disabled'){if(this.disabled){this.#stop();this.#snap();}this.#render()}else this.value=raw===null?[25,68]:raw.split(',')}
  get disabled(){return this.hasAttribute('disabled')}
  set disabled(v){this.toggleAttribute('disabled',Boolean(v))}
  get value(){return [...this.#value]}
  set value(v){this.#set(v,false)}
  #set(raw,emit){
    const previous=this.#value;
    if(!Array.isArray(raw)||raw.length!==2)return;const [a,b]=raw.map((n,i)=>toNum(n,previous[i],100));this.#value=[Math.min(a,b),Math.max(a,b)];
    this.#render();
    if(previous.every((n,i)=>n===this.#value[i])){
      return;
    }
    if(!this.isConnected||this.#reduced.matches){this.#snap();}
    else {this.#draw({});}
    if(emit)this.#emit();
  }
  #emit(){this.dispatchEvent(new CustomEvent('canopy-value-change',{detail:{value:this.value},bubbles:true,composed:true}))}
  #render(){
    const v=this.#value,out=this.#output,[a,b]=this.#fields;this.#fieldset.disabled=this.disabled;
    a.max=v[1];b.min=v[0];a.value=v[0];b.value=v[1];out.value=v[0]+'% – '+v[1]+'%';
  }
  #draw(model){
    this.#model=model;
    const v=this.#value,visual=this.#valueTime,reduced=this.#reduced.matches;
    const q=n=>this.#graphic.querySelector(n),sty=n=>q(n).style;
    const [lo,hi]=v;const bar=q('.band');bar.setAttribute('y',String(240-hi*1.35));bar.setAttribute('height',String((hi-lo)*1.35));sty('.lo').transform='translateY('+(-lo*1.35)+'px)';sty('.hi').transform='translateY('+(-hi*1.35)+'px)';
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
  
}
if(!customElements.get('canopy-mist'))customElements.define('canopy-mist',CanopyControl);
export {CanopyControl};
