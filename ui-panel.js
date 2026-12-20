// UI layer (R21): dock, sheets, segmented controls, steppers, slider readouts, collapsible inspector, tool hint.
// All markup is STATIC in index.html (Export serialises the DOM, so nothing is generated here). This file only binds + syncs.
// Engine code is untouched: it still reads/writes the same element ids (select/input/checkbox). We wrap select/lightUI/envUI to refresh the UI after they run.
(function(){
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],B=document.body,I=$('insp');
if(PLAY_ONLY)B.classList.add('play-only');

// ---------- sheets (build / menu are ours; env is toggled by engine-light.js) ----------
const SH={build:$('build'),menu:$('menu')},env=$('envp');
const envOpen=()=>env.style.display==='block';
const anyOpen=()=>envOpen()||Object.values(SH).some(s=>s.classList.contains('open'));
function upd(){B.classList.toggle('sheet-open',anyOpen());qa('[data-sh]').forEach(b=>b.classList.toggle('on',SH[b.dataset.sh].classList.contains('open')))}
function closeSheets(keepEnv){for(const k in SH)SH[k].classList.remove('open');if(!keepEnv&&envOpen())$('envb').click();upd()}
qa('[data-sh]').forEach(b=>b.addEventListener('click',()=>{const s=SH[b.dataset.sh],was=s.classList.contains('open');closeSheets();if(!was)s.classList.add('open');upd()}));
$('envb').addEventListener('click',()=>{if(envOpen())for(const k in SH)SH[k].classList.remove('open');upd()});   // engine-light already toggled #envp
$('envx').onclick=()=>{if(envOpen())$('envb').click()};
$('c').addEventListener('pointerdown',()=>closeSheets(true));                       // tap the world closes build/menu (env stays: you tune it while looking)
qa('.tile[data-t],.pill[data-t]').forEach(b=>b.addEventListener('click',e=>{if(e.isTrusted)closeSheets(true)}));   // after picking an object, back to the world
$('asel').addEventListener('change',()=>$('tasset').click());                       // choosing a model arms the Model tool
$('msg').addEventListener('click',()=>$('msg').classList.toggle('open'));

// ---------- segmented controls bound to hidden <select>s ----------
const segs=qa('.seg[data-for]');
function syncSeg(g){const v=$(g.dataset.for).value;g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
segs.forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=$(g.dataset.for);s.value=b.dataset.v;s.dispatchEvent(new Event('change',{bubbles:true}));sync()}));

// ---------- number steppers ----------
qa('[data-st]').forEach(b=>b.addEventListener('click',()=>{const i=$(b.dataset.for),st=+i.step||1,mn=i.min===''?-Infinity:+i.min;i.value=Math.max(mn,+((+i.value||0)+(+b.dataset.st)*st).toFixed(2));i.dispatchEvent(new Event('input',{bubbles:true}))}));

// ---------- slider fill + value readouts ----------
const FMT={irot:v=>Math.round(v)+'°',isc:v=>'×'+(+v).toFixed(2),lint:v=>(+v).toFixed(2),lrng:v=>(+v).toFixed(1)+' m',lfl:v=>Math.round(v*100)+'%',eexp:v=>(+v).toFixed(2)};
const ranges=qa('input[type=range]');
function fill(r){const mn=+r.min,mx=+r.max;r.style.setProperty('--p',((+r.value-mn)/(mx-mn)*100)+'%');const o=q('[data-v="'+r.id+'"]');if(o&&FMT[r.id])o.textContent=FMT[r.id](r.value)}
ranges.forEach(r=>r.addEventListener('input',()=>fill(r)));

function sync(){segs.forEach(syncSeg);ranges.forEach(fill);$('bx').style.display=$('brole').value==='none'?'none':'block'}

// ---------- wrap engine functions so the UI refreshes after programmatic changes ----------
let userMin=false;
const _sel=window.select,_lu=window.lightUI,_eu=window.envUI;
window.select=function(o){const r=_sel.apply(this,arguments);if(o)I.classList.toggle('min',userMin||(tool!=='select'));sync();return r};   // while placing, inspector starts collapsed so the world stays visible
window.lightUI=function(){const r=_lu.apply(this,arguments);sync();return r};
window.envUI=function(){const r=_eu.apply(this,arguments);sync();return r};

// ---------- inspector header: tap/swipe to collapse, quick actions ----------
(function(){const h=$('ih');let y0=null,moved=0;
 h.addEventListener('pointerdown',e=>{if(e.target.closest('.ib'))return;y0=e.clientY;moved=0;h.setPointerCapture(e.pointerId)});
 h.addEventListener('pointermove',e=>{if(y0!==null)moved=e.clientY-y0});
 const end=()=>{if(y0===null)return;const d=moved;y0=null;if(Math.abs(d)<8)userMin=!I.classList.contains('min');else userMin=d>0;I.classList.toggle('min',userMin)};
 h.addEventListener('pointerup',end);h.addEventListener('pointercancel',()=>{y0=null})})();
$('ix').onclick=()=>select(null);
$('idel').onclick=()=>{if(sel&&!playing)remove(sel)};
$('hx').onclick=()=>q('.dk[data-t=select]').click();

// ---------- tool hint + state classes (cheap poll: tool/playing are changed from several files) ----------
const NAMES={tree:'🌲 Tree',rock:'🪨 Rock',crate:'📦 Crate',fire:'🔥 Fire',lamp:'💡 Lamp',zombie:'🧟 Zombie',worker:'👷 Worker',wall_stone:'🧱 Stone wall — drag to draw',wall_wood:'🪵 Wood palisade — drag to draw',wall_metal:'🔩 Metal barrier — drag to draw',tower_stone:'🏰 Stone tower',tower_wood:'🗼 Wood tower'};
let lastTool=null,lastPlay=null;
function hintText(){if(playing||tool==='select'||tool==='cam')return '';if(tool==='del')return '🗑 Delete — tap an object';if(tool==='asset'){const o=$('asel').selectedOptions[0];return '🧍 '+(o?o.text.replace(/ \(\d+ clips\)/,''):'Model')}if(tool==='prefab')return '⭐ '+($('psel').value||'Prefab');return NAMES[tool]||tool}
function tick(){
 if(playing!==lastPlay){lastPlay=playing;B.classList.toggle('playing',playing);if(playing)closeSheets()}
 if(tool!==lastTool||tool==='asset'||tool==='prefab'){lastTool=tool;const t=hintText(),h=$('hint');$('ht').textContent=t;h.classList.toggle('show',!!t);
  $('bbtn').classList.toggle('on',!!t&&tool!=='del'||SH.build.classList.contains('open'));
  qa('.dk[data-t],.tile[data-t],.pill[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tool))}   // keep every tool button in step even when tool is set from code (GLB import)
}
setInterval(tick,150);tick();sync();
})();
