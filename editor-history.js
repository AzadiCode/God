// EDITOR HISTORY (undo/redo) | provides: histUndo(), histRedo(), histCommit() | needs: objs, make, remove, select, sel, playing, connRebuildAll, autoOn (save-export.js), EDSH
// Snapshot history of the object list (type,x,z,rot,s,comps). Changes are detected by a cheap signature poll (250 ms) and committed once the scene is stable
// and no pointer is down -> a whole drag / slider sweep = ONE undo step. Env/camera are not part of history. Editor only (stub in the exported game).
(function(){if(PLAY_ONLY)return;
const LIM=60,U=[],R=[];let base=null,baseSig='',last='',stable=0,down=0,wasP=false;
const rep=(k,v)=>typeof v==='string'&&v.length>256?v.length+v.slice(0,32)+v.slice(-32):v;   // long strings (texture dataURLs) are shortened in the signature only
const sigNow=()=>JSON.stringify(objs.map(o=>[o.type,o.x,o.z,o.rot,o.s,o.comps]),rep);
const snap=()=>JSON.stringify({o:objs.map(o=>({type:o.type,x:o.x,z:o.z,rot:o.rot,s:o.s,comps:o.comps})),i:objs.indexOf(sel)});
function restore(str){const d=JSON.parse(str);[...objs].forEach(remove);d.o.forEach(a=>make(a.type,a.x,a.z,a.rot,a.s,a.comps));connRebuildAll();attachRebuildAll();select(d.i>=0?objs[d.i]||null:null)}
function rebase(){base=snap();baseSig=sigNow();last=baseSig;stable=0}
window.histCommit=function(){if(base===null||playing)return;const s=sigNow();if(s===baseSig)return;U.push(base);if(U.length>LIM)U.shift();R.length=0;base=snap();baseSig=s;last=s;stable=0;ui()};
window.histUndo=function(){if(playing)return;histCommit();if(!U.length)return msg('Nothing to undo');R.push(base);const p=U.pop();restore(p);rebase();base=p;ui();msg('Undo')};
window.histRedo=function(){if(playing)return;histCommit();if(!R.length)return msg('Nothing to redo');U.push(base);const n=R.pop();restore(n);rebase();base=n;ui();msg('Redo')};
setInterval(()=>{if(playing){wasP=true;return}if(down||typeof autoOn==='undefined'||!autoOn)return;
 if(base===null||wasP){wasP=false;rebase();return}
 const s=sigNow();if(s===baseSig){stable=0;return}
 if(s===last){if(++stable>=1)histCommit()}else{last=s;stable=0}},250);
addEventListener('pointerdown',()=>{down++},true);
const up=()=>{down=Math.max(0,down-1)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
addEventListener('keydown',e=>{if(playing||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
 if(k==='z'){e.preventDefault();e.shiftKey?histRedo():histUndo()}else if(k==='y'){e.preventDefault();histRedo()}});
// ---- two small buttons (top centre, under the status pill); generated inside #edsh so Export strips them ----
EDSH.css(`.hh{position:fixed;top:calc(env(safe-area-inset-top,0px) + 58px);left:50%;transform:translateX(-50%);display:flex;gap:4px;z-index:30;padding:3px;border-radius:12px;background:var(--pn,#1c1f24);border:1px solid var(--ln,#333)}
body.playing .hh{display:none}.hh button{width:36px;height:34px;border-radius:9px;display:grid;place-items:center;color:var(--fg,#ddd)}.hh button:disabled{opacity:.3}.hh button:active:not(:disabled){background:var(--trk,#333)}.hh svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`);
const h=EDSH.h,ic=p=>{const d=document.createElement('span');d.innerHTML='<svg viewBox="0 0 24 24">'+p+'</svg>';return d.firstChild},
 bu=h('button',{title:'Undo (Ctrl+Z)',onclick:()=>histUndo()}),br=h('button',{title:'Redo (Ctrl+Shift+Z)',onclick:()=>histRedo()});
bu.appendChild(ic('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'));br.appendChild(ic('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'));
const box=h('div',{class:'hh'},bu,br);$('edsh').appendChild(box);
function ui(){bu.disabled=!U.length;br.disabled=!R.length}ui();
})();
