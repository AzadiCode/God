// ENGINE ATTACH (R29) — composition: parent/child attachments + named SOCKETS on ANY object. Runs in the exported game too.
// provides: attachParent/attachKids/attachIsUnder, attachTo/attachDetach/attachMount, attachInit/attachOnRemove/attachRebuildAll, attachUid, socketAdd/socketDel/socketRename/socketOf | needs: THREE, S, objs, apply
// Data: parent `o.comps.uid` (lazy, only objects that take part) + `o.comps.sockets=[{n,x,z,rot,s,comps:{xf:{y,rx,rz}}}]` (local to the parent mesh; same field layout as an object transform, so the
// gizmo edits a socket like an object) · child `o.comps.attach={to:<parent uid>,socket:<name|''>}`. The child's own o.x/o.z/o.rot/o.s/comps.xf become LOCAL to the socket frame (apply() is unchanged);
// its mesh is a real scene-graph child of the socket node (non-enumerable `k.mesh` / `k.owner`, never saved) -> parent move/rotate/scale is followed for free. Attached objects get no physics body.
const ATD=Math.PI/180,_am=new THREE.Matrix4(),_am0=new THREE.Matrix4(),_ap=new THREE.Vector3(),_aq=new THREE.Quaternion(),_as=new THREE.Vector3(),_ae=new THREE.Euler();let _aseq=1;
const _r4=v=>Math.round(v*1e4)/1e4,attachUid=()=>'u'+(_aseq++).toString(36)+Math.random().toString(36).slice(2,6);
function attachParent(o){const a=o.comps.attach;if(!a)return null;for(const p of objs)if(p.comps.uid===a.to)return p;return null}
function attachKids(p){const u=p.comps.uid;return u?objs.filter(o=>o.comps.attach&&o.comps.attach.to===u):[]}
function attachIsUnder(o,anc){let p=attachParent(o);for(let n=0;p&&n<64;n++){if(p===anc)return true;p=attachParent(p)}return false}
function attachUidEnsure(o){const c=o.comps;if(!c.uid||objs.some(x=>x!==o&&x.comps.uid===c.uid))c.uid=attachUid()}   // a duplicate gets a fresh uid
function attachSet(o,m){m.decompose(_ap,_aq,_as);_ae.setFromQuaternion(_aq,'YXZ');const x=o.comps.xf||(o.comps.xf={}),sy=Math.max(.001,_as.y);   // matrix -> o.x/o.z/xf.y/rot/tilt/scale
 o.x=_r4(_ap.x);o.z=_r4(_ap.z);x.y=_r4(_ap.y);x.rx=_r4(_ae.x/ATD);x.rz=_r4(_ae.z/ATD);o.rot=_r4(((_ae.y/ATD)%360+360)%360);o.s=_r4(sy);x.sx=_r4(_as.x/sy);x.sy=1;x.sz=_r4(_as.z/sy)}
function socketOf(p,name){return name&&p.comps.sockets?p.comps.sockets.find(k=>k.n===name)||null:null}
function attachSockets(p){const L=p.comps.sockets;if(!L)return;for(const k of L){k.s=1;k.id='sock';k.comps=k.comps||{};k.comps.xf=k.comps.xf||{};
 if(!k.mesh){const n=new THREE.Object3D();n.rotation.order='YXZ';Object.defineProperty(k,'mesh',{value:n,writable:true,configurable:true,enumerable:false});Object.defineProperty(k,'owner',{value:p,writable:true,configurable:true,enumerable:false})}
 if(k.mesh.parent!==p.mesh)p.mesh.add(k.mesh);apply(k)}}
function attachMount(o){const a=o.comps.attach;if(!a)return false;const p=attachParent(o);if(!p||p===o)return false;attachSockets(p);const k=socketOf(p,a.socket),node=k?k.mesh:p.mesh;if(o.mesh.parent!==node)node.add(o.mesh);apply(o);return true}
// attach o under p (optional socket name). keep!==false: object stays where it is in the world (its local transform is recomputed); keep===false: placed at the socket origin.
function attachTo(o,p,sock,keep){if(!p||o===p||attachIsUnder(p,o))return false;if(!p.comps.uid)p.comps.uid=attachUid();attachSockets(p);const k=socketOf(p,sock),node=k?k.mesh:p.mesh;
 if(keep!==false){o.mesh.updateWorldMatrix(true,false);_am0.copy(o.mesh.matrixWorld);node.updateWorldMatrix(true,false);_am.copy(node.matrixWorld).invert().multiply(_am0);attachSet(o,_am)}
 o.comps.attach={to:p.comps.uid,socket:k?k.n:''};return attachMount(o)}
function attachDetach(o){if(!o.comps.attach)return;o.mesh.updateWorldMatrix(true,false);_am.copy(o.mesh.matrixWorld);S.add(o.mesh);delete o.comps.attach;attachSet(o,_am);apply(o)}   // keeps world placement
function attachInit(o){if(o.comps.uid)attachUidEnsure(o);attachSockets(o);if(o.comps.attach)attachMount(o)}   // called at the end of make()
function attachOnRemove(o){for(const c of attachKids(o))attachDetach(c)}                                         // removing a parent never destroys its parts
function attachRebuildAll(){for(const o of objs)attachSockets(o);for(const o of objs)if(o.comps.attach&&!attachMount(o))delete o.comps.attach}   // after load / undo / play-stop
function socketAdd(p,name,d){if(!p.comps.uid)p.comps.uid=attachUid();const L=p.comps.sockets||(p.comps.sockets=[]);let n=name||'socket',i=2;while(L.some(k=>k.n===n))n=(name||'socket')+' '+i++;
 const k=Object.assign({n,x:0,z:0,rot:0,s:1,id:'sock',comps:{xf:{y:1}}},d||{});L.push(k);attachSockets(p);return L[L.length-1]}
function socketDel(p,k){for(const c of attachKids(p))if(c.comps.attach.socket===k.n)attachTo(c,p,'');if(k.mesh&&k.mesh.parent)k.mesh.parent.remove(k.mesh);const L=p.comps.sockets;L.splice(L.indexOf(k),1);if(!L.length)delete p.comps.sockets}
function socketRename(p,k,name){name=(name||'').trim();if(!name||p.comps.sockets.some(s=>s!==k&&s.n===name))return false;for(const c of attachKids(p))if(c.comps.attach.socket===k.n)c.comps.attach.socket=name;k.n=name;return true}
// ---- composition PREFABS: a prefab keeps the whole hierarchy (parts, sockets, local transforms, comps) — {type,s,comps,kids:[{type,x,z,rot,s,comps:{attach:{p:<index>,socket}}}]} ----
function attachPack(o){const list=[o],idx=new Map([[o,0]]);for(let i=0;i<list.length&&list.length<200;i++)for(const c of attachKids(list[i])){idx.set(c,list.length);list.push(c)}
 const nodes=list.map((n,i)=>{const c=JSON.parse(JSON.stringify(n.comps));delete c.uid;if(i===0)delete c.attach;else c.attach={p:idx.get(attachParent(n)),socket:n.comps.attach.socket||''};return{type:n.type,x:n.x,z:n.z,rot:n.rot,s:n.s,comps:c}});
 return Object.assign({type:o.type,s:o.s,comps:nodes[0].comps},nodes.length>1?{kids:nodes.slice(1)}:{})}
function attachUnpack(pk,x,z,rot,s,rootAttach){const all=[{type:pk.type,x,z,rot,s,comps:pk.comps},...(pk.kids||[])],uids=all.map(()=>attachUid()),out=[];   // fresh uids -> an instance never touches the original
 all.forEach((n,i)=>{const c=JSON.parse(JSON.stringify(n.comps));c.uid=uids[i];if(i===0){delete c.attach;if(rootAttach)c.attach=rootAttach}else c.attach={to:uids[c.attach.p],socket:c.attach.socket||''};out.push(make(n.type,n.x,n.z,n.rot,n.s,c))});return out[0]}
