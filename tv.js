const room=Math.random().toString(36).slice(2,8),ws=tvNet(room);
const $=i=>document.getElementById(i),P=new Map(),COL=[0xff4d4d,0x3da5ff,0x4ddb6a,0xffc933];
let phase='lobby',end=0,shownMenu='',news='',newsT=0;
const tx=(p,m)=>ws.readyState===1&&ws.send(JSON.stringify({...m,to:p.id}));
const ren=new THREE.WebGLRenderer({powerPreference:'high-performance'});document.body.prepend(ren.domElement);
let scale=.8;const size=()=>{ren.setPixelRatio(scale);ren.setSize(innerWidth,innerHeight)};size();onresize=size;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8ecbff);scene.fog=new THREE.Fog(0x8ecbff,30,90);
scene.add(new THREE.HemisphereLight(0xffffff,0x665544,.9));const sun=new THREE.DirectionalLight(0xfff1d0,.6);sun.position.set(5,10,3);scene.add(sun);
const cube=new THREE.BoxGeometry(1,1,1),mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function box(parent,c,w,h,d,x,y,z){const m=new THREE.Mesh(cube,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m}
const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#b59a6a';g.fillRect(0,0,64,64);g.strokeStyle='#8f774f';g.strokeRect(0,0,64,64);for(let i=0;i<90;i++){g.fillStyle='#a58a5c';g.fillRect(Math.random()*64,Math.random()*64,3,3)}
const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(15,15);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshLambertMaterial({map:tex}));floor.rotation.x=-Math.PI/2;scene.add(floor);
const walls=[];function wall(x,z,w,d,h,c){box(scene,c,w,h,d,x,h/2,z);box(scene,0x333333,w+.1,.12,d+.1,x,h,z);walls.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h})}
for(const s of[-1,1]){wall(0,30*s,61,1,5,0x7b6a58);wall(30*s,0,1,61,5,0x7b6a58);
 wall(-6*s,0,1,5,2.6,0x8d8f86);wall(-4.25*s,6*s,4.5,1,2.6,0x8d8f86);wall(4.25*s,6*s,4.5,1,1.4,0x8d8f86);
 wall(14*s,13*s,9,3,2.8,s>0?0xa8432f:0x2f6690);wall(-19*s,9*s,3,8,2.8,0x4f7048);
 wall(20*s,-20*s,5,5,1.4,0x6e7378);for(let i=1;i<4;i++)wall(20*s-(6-i)*s*1,-20*s,1,3,i*.35,0x6e7378);
 wall(0,17*s,7,.9,1.4,0xb8a472);wall(10*s,-5*s,.9,6,1.4,0xb8a472);wall(-24*s,-12*s,6,.9,1.4,0xb8a472);
 for(const[x,z]of[[5,-13],[6.6,-13],[17,3],[-11,22],[24,11]]){wall(x*s,z*s,1.5,1.5,1.4,0x96682f);box(scene,0x5c3d1c,1.55,.18,1.55,x*s,.7,z*s)}}
wall(0,0,2,2,1.4,0x565f66);
const cyl=new THREE.CylinderGeometry(.5,.5,1,18),tube=new THREE.CylinderGeometry(.5,.5,1,20,1,true),ball=new THREE.SphereGeometry(.5,18,12),dome=new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/2),shiny={},up=new THREE.Vector3(0,1,0);
const gm=c=>shiny[c]||(shiny[c]=new THREE.MeshPhongMaterial({color:c,shininess:60,specular:0x555555}));
function shape(o,geo,c,w,h,d,x,y,z){const m=new THREE.Mesh(geo,gm(c));m.scale.set(w,h,d);m.position.set(x,y,z);o.add(m);return m}
function limb(o,c,a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),m=shape(o,cyl,c,r*2,v.length(),r*2,0,0,0);m.position.copy(A).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(up,v.normalize());shape(o,ball,c,r*2,r*2,r*2,...b)}
function gunModel(i,hands){const G=GUNS[i],o=new THREE.Group();
 for(const[f,y,l,h,c,round,w]of G.a){const optic=round&&y>=.1,m=new THREE.Mesh(optic?tube:round?cyl:cube,optic?new THREE.MeshPhongMaterial({color:c||G.c,side:THREE.DoubleSide}):gm(c||G.c));m.position.set(0,y,-f);if(round){m.rotation.x=Math.PI/2;const dia=optic?Math.max(h,.09):h;m.scale.set(dia,l,dia)}else m.scale.set(w||.07,h,l);o.add(m)}
 shape(o,cube,K,.025,.015,.11,0,-.115,.01);shape(o,cube,K,.025,.06,.015,0,-.09,-.045);for(let r=-2;r<3;r++)shape(o,cube,M,.075,.012,.015,0,i===5?.098:.068,r*.05);
 if(hands!==undefined){const skin=0xd99e76;limb(o,hands,[.22,-.45,.55],[.03,-.17,.17],.06);shape(o,ball,skin,.1,.11,.13,0,-.12,.11);
  const fz=i?-.28:.08;limb(o,hands,[-.4,-.45,.35],[-.07,-.11,fz+.08],.055);shape(o,ball,skin,.11,.08,.13,-.03,-.08,fz)}
 const f=shape(o,ball,0,.14,.14,.3,0,0,-(Math.max(...G.a.map(a=>a[0]+a[2]/2))+.14));f.material=new THREE.MeshBasicMaterial({color:i===5?0x66eeff:0xffcc44});f.visible=false;const f2=new THREE.Mesh(ball,f.material);f2.scale.set(2.4,.25,.2);f.add(f2);const f3=new THREE.Mesh(ball,f.material);f3.scale.set(.25,2.4,.2);f.add(f3);o.userData.flash=f;return o}
function soldier(c){const o=new THREE.Group(),dark=0x252b33,pants=0x3b4452,skin=0xd99e76;
 const legs=[-.16,.16].map(x=>{const l=new THREE.Group(),k=new THREE.Group();l.position.set(x,.82,0);k.position.y=-.38;
  limb(l,pants,[0,0,0],[0,-.38,0],.12);shape(l,cube,dark,.1,.18,.14,x*.55,-.18,0);limb(k,pants,[0,0,0],[0,-.3,0],.095);shape(k,ball,dark,.19,.19,.14,0,0,-.08);
  shape(k,cyl,0x14161a,.2,.18,.22,0,-.3,0);shape(k,cube,0x14161a,.2,.13,.3,0,-.37,-.06);shape(k,ball,0x14161a,.2,.13,.18,0,-.37,-.2);l.add(k);l.knee=k;o.add(l);return l});
 for(const x of[-1,1]){shape(o,ball,0xffffff,.055,.035,.03,x*.065,1.68,-.14);shape(o,ball,dark,.025,.028,.02,x*.065,1.68,-.157);shape(o,ball,skin,.05,.09,.06,x*.155,1.65,0);shape(o,cube,dark,.02,.2,.025,x*.15,1.6,-.04);shape(o,cube,c,.02,.09,.13,x*.45,1.34,0)}
 shape(o,ball,skin,.06,.08,.08,0,1.63,-.15);shape(o,cube,0x6b3f30,.08,.015,.02,0,1.57,-.14);shape(o,cyl,dark,.025,.35,.025,.16,1.55,.34);shape(o,cube,c,.3,.1,.05,0,1.34,.4);
 shape(o,cyl,pants,.48,.2,.32,0,.86,0);shape(o,cyl,0x14161a,.5,.07,.34,0,.95,0);shape(o,cyl,c,.55,.52,.36,0,1.21,0);shape(o,ball,c,.66,.28,.38,0,1.4,0);
 box(o,dark,.46,.36,.42,0,1.23,0);for(const x of[-.14,0,.14])box(o,0x4a5240,.11,.14,.08,x,1.12,-.23);box(o,0x4a5240,.36,.42,.18,0,1.24,.29);
 shape(o,cyl,skin,.14,.12,.14,0,1.52,0);shape(o,ball,skin,.3,.34,.3,0,1.66,0);shape(o,dome,c,.38,.38,.4,0,1.69,0);shape(o,cyl,dark,.4,.035,.42,0,1.69,0);box(o,0x35e0ff,.24,.06,.05,0,1.75,-.19);
 for(const x of[-1,1]){shape(o,ball,dark,.22,.2,.22,x*.34,1.41,0);limb(o,c,[x*.34,1.4,0],[x*.33,1.14,-.04],.08)}
 limb(o,c,[.33,1.14,-.04],[.14,1.13,-.24],.065);shape(o,ball,dark,.12,.12,.12,.13,1.12,-.26);limb(o,c,[-.33,1.14,-.04],[.04,1.16,-.55],.065);shape(o,ball,dark,.12,.12,.12,.08,1.17,-.57);for(const x of[-1,1]){shape(o,ball,dark,.3,.14,.3,x*.35,1.49,0);box(o,0x2f3528,.14,.2,.16,x*.22,.98,-.16)}
 shape(o,cyl,0x6b7248,.18,.5,.18,0,1.52,.33).rotation.z=Math.PI/2;box(o,dark,.09,.2,.07,-.2,1.38,.36);box(o,0x14161a,.34,.07,.03,0,1.79,-.18);
 legs.forEach(l=>shape(l.knee,ball,c,.17,.17,.12,0,-.01,-.09));
 const top=new THREE.Group();top.position.y=.86;for(const m of[...o.children])if(!legs.includes(m)){m.position.y-=.86;top.add(m)}o.add(top);return{o,legs,top}}
const bushes=[];for(const s of[-1,1])for(const[x,z]of[[-10,-10],[11,-19],[-23,3],[3,11],[25,-6],[-8,24]]){const bx=x*s,bz=z*s;bushes.push([bx,bz]);
 for(let i=0;i<14;i++){const a=i*2.4,r=i?.5+i%3*.45:0;shape(scene,ball,[0x3f7a35,0x5a9440,0x2f6230][i%3],1.1,1+i%4*.25,1.1,bx+Math.cos(a)*r,.5,bz+Math.sin(a)*r)}}
for(const s of[-1,1])for(const[x,z]of[[26,15],[-15,-25],[9,27]]){wall(x*s,z*s,.7,.7,3,0x6b4a2b);for(let i=0;i<3;i++)shape(scene,ball,i%2?0x3f7a35:0x2f6230,3.2-i*.7,1.6,3.2-i*.7,x*s,3.2+i*.9,z*s)}
const picks=[[0,-9,'hp'],[0,9,'hp'],[-26,18,'ammo'],[26,-18,'ammo'],[20,-20,'hp']].map(([x,z,k])=>{const o=new THREE.Group(),y=x===20?1.4:0;box(o,k==='hp'?0xffffff:0x4d5b2a,.7,.45,.5,0,0,0);
 if(k==='hp'){box(o,0xe23b3b,.36,.1,.52,0,0,0);box(o,0xe23b3b,.1,.34,.52,0,0,0)}else box(o,0xffc933,.72,.1,.52,0,.08,0);o.position.set(x,y+.5,z);scene.add(o);return{o,x,y,z,k,t:0}});
const tracers=[];for(let i=0;i<40;i++){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffee88}));l.frustumCulled=false;l.visible=false;scene.add(l);tracers.push(l)}let ti=0;
const sfx=(p,n,a)=>{SFX.play(n,a);tx(p,{t:'sfx',n,a})};
function reload(p){const G=GUNS[p.load[p.w]];if(!p.rel&&p.ammo[p.w]<G.m){p.rel=G.l;sfx(p,'reload',G.l)}}
function add(id){const n=[0,1,2,3].find(n=>![...P.values()].some(p=>p.n===n));if(n===undefined)return;
 const s=soldier(COL[n]),cam=new THREE.PerspectiveCamera(75,1,.05,100);cam.rotation.order='YXZ';scene.add(s.o,cam);
 const el=document.createElement('div');el.className='h';el.innerHTML='<b></b><div></div>';$('hud').append(el);
 const p={id,n,s,cam,el,in:{},load:[1,3],ready:false,kills:0,deaths:0};P.set(id,p);SFX.play('ui');equip(p);spawn(p);return p}
function equip(p){if(p.vm)p.cam.remove(...p.vm);p.vm=p.load.map(i=>{const m=gunModel(i,COL[p.n]);p.cam.add(m);return m});if(p.s.guns)p.s.top.remove(...p.s.guns);p.s.guns=p.load.map(i=>{const m=gunModel(i);m.position.set(.1,.34,-.38);p.s.top.add(m);return m});p.s.o.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.material=m.material.clone();m.material.transparent=true}});p.ammo=p.load.map(i=>GUNS[i].m);p.w=0}
function spawn(p){const spots=[[-25,-25],[25,25],[-25,25],[25,-25],[0,-25],[0,25],[-25,0],[25,0]],others=[...P.values()].filter(q=>q!==p);
 const far=([x,z])=>Math.min(99,...others.map(q=>Math.hypot(q.x-x,q.z-z)));const[x,z]=spots.sort((a,b)=>far(b)-far(a))[0];
 Object.assign(p,{x,z,y:0,vx:0,vy:0,vz:0,yaw:Math.atan2(x,z),pitch:0,hp:100,dead:0,cd:0,rel:0,slide:0,crouch:false,rec:0,swap:0,kick:0,flash:0,step:0,hurt:0,mark:0,ammo:p.load.map(i=>GUNS[i].m)})}
function setPhase(v){phase=v;if(v==='play')SFX.play('start');if(v==='end')SFX.play('over');P.forEach(p=>{p.ready=false;tx(p,{t:'phase',phase:v,n:p.n})});if(v==='play'){end=performance.now()+600000;P.forEach(p=>{p.kills=p.deaths=p.streak=0;equip(p);spawn(p)})}
 if(v==='end')setTimeout(()=>setPhase('lobby'),12000)}
ws.onmessage=e=>{const m=JSON.parse(e.data);let p=P.get(m.id);
 if(m.t==='join'){p=p||add(m.id);if(p){clearTimeout(p.gone);tx(p,{t:'phase',phase,n:p.n})}return}
 if(!p)return;
 if(m.t==='leave')p.gone=setTimeout(()=>{scene.remove(p.s.o,p.cam);p.el.remove();P.delete(p.id);if(phase!=='lobby'&&P.size<2)setPhase('lobby')},8000);
 else if(m.t==='in'){p.in=m;if(m.dy>0)p.rec=Math.max(0,(p.rec||0)-m.dy);if(m.fire&&phase==='play')p.tap=true;p.yaw-=m.dx;p.pitch=Math.max(-1.4,Math.min(1.4,p.pitch-m.dy))}
 else if(m.t==='loadout'&&phase!=='play'){p.load=m.g.map(i=>GUNS[i]?i:0).slice(0,2);equip(p)}
 else if(m.t==='ready'&&(phase==='lobby'||phase==='guns')){p.ready=!p.ready;const a=[...P.values()];if(a.length>1&&a.every(q=>q.ready))setPhase(phase==='lobby'?'guns':'play')}
 else if(phase!=='play'||p.dead)return;
 else if(m.t==='jump'&&p.ground){p.vy=7.2;p.slide=0;p.crouch=false;sfx(p,'jump')}
 else if(m.t==='slide'&&p.ground&&!p.slide){const v=Math.hypot(p.vx,p.vz);if(p.run&&v>5){const k=13/v;p.vx*=k;p.vz*=k;p.slide=.7;p.crouch=false;sfx(p,'slide')}else{p.crouch=!p.crouch;sfx(p,'swap')}}
 else if(m.t==='reload')reload(p);
 else if(m.t==='swap'){p.w^=1;p.swap=.35;p.rel=0;sfx(p,'swap')}};
function ray(o,d,b){let a=0,z=1e9;for(let i=0;i<3;i++){const k=1/(d[i]||1e-9);let t=(b[i]-o[i])*k,u=(b[i+3]-o[i])*k;if(t>u)[t,u]=[u,t];a=Math.max(a,t);z=Math.min(z,u)}return a<=z?a:1e9}
const tall=q=>q.slide?1.1:q.crouch?1.35:1.85;
function fire(p){const G=GUNS[p.load[p.w]];if(!p.ammo[p.w]){sfx(p,'empty');return reload(p)}p.ammo[p.w]--;p.cd=G.r;p.kick=1;p.flash=.05;sfx(p,'shot',p.load[p.w]);
 const eye=[p.x,p.y+p.eye,p.z],hits=new Map(),spread=G.s*(p.ads?.25:.6)*(p.crouch?.6:1)*(p.ground?1:1.4);
 for(let i=0;i<G.p;i++){const yaw=p.yaw+(Math.random()-.5)*spread*2,pt=p.pitch+(Math.random()-.5)*spread*2,d=[-Math.sin(yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(yaw)*Math.cos(pt)];
  let best=Math.min(80,d[1]<0?-eye[1]/d[1]:80),who=null;for(const w of walls)best=Math.min(best,ray(eye,d,[w.x0,0,w.z0,w.x1,w.h,w.z1]));
  for(const q of P.values()){if(q===p||q.dead)continue;const t=ray(eye,d,[q.x-.45,q.y,q.z-.45,q.x+.45,q.y+tall(q),q.z+.45]);if(t<best){best=t;who=q}}
  if(who)hits.set(who,(hits.get(who)||0)+G.d*(eye[1]+d[1]*best>who.y+tall(who)-.4?1.7:1));
  const l=tracers[ti++%40],a=l.geometry.attributes.position;a.setXYZ(0,eye[0]+d[0],eye[1]+d[1]-.15,eye[2]+d[2]);a.setXYZ(1,eye[0]+d[0]*best,eye[1]+d[1]*best,eye[2]+d[2]*best);a.needsUpdate=true;l.visible=true;l.life=.06}
 const kick=G.k*(p.ads?.35:.55)*(p.crouch?.7:1);p.pitch=Math.min(1.4,p.pitch+kick);p.rec+=kick;
 hits.forEach((dmg,q)=>{q.hp-=dmg;q.hurt=.25;q.calm=0;p.mark=.3;p.dmg=Math.round(dmg);sfx(p,dmg>G.d*1.5&&G.p===1?'head':'hit');sfx(q,'hurt');tx(p,{t:'hit'});tx(q,{t:'hit'});if(q.hp<=0){q.dead=3;q.deaths++;p.kills++;p.hp=Math.min(100,p.hp+40);p.streak=(p.streak||0)+1;q.streak=0;news=`P${p.n+1} took out P${q.n+1}${p.streak>2?` (${p.streak} in a row)`:''}`;newsT=performance.now()+3000;if(p.kills>=15)setTimeout(()=>phase==='play'&&setPhase('end'));sfx(p,'kill');sfx(q,'death')}})}
function update(p,dt){for(const k of['cd','swap','flash','hurt','mark'])p[k]=Math.max(0,p[k]-dt);p.kick*=Math.exp(-12*dt);const back=(p.rec||0)*Math.min(1,dt*7);p.rec-=back;p.pitch-=back;
 if(p.dead){p.dead-=dt;if(p.dead<=0){spawn(p);sfx(p,'spawn')}return}
 p.calm=(p.calm||0)+dt;if(p.calm>4)p.hp=Math.min(100,p.hp+35*dt);
 const I=p.in,mx=I.mx||0,my=I.my||0;p.ads=!!(I.ads||I.fire&&I.auto);p.run=!!(I.run&&!p.ads&&!I.fire&&my>.5);
 if(p.run)p.crouch=false;const sp=p.crouch?3.2:p.ads?3.5:p.run?9.6:6.5,s=Math.sin(p.yaw),c=Math.cos(p.yaw),wx=(mx*c-my*s)*sp,wz=(-mx*s-my*c)*sp;
 if(p.slide){p.slide=Math.max(0,p.slide-dt);const f=Math.exp(-1.1*dt);p.vx*=f;p.vz*=f}
 else{const a=Math.min(1,dt*(p.ground?12:1.2));p.vx+=(wx-p.vx)*a;p.vz+=(wz-p.vz)*a}
 const blocked=(x,z)=>walls.some(w=>x>w.x0-.4&&x<w.x1+.4&&z>w.z0-.4&&z<w.z1+.4&&w.h>p.y+.35);
 const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;if(!blocked(nx,p.z))p.x=nx;if(!blocked(p.x,nz))p.z=nz;
 let gh=0;for(const w of walls)if(p.x>w.x0-.4&&p.x<w.x1+.4&&p.z>w.z0-.4&&p.z<w.z1+.4&&w.h<=p.y+.35)gh=Math.max(gh,w.h);
 p.vy-=20*dt;p.y+=p.vy*dt;if(!p.ground&&p.y<=gh&&p.vy<-5)sfx(p,'land');p.ground=p.y<=gh;if(p.ground){p.y=gh;p.vy=0}
 const v=Math.hypot(p.vx,p.vz);if(p.ground&&!p.slide&&v>1){p.step+=v*dt;const n=p.step/(p.run?2.4:1.9)|0;if(n!==p.foot){p.foot=n;if(!p.crouch)sfx(p,'step',p.run)}}
 if(p.rel){p.rel-=dt;if(p.rel<=0){p.rel=0;p.ammo[p.w]=GUNS[p.load[p.w]].m}}
 if(I.fire&&I.assist!==0){let best=.12,aim;for(const q of P.values()){if(q===p||q.dead||q.see<.5)continue;const dx=q.x-p.x,dy=q.y+tall(q)*.65-p.y-p.eye,dz=q.z-p.z,n=Math.hypot(dx,dy,dz),d=[dx/n,dy/n,dz/n];
  let a=Math.atan2(-dx,-dz)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));const b=Math.asin(d[1])-p.pitch,off=Math.hypot(a,b);
  if(off<best&&!walls.some(w=>ray([p.x,p.y+p.eye,p.z],d,[w.x0,0,w.z0,w.x1,w.h,w.z1])<n)){best=off;aim=[a,b]}}
  if(aim){const k=Math.min(1,dt*4);p.yaw+=aim[0]*k;p.pitch+=aim[1]*k}}
 if((I.fire||p.tap)&&!p.cd&&!p.rel&&!p.swap)fire(p);p.tap=false}
function pickups(a,dt){for(const k of picks){k.t=Math.max(0,k.t-dt);k.o.visible=!k.t;k.o.rotation.y+=dt*2;if(k.t)continue;
 const p=a.find(q=>!q.dead&&Math.hypot(q.x-k.x,q.z-k.z)<1.1&&Math.abs(q.y-k.y)<1&&(k.k==='hp'?q.hp<100:q.ammo.some((n,i)=>n<GUNS[q.load[i]].m)));
 if(p){if(k.k==='hp')p.hp=Math.min(100,p.hp+50);else{p.ammo=p.load.map(i=>GUNS[i].m);p.rel=0}k.t=15;sfx(p,'swap')}}}
function view(p,dt){const G=GUNS[p.load[p.w]],v=Math.hypot(p.vx,p.vz),c=p.cam;p.eye=(p.eye||1.6)+((p.slide?.9:p.crouch?1.15:1.6)-(p.eye||1.6))*Math.min(1,dt*12);
 const low=p.crouch&&!p.dead;p.cr=(p.cr||0)+((low?1:0)-(p.cr||0))*Math.min(1,dt*10);p.s.o.position.set(p.x,p.y,p.z);p.s.top.position.y=.86-.4*p.cr;p.s.top.rotation.x=-.5*p.cr;p.s.legs.forEach(l=>l.position.y=.82-.38*p.cr);
 const hid=low&&!p.flash&&!p.hurt,bush=bushes.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<1.6);p.see=hid?(v>.5?.6:bush?.08:.3):1;p.s.o.traverse(m=>{if(m.isMesh)m.material.opacity=p.see});p.s.o.rotation.set(p.dead?Math.min(1.5,(3-p.dead)*4):p.slide?.6:0,p.yaw,0,'YXZ');p.s.legs.forEach((l,i)=>{const w=p.step*(p.run?2.6:3.1)+i*Math.PI,k=Math.min(1,v/6),air=!p.ground||p.slide;l.rotation.x=air?.4:Math.sin(w)*k*(p.run?1.1:.8);l.knee.rotation.x=air?-.7:-Math.max(0,Math.cos(w))*k*1.2;if(p.crouch&&!air){l.rotation.x=1.25+Math.sin(w)*k*.3;l.knee.rotation.x=-2}});
 c.position.set(p.x,p.y+p.eye,p.z);c.rotation.set(p.pitch,p.yaw,p.slide?.07:0);c.fov+=((p.ads?G.z:p.run?86:75)-c.fov)*Math.min(1,dt*14);
 p.s.guns.forEach((m,i)=>{m.visible=i===p.w;m.userData.flash.visible=p.flash>0});
 p.vm.forEach((m,i)=>{m.visible=false;const bob=p.ads?0:Math.sin(p.step*2.9)*.012;m.position.set(p.ads?0:.22,(p.ads?-[.14,.175,.175,.115,.165,.155][p.load[p.w]]:-.22)+bob-p.swap*1.2-(p.rel?.12:0),(p.ads?-.72:-.55)+p.kick*(p.ads?.04:.09));m.rotation.set(p.kick*(p.ads?.04:.15)-(p.rel?.6:0)-(p.run?.35:0),p.run?.7:0,0);m.userData.flash.visible=p.flash>0})}
const menuCam=new THREE.PerspectiveCamera(55,1,.1,120);
let last=performance.now(),slow=0,hudT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);slow=slow*.98+(now-last)*.02;last=now;
 if(slow>28&&scale>.45){scale-=.1;slow=16;size()}
 const a=[...P.values()].sort((x,y)=>x.n-y.n),play=phase==='play';
 if(play){a.forEach(p=>update(p,dt));pickups(a,dt);if(now>end)setPhase('end')}
 tracers.forEach(l=>{if((l.life-=dt)<0)l.visible=false});
 const left=Math.max(0,Math.ceil((end-now)/1000));$('timer').textContent=play?`${left/60|0}:${String(left%60).padStart(2,'0')} · First to 15${now<newsT?' · '+news:''}`:'';
 const url=new URL('pad.html?room='+room,location.href).href;
 const names=['Red','Blue','Green','Yellow'],hex=n=>'#'+COL[n].toString(16).padStart(6,'0');
 const slot=(n,text,empty)=>`<div class="slot${empty?' empty':''}" style="--c:${hex(n)}"><b>${names[n]} player</b><span>${text}</span></div>`;
 const slots=[0,1,2,3].map(n=>{const p=a.find(q=>q.n===n);return slot(n,p?p.ready?'Ready ✓':'Not ready':'Open',!p)}).join('');
 const snd=`<button id="snd">${SFX.on?'Sound on ✓':'Press OK to turn sound on'}</button>`;
 const html=play?'':phase==='end'?'<div class="info"><h1>Final score</h1>'+[...a].sort((x,y)=>y.kills-x.kills).map((p,i)=>slot(p.n,`${i?'':'Winner, '}${p.kills} kills, ${p.deaths} deaths`)).join('')+'</div>':
  `${phase==='lobby'?`<div class="scan"><div id="qr"></div><div>Scan with your phone camera</div><div class="url">${url}</div></div>`:''}<div class="info"><h1>${phase==='lobby'?'Gun Game TV':'Pick your guns'}</h1><p>${phase==='lobby'?'2 to 4 players. Scan, turn your phone sideways, then tap Ready.':'Choose 2 guns on your phone, then tap Ready.'}</p>${slots}${snd}</div>`;
 if(html!==shownMenu){setTimeout(()=>{const b=$('snd');if(b){b.focus();b.onclick=()=>{SFX.unlock();SFX.play('ui')}}});$('menu').innerHTML=shownMenu=html;$('menu').style.display=html?'flex':'none';if($('qr'))new QRCode($('qr'),{text:url,width:512,height:512})}
 $('hud').style.display=play?'':'none';
 if(!play){const t=now*.00006;menuCam.aspect=innerWidth/innerHeight;menuCam.updateProjectionMatrix();menuCam.position.set(Math.sin(t)*27,13,Math.cos(t)*27);menuCam.lookAt(0,0,0);
  ren.setScissorTest(false);ren.setViewport(0,0,innerWidth,innerHeight);ren.render(scene,menuCam);return}
 const W=innerWidth,H=innerHeight,cols=a.length>1?2:1,rows=a.length>2?2:1,w=W/cols,h=H/rows;
 ren.setScissorTest(false);ren.clear();ren.setScissorTest(true);
 a.forEach(p=>view(p,dt));
 a.forEach((p,i)=>{const x=i%cols*w,y=(i/cols|0)*h;ren.setViewport(x,H-y-h,w,h);ren.setScissor(x,H-y-h,w,h);p.cam.aspect=w/h;p.cam.updateProjectionMatrix();
  p.s.o.visible=false;const m=p.vm[p.w],scoped=p.ads&&p.load[p.w]===4&&!p.dead;m.visible=!p.dead&&!scoped;ren.render(scene,p.cam);m.visible=false;p.s.o.visible=!p.dead||p.dead>1.5;
  const G=GUNS[p.load[p.w]];Object.assign(p.el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',background:scoped?`linear-gradient(#000,#000) center/100% 2px no-repeat,linear-gradient(#000,#000) center/2px 100% no-repeat,radial-gradient(circle at center,transparent ${h*.42}px,#000 ${h*.42+3}px)`:p.hurt?'#f003':''});
  p.el.firstChild.textContent=p.dead?'Respawning…':p.mark?`✕ ${p.dmg}`:scoped?'':p.ads?'•':'+';p.el.firstChild.style.color=p.ads&&!p.mark?'#f33':'#fff';
  p.el.lastChild.textContent=`P${p.n+1}  ♥ ${Math.max(0,p.hp|0)}  ${G.n} ${p.rel?'reloading':p.ammo[p.w]+'/'+G.m}  Kills ${p.kills}${p.see<1?'  Hidden':''}`;
  p.el.lastChild.style.color='#'+COL[p.n].toString(16).padStart(6,'0')})}
requestAnimationFrame(frame);
