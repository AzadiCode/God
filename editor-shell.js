// EDITOR SHELL (R25, R31 studio look): dockable panel system + workspace nav (activity bar) + graphite theme (editor only). Every editor panel is ONE file that calls EDSH.register({...}) — the shell owns docks, tabs, sizes, the Panels menu and the mobile sheet.
// provides: EDSH.register/open/close/toggle/isOpen/workspace/css/h/adopt/cleanHTML | needs: $, sel, playing, PLAY_ONLY, select (wrapped here to notify panels)
// Panel descriptor: {id,title,icon(svg inner paths, 24x24 stroke),dock:'left'|'right'|'bottom',order,open:true(default-open on desktop),build(el),show(),hide(),select(o),tick(o)}   — all hooks optional; build runs once, tick ≈6 Hz while visible.
// Desktop (>=820px): left / right / bottom docks (floating glass, resizable edge). Mobile: ONE bottom sheet that tabs through every open panel (tap the active tab to collapse).
// DOM rule: panels generate DOM only inside #edsh (emptied by cleanHTML() on Export; the game never needs it). Existing static markup a panel wants to reuse is moved with EDSH.adopt() and put back on export.
(function(){
if(PLAY_ONLY){window.EDSH={register(){},open(){},close(){},toggle(){},isOpen(){return false},workspace(){},css(){},h(){},adopt(){},cleanHTML(){return'<!doctype html>\n'+document.documentElement.outerHTML}};return}
const root=$('edsh'),B=document.body,mq=matchMedia('(min-width:820px)'),LS='edsh.v1',P=[],open=new Set(),adopted=[];
let st={saved:false,act:{},w:{left:250,right:320,bottom:230,sheet:0},min:false};
try{const j=JSON.parse(localStorage.getItem(LS)||'null');if(j){st.saved=true;st.act=j.act||{};st.w=Object.assign(st.w,j.w);(j.open||[]).forEach(x=>open.add(x))}}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify({open:[...open],act:st.act,w:st.w}))}catch(e){}};
const h=(t,a,...k)=>{const e=document.createElement(t);for(const n in a||{}){const v=a[n];if(n==='class')e.className=v;else if(n==='html')e.innerHTML=v;else if(n.slice(0,2)==='on')e[n]=v;else if(v!==false&&v!=null)e.setAttribute(n,v===true?'':v)}k.flat(9).forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e};
const ico=p=>h('span',{class:'ei',html:'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>'});
const css=t=>document.head.appendChild(h('style',{'data-edsh':1,html:t}));
css(`#edsh{position:fixed;inset:0;z-index:16;pointer-events:none}#edsh *{pointer-events:auto}
#edsh .park{display:none}#edsh .dock{position:fixed;display:none;flex-direction:column;border-radius:18px;overflow:hidden;animation:rise .18s ease-out;min-width:0}
#edsh .dock.on{display:flex}
#edsh .dock-l{left:calc(10px + var(--nav,0px));top:calc(var(--sat) + 66px);bottom:calc(var(--sab) + 86px + var(--bh,0px));width:var(--wl,270px)}
#edsh .dock-r{right:54px;top:calc(var(--sat) + 66px);bottom:calc(var(--sab) + 86px + var(--bh,0px));width:var(--wr,340px)}
#edsh .dock-b{left:calc(10px + var(--nav,0px));right:54px;bottom:calc(var(--sab) + 86px);height:var(--hb,250px)}
#edsh .dock-s{left:8px;right:8px;bottom:calc(var(--sab) + 86px);height:var(--hs,46vh);max-height:calc(100vh - var(--sat) - var(--sab) - 150px)}
#edsh .dock-s.min{height:auto}#edsh .dock-s.min .bd{display:none}
@media (min-width:820px){#edsh .dock-s{display:none!important}}
@media (max-width:819px){#edsh .dock-l,#edsh .dock-r,#edsh .dock-b{display:none!important}body.sheet-open #edsh .dock-s{display:none!important}}
body.playing #edsh,body.play-only #edsh{display:none}
#edsh .tabs{display:flex;align-items:center;gap:2px;padding:6px 6px 0;flex:none;overflow-x:auto;scrollbar-width:none}#edsh .tabs::-webkit-scrollbar{display:none}
#edsh .tb{display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:12px 12px 0 0;font-size:12.5px;font-weight:700;color:var(--mut);white-space:nowrap;flex:none}
#edsh .tb .ic{width:16px;height:16px}#edsh .tb.on{color:var(--fg);background:var(--pn2);box-shadow:inset 0 -2px 0 var(--ac)}
#edsh .tabs .sp{flex:1}#edsh .tx{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;color:var(--mut);flex:none}#edsh .tx .ic{width:15px;height:15px}#edsh .tx:active{background:var(--trk)}
#edsh .bd{flex:1;min-height:0;position:relative;border-top:1px solid var(--ln)}
#edsh .pbody{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:10px 12px 14px}#edsh .pbody[hidden]{display:none}
#edsh .rz{position:absolute;z-index:3;touch-action:none}
#edsh .dock-l .rz{right:0;top:0;bottom:0;width:8px;cursor:ew-resize}#edsh .dock-r .rz{left:0;top:0;bottom:0;width:8px;cursor:ew-resize}
#edsh .dock-b .rz{left:0;right:0;top:0;height:8px;cursor:ns-resize}
#edsh .dock-s .rz{left:0;right:0;top:0;height:22px}#edsh .dock-s .rz::after{content:"";position:absolute;left:50%;top:6px;width:38px;height:4px;margin-left:-19px;border-radius:2px;background:var(--trk)}
#edsh .dock-s .tabs{padding-top:16px}
#edmenu{position:fixed;z-index:30;display:none;min-width:200px;padding:6px;border-radius:16px}#edmenu.on{display:block;animation:rise .15s ease-out}
#edmenu button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border-radius:11px;font-size:13.5px;font-weight:650;text-align:left}#edmenu button:active{background:var(--trk)}
#edmenu button .ic{width:18px;height:18px}#edmenu button b{margin-left:auto;color:var(--ac)}#edmenu hr{border:0;border-top:1px solid var(--ln);margin:5px 4px}
/* R31 studio look: graphite theme, controlled accent (editor only; stripped on Export) */
body.studio:not(.playing){--bg:#15171a;--pn:rgba(27,30,35,.96);--pn2:rgba(255,255,255,.05);--ln:rgba(255,255,255,.085);--trk:rgba(255,255,255,.14);--ac:#7ccf6a;--acf:#0c1808;--sh:0 8px 28px rgba(0,0,0,.5)}
@media (prefers-color-scheme:light){body.studio:not(.playing){--bg:#e8ebee;--pn:rgba(248,249,250,.97);--pn2:rgba(0,0,0,.05);--ln:rgba(0,0,0,.1);--trk:rgba(0,0,0,.14);--ac:#3f8f2e;--acf:#fff;--sh:0 8px 28px rgba(0,0,0,.18)}}
body.studio #edsh .dock{border-radius:12px}body.studio #edsh .tb{font-size:12px;letter-spacing:.01em}
body.studio #edsh .pbody{padding:10px 12px 16px}
/* workspace nav (activity bar) - desktop only; on mobile the sheet tabs + Panels menu do this job */
#wsnav{position:fixed;left:10px;top:calc(var(--sat) + 66px);width:46px;display:none;flex-direction:column;gap:2px;padding:5px;border-radius:14px;z-index:17}
#wsnav button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 6px;border-radius:10px;color:var(--mut);font-size:9.5px;font-weight:700;letter-spacing:.02em}
#wsnav button .ic{width:20px;height:20px}#wsnav button:active{background:var(--trk)}
#wsnav button.on{background:var(--pn2);color:var(--ac);box-shadow:inset 2px 0 0 var(--ac)}#wsnav hr{border:0;border-top:1px solid var(--ln);margin:4px 6px}
@media (min-width:820px){#wsnav{display:flex}body.studio{--nav:56px}body.studio #hint{left:66px}body.studio #envp{left:calc(14px + var(--nav,0px))}}
body.ed-l #envp{left:calc(var(--wl,250px) + 24px + var(--nav,0px))}body.ed-l #hint{left:calc(var(--wl,250px) + 24px + var(--nav,0px))}
.edempty{display:grid;place-items:center;text-align:center;min-height:120px;color:var(--mut);font-size:13px;line-height:1.5;padding:20px}`);
const mk=(c)=>{const el=h('div',{class:'dock '+c.cls+' gl'}),tabs=h('div',{class:'tabs'}),bd=h('div',{class:'bd'}),rz=h('div',{class:'rz'});el.append(tabs,bd,rz);root.append(el);return{el,tabs,bd,rz,id:c.id}};
const park=h('div',{class:'park'});root.append(park);B.classList.add('studio');
const nav=h('div',{id:'wsnav',class:'gl'});root.append(nav);const WS=[];
const DK={left:mk({cls:'dock-l',id:'left'}),right:mk({cls:'dock-r',id:'right'}),bottom:mk({cls:'dock-b',id:'bottom'}),sheet:mk({cls:'dock-s',id:'sheet'})};
const vars=()=>{const s=root.style;s.setProperty('--wl',st.w.left+'px');s.setProperty('--wr',st.w.right+'px');s.setProperty('--hb',st.w.bottom+'px');if(st.w.sheet)s.setProperty('--hs',st.w.sheet+'px');
 document.documentElement.style.setProperty('--wl',st.w.left+'px');const bo=DK.bottom.el.classList.contains('on')&&mq.matches;s.setProperty('--bh',bo?(st.w.bottom+8)+'px':'0px');B.classList.toggle('ed-l',DK.left.el.classList.contains('on')&&mq.matches)};
const dockOf=p=>mq.matches?(p.dock||'right'):'sheet',byId=id=>P.find(p=>p.id===id);
function fire(p,on){if(!!p.vis===on)return;p.vis=on;try{if(on){p.show&&p.show();p.select&&p.select(sel)}else p.hide&&p.hide()}catch(e){console.error(p.id,e)}}
let qd=0;const queue=()=>{if(!qd){qd=1;queueMicrotask(()=>{qd=0;render()})}};
function render(){const placed=new Set();
 for(const d in DK){const D=DK[d],ps=P.filter(p=>open.has(p.id)&&dockOf(p)===d).sort((a,b)=>(a.order||50)-(b.order||50));let a=st.act[d];if(!ps.some(p=>p.id===a)){a=ps.length?ps[0].id:null;st.act[d]=a}
  D.el.classList.toggle('on',!!ps.length);D.el.classList.toggle('min',d==='sheet'&&st.min);
  D.tabs.replaceChildren(...ps.map(p=>h('button',{class:'tb'+(p.id===a?' on':''),'data-p':p.id},ico(p.icon),h('span',{},p.title))),h('i',{class:'sp'}),h('button',{class:'tx','data-x':1,title:'Close'},ico('<path d="M6 6l12 12M18 6L6 18"/>')));
  for(const p of ps){if(!p.el){p.el=h('div',{class:'pbody','data-p':p.id});try{p.build&&p.build(p.el)}catch(e){console.error(p.id,e)}}D.bd.append(p.el);p.el.hidden=p.id!==a;placed.add(p.id)}
  for(const p of ps)fire(p,p.id===a&&!(d==='sheet'&&st.min))}
 for(const p of P)if(!placed.has(p.id)){if(p.el)park.append(p.el);fire(p,false)}
vars();syncBtns();navRender()}
function syncBtns(){const on=id=>open.has(id)&&byId(id)&&st.act[dockOf(byId(id))]===id;const a=$('idrw'),b=$('imat');if(a)a.classList.toggle('on',on('inspector'));if(b)b.classList.toggle('on',on('material'))}
// ---------- workspaces (R31): a workspace = a set of open panels + the one in front. Panels in no workspace get their own nav button. ----------
function wsApply(w){open.clear();st.act={};st.min=false;for(const id of w.panels){const p=byId(id);if(!p)continue;open.add(id);const d=dockOf(p);if(!st.act[d])st.act[d]=id}
 const pp=byId(w.primary);if(pp)st.act[dockOf(pp)]=w.primary;render();save()}
function navRender(){const used=new Set();WS.forEach(w=>w.panels.forEach(x=>used.add(x)));
 const btn=(k,title,icon,on,label)=>h('button',{'data-k':k,title,class:on?'on':''},ico(icon),h('span',{},label||title));
 const items=WS.map(w=>{const pp=byId(w.primary);return btn('w:'+w.id,w.title,w.icon||(pp&&pp.icon)||'',!!pp&&api.isOpen(w.primary))});
 const extra=P.filter(p=>!used.has(p.id)).sort((a,b)=>(a.order||50)-(b.order||50)).map(p=>btn('p:'+p.id,p.title,p.icon,api.isOpen(p.id)));
 nav.replaceChildren(...items,h('hr'),btn('env','Environment','<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',false,'Env'),...extra)}
nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
 if(k==='env'){const x=$('envb');if(x)x.click()}else if(k.slice(0,2)==='w:'){const w=WS.find(x=>x.id===k.slice(2));if(w)wsApply(w)}else api.toggle(k.slice(2))});
// ---------- tabs / close / resize ----------
for(const d in DK){const D=DK[d];
 D.tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){const a=st.act[d];if(a)api.close(a);return}const id=b.dataset.p;
  if(d==='sheet'&&st.act[d]===id)st.min=!st.min;else{st.act[d]=id;st.min=false}render();save()});
 let g=null;D.rz.addEventListener('pointerdown',e=>{g={x:e.clientX,y:e.clientY,w:st.w[d]||D.el.getBoundingClientRect().height};D.rz.setPointerCapture(e.pointerId);e.preventDefault()});
 D.rz.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(d==='left')st.w.left=Math.max(200,Math.min(innerWidth*.5,g.w+dx));else if(d==='right')st.w.right=Math.max(240,Math.min(innerWidth*.6,g.w-dx));else if(d==='bottom')st.w.bottom=Math.max(120,Math.min(innerHeight*.6,g.w-dy));else{st.w.sheet=Math.max(150,Math.min(innerHeight*.85,g.w-dy));st.min=false;D.el.classList.remove('min')}vars()});
 const end=()=>{if(g){g=null;save()}};D.rz.addEventListener('pointerup',end);D.rz.addEventListener('pointercancel',end)}
mq.addEventListener?mq.addEventListener('change',render):mq.addListener(render);
// ---------- Panels menu (launcher button #edbtn) ----------
const menu=h('div',{id:'edmenu',class:'gl'});root.append(menu);
function openMenu(){menu.replaceChildren(...P.slice().sort((a,b)=>(a.order||50)-(b.order||50)).map(p=>h('button',{'data-p':p.id},ico(p.icon),p.title,open.has(p.id)?h('b',{},'✓'):null)),h('hr'),h('button',{'data-reset':1},ico('<path d="M20 12a8 8 0 11-2.6-5.9M20 4v4.5h-4.5"/>'),'Reset layout'));
 const r=$('edbtn').getBoundingClientRect();menu.style.top=(r.bottom+8)+'px';menu.style.left=Math.max(8,Math.min(innerWidth-216,r.left))+'px';menu.classList.add('on')}
$('edbtn').addEventListener('click',e=>{e.stopPropagation();menu.classList.contains('on')?menu.classList.remove('on'):openMenu()});
menu.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.reset){open.clear();st.act={};st.min=false;P.forEach(p=>{if(p.open&&mq.matches)open.add(p.id)});render();save()}else api.toggle(b.dataset.p);menu.classList.remove('on')});
addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target!==$('edbtn')&&!$('edbtn').contains(e.target))menu.classList.remove('on')},true);
// ---------- public API ----------
const api=window.EDSH={h,css,adopt(s){const n=document.querySelector(s);if(!n)return null;n.parentNode.insertBefore(document.createComment('adopt:'+n.id),n);adopted.push(n.id);return n},
 register(p){const i=P.findIndex(x=>x.id===p.id);if(i>=0)P.splice(i,1);P.push(p);if(!st.saved&&p.open&&mq.matches)open.add(p.id);queue();return p},
 open(id){const p=byId(id);if(!p)return;open.add(id);st.act[dockOf(p)]=id;st.min=false;render();save()},
 close(id){const p=byId(id);open.delete(id);if(p&&st.act[dockOf(p)]===id)st.act[dockOf(p)]=null;render();save()},
 toggle(id){const p=byId(id);if(p&&open.has(id)&&st.act[dockOf(p)]===id&&!(dockOf(p)==='sheet'&&st.min))api.close(id);else api.open(id)},
 isOpen(id){const p=byId(id);return!!p&&open.has(id)&&st.act[dockOf(p)]===id&&!(dockOf(p)==='sheet'&&st.min)},
 // Export: the live DOM minus everything the shell generated; adopted static nodes go back to their original place
 cleanHTML(){const c=document.documentElement.cloneNode(true),ed=c.querySelector('#edsh');
  for(const id of adopted){const n=ed.querySelector('#'+id),w=document.createTreeWalker(c,NodeFilter.SHOW_COMMENT);let k;while((k=w.nextNode())){if(k.data==='adopt:'+id){if(n)k.replaceWith(n);break}}}
  ed.replaceChildren();c.querySelectorAll('style[data-edsh]').forEach(s=>s.remove());c.querySelector('body').classList.remove('ed-l','studio');return'<!doctype html>\n'+c.outerHTML}};
api.workspace=function(w){const i=WS.findIndex(x=>x.id===w.id);if(i>=0)WS.splice(i,1);WS.push(w);queue();return w};
api.workspace({id:'scene',title:'Scene',icon:'<path d="M4 5h6v4H4zM14 11h6v4h-6zM14 17h6v4h-6z"/><path d="M7 9v10h7M7 13h7"/>',panels:['hier','inspector'],primary:'inspector'});
api.workspace({id:'materials',title:'Material',panels:['hier','material','inspector'],primary:'material'});
api.workspace({id:'traits',title:'Traits',panels:['hier','traits','inspector'],primary:'traits'});
api.workspace({id:'compose',title:'Compose',panels:['hier','compose','inspector'],primary:'compose'});
// ---------- selection → panels ----------
const _sel=window.select;window.select=function(o){const r=_sel.apply(this,arguments);for(const p of P)if(p.vis&&p.select){try{p.select(sel)}catch(e){console.error(p.id,e)}}return r};
$('idrw').addEventListener('click',()=>{api.toggle('inspector')});
const mb=$('imat');if(mb)mb.addEventListener('click',()=>api.toggle('material'));
let lp=false;setInterval(()=>{if(playing){lp=true;return}if(lp){lp=false;render()}for(const p of P)if(p.vis&&p.tick){try{p.tick(sel)}catch(e){console.error(p.id,e)}}},160);
})();
