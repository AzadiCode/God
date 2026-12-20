// PANEL: COMPOSE (R29) — object composition: attach any object to any other (optionally to a named SOCKET), detach, add parts, create/rename/delete sockets and place them with the viewport gizmo.
// Data + scene-graph logic live in engine-attach.js (runs in the exported game); this file is editor UI only. | needs: EDSH, attachTo/attachDetach/attachParent/attachKids/attachIsUnder, socketAdd/socketDel/socketRename/socketOf, objs, assets, make, select, apply, sel
(function(){if(PLAY_ONLY)return;const h=EDSH.h;
EDSH.css(`.cp{padding:10px 12px 14px;display:flex;flex-direction:column;gap:10px;overflow:auto;height:100%;box-sizing:border-box}
.cp .st{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--mut);font-weight:700;margin-top:2px}
.cp .cc{background:var(--pn2);border:1px solid var(--ln);border-radius:14px;padding:9px 12px}.cp .cc.hot{border-color:var(--ac)}
.cp .cr{display:flex;align-items:center;gap:8px;padding:4px 0;font-size:12.5px}.cp .cr>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cp .cr b{font-weight:750}.cp .mu{font-size:11.5px;color:var(--mut);line-height:1.4}
.cp .bt{padding:7px 11px;border-radius:9px;background:var(--pn);border:1px solid var(--ln);font-size:11.5px;font-weight:700;color:var(--fg);flex:none}.cp .bt:active{background:var(--trk)}.cp .bt.on{background:var(--ac);color:var(--acf);border-color:transparent}.cp .bt.dn{color:#ff7b7b}
.cp select,.cp input[type=text],.cp input[type=number]{height:32px;border-radius:9px;border:1px solid var(--ln);background:var(--pn);color:var(--fg);padding:0 8px;font:600 12.5px system-ui;outline:0;min-width:0;box-sizing:border-box;-webkit-user-select:text;user-select:text}
.cp .cr select{flex:1}.cp .cr input[type=text]{flex:1}
.cp .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}.cp .gr label{font-size:10.5px;color:var(--mut);font-weight:650;display:flex;flex-direction:column;gap:2px}.cp .gr input{width:100%}
.cp .ad{display:flex;flex-wrap:wrap;gap:6px}`);
let root,sigs='',nums=[],vis=false;
const nameOf=o=>o.comps.name||(o.type.replace('a:','')+' #'+o.id),opt=(v,t,s)=>h('option',{value:v,selected:!!s},t);
function numF(label,get,set){const e=h('input',{type:'number',step:.05,value:+(+get()).toFixed(3),oninput:ev=>{const v=parseFloat(ev.target.value);if(isFinite(v))set(v)}});nums.push({e,get});return h('label',{},label,e)}
function sockCard(o,k){const x=k.comps.xf,on=window.gzTarget===k,ap=()=>apply(k);
 return h('div',{class:'cc'+(on?' hot':'')},h('div',{class:'cr'},h('input',{type:'text',value:k.n,onchange:e=>{if(!socketRename(o,k,e.target.value))e.target.value=k.n;sigs=''}}),
   h('button',{class:'bt'+(on?' on':''),title:'Move / rotate this socket with the viewport gizmo',onclick:()=>{window.gzTarget=on?null:k;render(o)}},on?'Gizmo ✓':'Gizmo'),
   h('button',{class:'bt dn',title:'Delete socket (parts on it stay in place)',onclick:()=>{if(window.gzTarget===k)window.gzTarget=null;socketDel(o,k);render(o)}},'✕')),
  h('div',{class:'gr'},numF('X',()=>k.x,v=>{k.x=v;ap()}),numF('Y',()=>x.y||0,v=>{x.y=v;ap()}),numF('Z',()=>k.z,v=>{k.z=v;ap()}),
   numF('Yaw°',()=>k.rot,v=>{k.rot=v;ap()}),numF('Tilt X°',()=>x.rx||0,v=>{x.rx=v;ap()}),numF('Tilt Z°',()=>x.rz||0,v=>{x.rz=v;ap()})))}
const PRE={'Right hand':[.45,.5,0],'Left hand':[-.45,.5,0],'Back':[0,.65,-.3],'Head':[0,.95,0],'Shoulder':[.3,.8,0]};
function addSock(o,name){const bb=new THREE.Box3().setFromObject(o.mesh),sz=bb.getSize(new THREE.Vector3()),sc=o.mesh.scale.y||1,p=PRE[name]||[0,.5,0],
  k=socketAdd(o,name,{x:p[0]*sz.x/sc,z:p[2]*sz.x/sc,comps:{xf:{y:p[1]*sz.y/sc}}});apply(k);window.gzTarget=k;render(o)}
function render(o){sigs=sig(o);nums=[];root.replaceChildren();
 if(!o){root.append(h('div',{class:'edempty'},'Nothing selected.',h('br'),'Select an object to attach parts to it, or to give it sockets.'));return}
 const par=attachParent(o),kids=attachKids(o),socks=o.comps.sockets||[],others=objs.filter(p=>p!==o&&!attachIsUnder(p,o)&&!p.dead);
 root.append(h('div',{class:'mu'},h('b',{},nameOf(o)),par?'':' — a free object. Attach it to another object, or give it sockets so other objects can attach to it.'));
 if(window.gzTarget&&window.gzTarget.owner===o)root.append(h('div',{class:'cc hot'},h('div',{class:'cr'},h('span',{},'Editing socket ',h('b',{},window.gzTarget.n),' with the viewport gizmo (Move / Rotate)'),h('button',{class:'bt on',onclick:()=>{window.gzTarget=null;render(o)}},'Done'))));
 root.append(h('div',{class:'st'},'Attachment'));
 if(par){const a=o.comps.attach;root.append(h('div',{class:'cc'},h('div',{class:'cr'},h('span',{},'Attached to ',h('b',{},nameOf(par)),a.socket?' › '+a.socket:'')),
   h('div',{class:'cr'},h('button',{class:'bt',onclick:()=>select(par)},'Select parent'),h('button',{class:'bt',title:'Detach — stays where it is in the world',onclick:()=>{attachDetach(o);render(o)}},'Detach'))))}
 else if(!others.length)root.append(h('div',{class:'mu'},'No other objects in the scene yet.'));
 else{const ps=h('select',{}),ss=h('select',{}),fill=()=>{const p=others.find(q=>q.id==ps.value);ss.replaceChildren(opt('','object origin'),...((p&&p.comps.sockets)||[]).map(k=>opt(k.n,'socket: '+k.n)))};
  others.forEach(p=>ps.append(opt(p.id,nameOf(p))));ps.onchange=fill;fill();
  root.append(h('div',{class:'cc'},h('div',{class:'cr'},ps),h('div',{class:'cr'},ss,h('button',{class:'bt on',onclick:()=>{const p=others.find(q=>q.id==ps.value);if(p&&attachTo(o,p,ss.value))render(o)}},'Attach'))))}
 root.append(h('div',{class:'st'},'Attached parts ('+kids.length+')'));
 if(kids.length)root.append(h('div',{class:'cc'},kids.map(c=>h('div',{class:'cr'},h('span',{},nameOf(c),c.comps.attach.socket?h('small',{style:'opacity:.55'},' › '+c.comps.attach.socket):null),h('button',{class:'bt',onclick:()=>select(c)},'Select'),h('button',{class:'bt',onclick:()=>{attachDetach(c);render(o)}},'Detach')))));
 else root.append(h('div',{class:'mu'},'Nothing attached to this object.'));
 const types=[...Object.keys(assets).map(n=>['a:'+n,n]),['crate','crate'],['tree','tree'],['rock','rock']],ts=h('select',{},types.map(t=>opt(t[0],t[1]))),ks=h('select',{},opt('','object origin'),socks.map(k=>opt(k.n,'socket: '+k.n)));
 root.append(h('div',{class:'cc'},h('div',{class:'cr'},ts),h('div',{class:'cr'},ks,h('button',{class:'bt on',onclick:()=>{const c=make(ts.value,0,0,0,1);attachTo(c,o,ks.value,false);select(c)}},'+ Add as part'))));
 root.append(h('div',{class:'st'},'Sockets ('+socks.length+')'),socks.map(k=>sockCard(o,k)),
  h('div',{class:'ad'},Object.keys(PRE).map(n=>h('button',{class:'bt',onclick:()=>addSock(o,n)},'+ '+n))),
  (()=>{const i=h('input',{type:'text',placeholder:'custom socket name…'});return h('div',{class:'cr'},i,h('button',{class:'bt',onclick:()=>{if(i.value.trim())addSock(o,i.value.trim())}},'+ Add'))})())}
const sig=o=>o?[o.id,o.comps.attach?o.comps.attach.to+o.comps.attach.socket:'',(o.comps.sockets||[]).map(k=>k.n).join('|'),attachKids(o).map(c=>c.id+(c.comps.attach.socket||'')).join(','),objs.length,window.gzTarget?window.gzTarget.n:''].join(';'):'-';
// ---- socket markers in the viewport (editor only; live in the scene root, never inside an object, so bbox/physics/export never see them) ----
const mk=new THREE.Group(),GS=new THREE.SphereGeometry(.14,10,8),P=new THREE.Vector3(),Q=new THREE.Quaternion(),Vs=new THREE.Vector3();S.add(mk);let ml=[],msig='';
const MM=c=>new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true,opacity:.9});
function mkSet(){const L=[];if(sel){const p=attachParent(sel);for(const q of[sel,p])if(q&&q.comps.sockets)L.push(...q.comps.sockets)}
 const s=L.map(k=>(k.mesh?'1':'0')+k.n).join()+'|'+(window.gzTarget?window.gzTarget.n:'');if(s===msig)return;msig=s;
 mk.traverse(m=>{if(m.material)m.material.dispose();if(m.geometry&&m.geometry!==GS)m.geometry.dispose()});mk.clear();
 ml=L.map(k=>{const g=new THREE.Group(),sp=new THREE.Mesh(GS,MM(window.gzTarget===k?0xffe14d:0x4fd1c5)),ax=new THREE.AxesHelper(1);sp.renderOrder=ax.renderOrder=999;ax.material.depthTest=false;ax.material.transparent=true;g.add(sp,ax);mk.add(g);return{k,g}})}
(function loop(){requestAnimationFrame(loop);if(!vis||playing){mk.visible=false;return}mk.visible=true;mkSet();
 for(const m of ml){const n=m.k.mesh;if(!n)continue;n.updateWorldMatrix(true,false);n.matrixWorld.decompose(P,Q,Vs);m.g.position.copy(P);m.g.quaternion.copy(Q);m.g.scale.setScalar(AC.position.distanceTo(P)*.06)}})();
EDSH.register({id:'compose',title:'Compose',dock:'right',order:14,icon:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 build(el){root=h('div',{class:'cp'});el.append(root);render(sel)},select(o){if(root)render(o)},show(){vis=true;if(root)render(sel)},hide(){vis=false;window.gzTarget=null},
 tick(o){if(!root)return;if(sig(o)!==sigs)return render(o);for(const n of nums)if(document.activeElement!==n.e)n.e.value=+(+n.get()).toFixed(3)}});
})();
