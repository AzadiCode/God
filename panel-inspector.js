// PANEL: INSPECTOR (R31 context-aware: kind chip + sections ordered/opened by what the object is) — header (rename, visible, lock, duplicate/focus/prefab/delete) + materials summary + the existing details (Transform/Physics/Brain/Light) docked as one tab.
// The old `#drawer` markup from index.html is MOVED here (EDSH.adopt) so every element id the engine binds to stays valid. | needs: EDSH, sel, select, $
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`#edsh #drawer{display:block;position:static;width:auto;animation:none;border:0;box-shadow:none;background:none;border-radius:0;-webkit-backdrop-filter:none;backdrop-filter:none;overflow:visible}
#edsh #drawer #ih{display:none}#edsh #drawer .sh-b{max-height:none;overflow:visible;padding:0;display:flex;flex-direction:column}
#edsh #drawer .xr input{height:32px;font-size:13px}#edsh #drawer .xr>button{height:32px}#edsh #drawer .acc>summary{font-size:11px;padding:12px 1px}
#edsh #drawer .f{margin:0 0 12px}#edsh #drawer .l{font-size:12px}#edsh #drawer .seg button{padding:8px 2px;font-size:12px}#edsh #drawer select{font-size:13px}
.ip{margin:-2px 0 10px}.ip .nm{width:100%;height:38px;border-radius:12px;border:1px solid var(--ln);background:var(--pn2);color:var(--fg);padding:0 12px;font:700 15px system-ui;outline:0;-webkit-user-select:text;user-select:text}
.ip .nm:focus{border-color:var(--ac)}.ip .mt{display:flex;align-items:center;gap:6px;margin:8px 0;font-size:11.5px;color:var(--mut);font-weight:600}.ip .mt span{padding:3px 9px;border-radius:8px;background:var(--pn2)}
.ip .ac{display:flex;gap:4px;margin-top:6px}.ip .ac button{flex:1;height:36px;border-radius:11px;background:var(--pn2);display:grid;place-items:center;color:var(--fg)}.ip .ac button .ic{width:17px;height:17px}.ip .ac button:active{transform:scale(.93)}
.ip .ac button.on{background:var(--ac);color:var(--acf)}.ip .ac button.dng{color:var(--dng)}
.ip .mm{display:flex;align-items:center;gap:6px;padding:10px 0 4px;border-top:1px solid var(--ln);margin-top:10px}.ip .mm b{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);flex:1}
.ip .sw2{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 4px}.ip .sw2 button{width:30px;height:30px;border-radius:50%;border:2px solid var(--ln);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25)}
.ip .mt span.kd{background:var(--ac);color:var(--acf);font-weight:800}.edempty small{display:block;margin:6px 0;color:var(--ac);font-weight:700}
.ip .mm .go{padding:6px 12px;border-radius:10px;background:var(--pn2);font-size:12px;font-weight:700}.ip .mm .go:active{background:var(--trk)}`);
const svg=p=>'<svg class="ic" viewBox="0 0 24 24">'+p+'</svg>',EYE='<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',LOCK='<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>';
let nm,mt,ev,lk,sw,empty,ec,wrap,msig='',lastKey='';
// context: what the object IS decides which section is first and open (all sections stay available)
const KIND=o=>isUnit(o)?'unit':o.comps.light?'light':(o.comps.connect||o.comps.struct)?'structure':'prop',KLBL={unit:'Unit',light:'Light source',structure:'Structure',prop:'Prop'},
 ORD={unit:['Brain','Transform','Physics','Light'],light:['Light','Transform','Physics','Brain'],structure:['Transform','Physics','Light','Brain'],prop:['Transform','Physics','Light','Brain']};
function ctx(o){const d=$('drawer');if(!d)return;const k=KIND(o),ord=ORD[k],key=o.id+':'+k,ac=[...d.querySelectorAll('details.acc')];
 for(const a of ac){const n=a.querySelector('summary').textContent.trim(),i=ord.indexOf(n);a.style.order=i<0?9:i;if(key!==lastKey)a.open=(n==='Transform'||n===ord[0])}
 lastKey=key}
const click=id=>()=>{const b=$(id);if(b)b.click()};
function fill(o){wrap.style.display=o?'block':'none';empty.style.display=o?'none':'grid';if(!o){lastKey='';ec.textContent=objs.length+' objects in the scene';return}
 if(document.activeElement!==nm)nm.value=o.comps.name||'';nm.placeholder=o.type.replace('a:','')+' #'+o.id;mt.replaceChildren(h('span',{class:'kd'},KLBL[KIND(o)]),h('span',{},o.type.replace('a:','')),h('span',{},'id '+o.id),teamOf(o)!=='none'?h('span',{},teamOf(o)):null);
 ev.classList.toggle('on',!o.comps.hide);lk.classList.toggle('on',!!o.comps.lock);mats(o,true);ctx(o)}
function mats(o,force){if(!o)return;const ss=typeof matSlots==='function'?matSlots(o):[];const s=ss.map((x,i)=>i+x.name+matGet(o,i).c).join('|')+(o.comps.mats?JSON.stringify(Object.keys(o.comps.mats)):'');if(!force&&s===msig)return;msig=s;
 sw.replaceChildren(...ss.slice(0,12).map((x,i)=>h('button',{title:x.name,style:'background:'+matGet(o,i).c,onclick:()=>{EDSH.open('material');if(window.matPanelSlot)matPanelSlot(i)}})));if(!ss.length)sw.append(h('small',{style:'color:var(--mut)'},'No editable material'))}
EDSH.register({id:'inspector',title:'Inspector',dock:'right',order:10,open:true,icon:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 build(el){const dr=EDSH.adopt('#drawer');
  nm=h('input',{class:'nm',placeholder:'Name',oninput:e=>{if(!sel)return;const v=e.target.value.trim();if(v)sel.comps.name=v;else delete sel.comps.name;const t=$('iname');if(t)t.textContent=v||sel.type.replace('a:','')+' #'+sel.id}});
  mt=h('div',{class:'mt'});
  ev=h('button',{title:'Visible',html:svg(EYE),onclick:()=>{if(!sel)return;if(sel.comps.hide)delete sel.comps.hide;else sel.comps.hide=1;sel.mesh.visible=!sel.comps.hide;fill(sel)}});
  lk=h('button',{title:'Locked (cannot be picked in the viewport)',html:svg(LOCK),onclick:()=>{if(!sel)return;if(sel.comps.lock)delete sel.comps.lock;else sel.comps.lock=1;fill(sel)}});
  sw=h('div',{class:'sw2'});
  const act=(t,p,id,c)=>h('button',{title:t,class:c||'',html:svg(p),onclick:click(id)});
  wrap=h('div',{class:'ip'},nm,mt,h('div',{class:'ac'},ev,lk,act('Duplicate','<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0014 4.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>','idup'),act('Focus','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>','ifoc'),act('Save as prefab','<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>','ipf'),act('Delete','<path d="M4 7h16M9.5 11v6M14.5 11v6M6 7l.8 12.2a1 1 0 001 .8h8.4a1 1 0 001-.8L18 7M9 7V4.5h6V7"/>','idel','dng')),
   h('div',{class:'mm'},h('b',{},'Materials'),h('button',{class:'go',onclick:()=>EDSH.open('material')},'Edit')),sw);
  ec=h('small',{});empty=h('div',{class:'edempty'},h('div',{},'Nothing selected.',ec,'Tap an object in the world or in Hierarchy.'));
  el.append(empty,wrap);if(dr){dr.style.display='';el.append(dr)}fill(sel)},
 select(o){if(!wrap)return;fill(o);const d=$('drawer');if(d)d.style.display=o?'block':'none'},
 show(){if(wrap)fill(sel)},tick(o){if(o)mats(o)}});
})();
