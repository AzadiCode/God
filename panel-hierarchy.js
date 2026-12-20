// PANEL: HIERARCHY — every object in the scene as a list: tap = select, double-tap = focus camera, eye = hide in editor, lock = cannot be picked in the viewport, search + filters.
// provides: (registers panel 'hier' in EDSH) | state lives in o.comps.name / o.comps.hide / o.comps.lock (saved with the object; hide/lock are editor-only, the game shows everything) | needs: EDSH, objs, sel, select, focus, isUnit, playing
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.hp{display:flex;flex-direction:column;height:100%;margin:-10px -12px -14px}
.hp .hs{display:flex;gap:6px;padding:8px 10px 6px;flex:none}.hp .hs input{flex:1;min-width:0;height:34px;border-radius:10px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 11px;font:550 13px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.hp .hf{display:flex;gap:4px;padding:0 10px 8px;flex:none}.hp .hf button{flex:1;padding:6px 0;border-radius:9px;font-size:11.5px;font-weight:700;color:var(--mut);background:var(--pn2)}.hp .hf button.on{background:var(--ac);color:var(--acf)}
.hp .hl{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 6px 6px}
.hr{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 8px;border-radius:11px;font-size:13px;font-weight:600;cursor:pointer}.hr:active{background:var(--trk)}.hr.on{background:var(--ac);color:var(--acf)}
.hr .hi{width:24px;text-align:center;font-size:16px;flex:none}.hr .hn{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hr .hn small{opacity:.55;font-weight:500;margin-left:6px;font-size:11px}
.hr .bg{display:flex;gap:3px;flex:none}.hr .bg i{width:7px;height:7px;border-radius:50%;display:block}
.hr button{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;flex:none;opacity:.75}.hr button .ic{width:16px;height:16px}.hr button.off{opacity:.35}.hr button.lk{color:#ffb347;opacity:1}
.hr.hid .hn,.hr.hid .hi{opacity:.4}
.hp .hc{flex:none;padding:7px 14px;font-size:11.5px;color:var(--mut);border-top:1px solid var(--ln);display:flex;justify-content:space-between}`);
const ICON={tree:'🌲',rock:'🪨',crate:'📦',fire:'🔥',lamp:'💡',zombie:'🧟',worker:'👷',wall:'🧱',tower:'🗼'},
 EYE='<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',EYEX=EYE+'<path d="M4 4l16 16"/>',
 LOCK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',UNLK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.4-2"/>';
const nameOf=o=>o.comps.name||(o.type.replace('a:','')+' #'+o.id),svg=p=>'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>';
const FIL={all:()=>true,units:o=>isUnit(o),props:o=>!isUnit(o)&&!o.comps.light,lights:o=>!!o.comps.light};
let q='',f='all',sig='',L,C,S1;
const sigOf=()=>f+'|'+q+'|'+(sel?sel.id:0)+'|'+objs.map(o=>o.id+(o.comps.name||'')+(o.comps.hide?'h':'')+(o.comps.lock?'l':'')+(o.comps.tags?o.comps.tags.join():'')+(o.comps.attach?'>'+o.comps.attach.to+(o.comps.attach.socket||''):'')+(o.comps.sockets?'S'+o.comps.sockets.length:'')+(o.comps.mats?'m':'')+(o.comps.light?'L':'')+teamOf(o)).join(',');
const DEP=new Map();
function tree(list){const kids=new Map(),inl=new Set(list);for(const o of list){const p=attachParent(o);if(p&&inl.has(p)){(kids.get(p)||kids.set(p,[]).get(p)).push(o)}}   // children listed under their parent
 DEP.clear();const out=[],walk=(o,d)=>{DEP.set(o,d);out.push(o);for(const c of kids.get(o)||[])if(d<8)walk(c,d+1)};for(const o of list){const p=attachParent(o);if(!(p&&inl.has(p)))walk(o,0)}return out}
function row(o){const t=teamOf(o),dot=t==='enemy'?'#ff5a5a':t==='survivor'?'#5ccf54':null;
 const dp=DEP.get(o)||0;return h('div',{class:'hr'+(o===sel?' on':'')+(o.comps.hide?' hid':''),'data-id':o.id,style:dp?'padding-left:'+(8+dp*16)+'px':null},h('span',{class:'hi'},dp?'↳':(ICON[o.type]||(o.type[0]==='a'?'🧍':'◻️'))),
  h('span',{class:'hn'},nameOf(o),o.comps.name?h('small',{},o.type.replace('a:','')):null),
  h('span',{class:'bg'},o.comps.sockets?h('i',{style:'background:#4fd1c5',title:o.comps.sockets.length+' socket(s)'}):null,dot?h('i',{style:'background:'+dot,title:t}):null,o.comps.light?h('i',{style:'background:#ffd27a',title:'light'}):null,o.comps.mats?h('i',{style:'background:#b58cff',title:'custom material'}):null),
  h('button',{'data-a':'eye',class:o.comps.hide?'off':'',title:'Show / hide',html:svg(o.comps.hide?EYEX:EYE)}),h('button',{'data-a':'lock',class:o.comps.lock?'lk':'off',title:'Lock',html:svg(o.comps.lock?LOCK:UNLK)}))}
function draw(){const s=sigOf();if(s===sig||!L)return;sig=s;const k=q.toLowerCase(),list=objs.filter(o=>FIL[f](o)&&(!k||nameOf(o).toLowerCase().includes(k)||o.type.toLowerCase().includes(k)||[...tagsOf(o)].some(t=>t.includes(k))));
 L.replaceChildren(...tree(list).map(row));if(!list.length)L.append(h('div',{class:'edempty'},objs.length?'No match':'Scene is empty — tap Build to place something'));
 S1.textContent=objs.length+' objects';const on=L.querySelector('.on');if(on&&sel&&sel.id!==draw.last){on.scrollIntoView({block:'nearest'});draw.last=sel.id}}
EDSH.register({id:'hier',title:'Hierarchy',dock:'left',order:10,open:true,icon:'<path d="M4 5h6v4H4zM14 11h6v4h-6zM14 17h6v4h-6z"/><path d="M7 9v10h7M7 13h7"/>',
 build(el){const inp=h('input',{placeholder:'Search name, type or tag…',type:'search',oninput:e=>{q=e.target.value;draw()}});
  L=h('div',{class:'hl',onclick:e=>{const r=e.target.closest('.hr');if(!r)return;const o=objs.find(x=>x.id==r.dataset.id);if(!o)return;const a=e.target.closest('[data-a]');
    if(a){const k=a.dataset.a==='eye'?'hide':'lock';if(o.comps[k])delete o.comps[k];else o.comps[k]=1;if(k==='hide')o.mesh.visible=!o.comps.hide;sig='';draw();return}select(o)},
   ondblclick:e=>{const r=e.target.closest('.hr');if(r&&!e.target.closest('[data-a]')){const o=objs.find(x=>x.id==r.dataset.id);if(o){select(o);focus()}}}});
  S1=h('span',{});C=h('div',{class:'hf'},...['all','units','props','lights'].map(k=>h('button',{class:k===f?'on':'','data-f':k,onclick:()=>{f=k;[...C.children].forEach(b=>b.classList.toggle('on',b.dataset.f===k));sig='';draw()}},k[0].toUpperCase()+k.slice(1))));
  el.append(h('div',{class:'hp'},h('div',{class:'hs'},inp),C,L,h('div',{class:'hc'},S1,h('span',{},'tap select · double-tap focus'))))},
 show(){sig='';draw()},select(){draw()},tick(){draw()}});
// hide flag is editor-only: enforce it while editing, show everything while playing (works even with the panel closed)
let wp=false;setInterval(()=>{if(playing){if(!wp){wp=true;objs.forEach(o=>{if(!o.dead)o.mesh.visible=true})}return}wp=false;for(const o of objs){const v=!o.comps.hide;if(o.mesh.visible!==v)o.mesh.visible=v}},200);
})();
