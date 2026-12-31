const room=Math.random().toString(36).slice(2,8),ws=tvNet(room);
const $=i=>document.getElementById(i),P=new Map(),COL=[0xff4d4d,0x3da5ff,0x4ddb6a,0xffc933];
let phase='lobby',end=0,shownMenu='';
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
for(const s of[-1,1]){wall(0,30*s,61,1,5,0x9c6b4a);wall(30*s,0,1,61,5,0x9c6b4a);
 wall(12*s,12*s,7,2.6,2.8,0xc0392b);wall(-13*s,11*s,2.6,7,2.8,0x2471a3);wall(0,18*s,9,1,1.3,0x7f8c8d);wall(20*s,-3*s,1,8,3,0xd4a017);
 wall(5*s,-4*s,1.6,1.6,1.1,0x8a5a2b);wall(21*s,20*s,3,3,1.2,0x8a5a2b);wall(21*s,17.5*s,2,2,.6,0x8a5a2b);wall(8*s,4*s,1,5,2,0x95a5a6)}
wall(0,0,4,4,1.2,0x566573);wall(0,0,1.5,1.5,4,0x34495e);
function gunModel(i){const G=GUNS[i],o=new THREE.Group();G.a.forEach((a,n)=>box(o,n?0x222222:G.c,.07,a[3],a[2],0,a[1],-a[0]));
 const f=box(o,0xffdd55,.16,.16,.16,0,0,-(Math.max(...G.a.map(a=>a[0]+a[2]/2))+.1));f.visible=false;o.userData.flash=f;return o}
function soldier(c){const o=new THREE.Group(),legs=[-.17,.17].map(x=>{const l=new THREE.Group();l.position.set(x,.75,0);box(l,0x2c3e50,.24,.75,.28,0,-.37,0);box(l,0x111111,.26,.14,.38,0,-.72,-.05);o.add(l);return l});
 box(o,c,.66,.65,.36,0,1.08,0);box(o,0x333333,.5,.4,.44,0,1.1,0);box(o,0xe0ac84,.34,.34,.34,0,1.6,0);box(o,c,.4,.16,.4,0,1.78,0);box(o,0x111111,.3,.09,.05,0,1.62,-.18);
 for(const x of[-.4,.4])box(o,c,.15,.15,.55,x,1.2,-.2);return{o,legs}}
const tracers=[];for(let i=0;i<40;i++){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xffee88}));l.frustumCulled=false;l.visible=false;scene.add(l);tracers.push(l)}let ti=0;
let ac,noise;function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}ac.resume()}
onclick=onkeydown=audio;
function snd(freq,dur,vol,delay=0){if(!ac)return;const t=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=noise;f.type='lowpass';f.frequency.value=freq;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(v).connect(ac.destination);s.start(t,Math.random()*.4,dur)}
function add(id){const n=[0,1,2,3].find(n=>![...P.values()].some(p=>p.n===n));if(n===undefined)return;
 const s=soldier(COL[n]),cam=new THREE.PerspectiveCamera(75,1,.05,100);cam.rotation.order='YXZ';scene.add(s.o,cam);
 const el=document.createElement('div');el.className='h';el.innerHTML='<b></b><div></div>';$('hud').append(el);
 const p={id,n,s,cam,el,in:{},load:[1,3],ready:false,kills:0,deaths:0};P.set(id,p);equip(p);spawn(p);return p}
function equip(p){if(p.vm)p.cam.remove(...p.vm);p.vm=p.load.map(i=>{const m=gunModel(i);p.cam.add(m);return m});p.ammo=p.load.map(i=>GUNS[i].m);p.w=0}
function spawn(p){const spots=[[-25,-25],[25,25],[-25,25],[25,-25],[0,-25],[0,25],[-25,0],[25,0]],others=[...P.values()].filter(q=>q!==p);
 const far=([x,z])=>Math.min(99,...others.map(q=>Math.hypot(q.x-x,q.z-z)));const[x,z]=spots.sort((a,b)=>far(b)-far(a))[0];
 Object.assign(p,{x,z,y:0,vx:0,vy:0,vz:0,yaw:Math.atan2(x,z),pitch:0,hp:100,dead:0,cd:0,rel:0,slide:0,swap:0,kick:0,flash:0,step:0,hurt:0,mark:0,ammo:p.load.map(i=>GUNS[i].m)})}
function setPhase(v){phase=v;P.forEach(p=>{p.ready=false;tx(p,{t:'phase',phase:v,n:p.n})});if(v==='play'){end=performance.now()+600000;P.forEach(p=>{p.kills=p.deaths=0;equip(p);spawn(p)})}
 if(v==='end')setTimeout(()=>setPhase('lobby'),12000)}
ws.onmessage=e=>{const m=JSON.parse(e.data);let p=P.get(m.id);
 if(m.t==='join'){p=p||add(m.id);if(p){clearTimeout(p.gone);tx(p,{t:'phase',phase,n:p.n})}return}
 if(!p)return;
 if(m.t==='leave')p.gone=setTimeout(()=>{scene.remove(p.s.o,p.cam);p.el.remove();P.delete(p.id);if(phase!=='lobby'&&P.size<2)setPhase('lobby')},8000);
 else if(m.t==='in'){p.in=m;p.yaw-=m.dx;p.pitch=Math.max(-1.4,Math.min(1.4,p.pitch-m.dy))}
 else if(m.t==='loadout'&&phase!=='play'){p.load=m.g.map(i=>GUNS[i]?i:0).slice(0,2);equip(p)}
 else if(m.t==='ready'&&(phase==='lobby'||phase==='guns')){p.ready=!p.ready;const a=[...P.values()];if(a.length>1&&a.every(q=>q.ready))setPhase(phase==='lobby'?'guns':'play')}
 else if(phase!=='play'||p.dead)return;
 else if(m.t==='jump'&&p.ground){p.vy=7.2;p.slide=0;snd(900,.12,.25)}
 else if(m.t==='slide'&&p.ground&&!p.slide&&Math.hypot(p.vx,p.vz)>4){const k=13/Math.hypot(p.vx,p.vz);p.vx*=k;p.vz*=k;p.slide=.7;snd(1800,.6,.3)}
 else if(m.t==='reload')reload(p);
 else if(m.t==='swap'){p.w^=1;p.swap=.35;p.rel=0;snd(3000,.08,.2)}};
function reload(p){const G=GUNS[p.load[p.w]];if(!p.rel&&p.ammo[p.w]<G.m){p.rel=G.l;snd(2500,.07,.25);snd(1500,.1,.3,G.l*.6)}}
function ray(o,d,b){let a=0,z=1e9;for(let i=0;i<3;i++){const k=1/(d[i]||1e-9);let t=(b[i]-o[i])*k,u=(b[i+3]-o[i])*k;if(t>u)[t,u]=[u,t];a=Math.max(a,t);z=Math.min(z,u)}return a<=z?a:1e9}
function fire(p){const G=GUNS[p.load[p.w]];if(!p.ammo[p.w])return reload(p);p.ammo[p.w]--;p.cd=G.r;p.kick=1;p.flash=.05;snd(G.n==='Sniper'||G.n==='Shotgun'?1200:G.n==='Plasma Blaster'?6000:2800,G.r>.5?.45:.14,.6);
 const eye=[p.x,p.y+p.eye,p.z],hits=new Map(),spread=G.s*(p.ads?.4:1)*(p.ground?1:1.6);
 for(let i=0;i<G.p;i++){const yaw=p.yaw+(Math.random()-.5)*spread*2,pt=p.pitch+(Math.random()-.5)*spread*2,d=[-Math.sin(yaw)*Math.cos(pt),Math.sin(pt),-Math.cos(yaw)*Math.cos(pt)];
  let best=Math.min(80,d[1]<0?-eye[1]/d[1]:80),who=null;for(const w of walls)best=Math.min(best,ray(eye,d,[w.x0,0,w.z0,w.x1,w.h,w.z1]));
  for(const q of P.values()){if(q===p||q.dead)continue;const t=ray(eye,d,[q.x-.4,q.y,q.z-.4,q.x+.4,q.y+(q.slide?1.1:1.85),q.z+.4]);if(t<best){best=t;who=q}}
  if(who)hits.set(who,(hits.get(who)||0)+G.d*(eye[1]+d[1]*best>who.y+1.45?1.7:1));
  const l=tracers[ti++%40],a=l.geometry.attributes.position;a.setXYZ(0,eye[0]+d[0],eye[1]+d[1]-.15,eye[2]+d[2]);a.setXYZ(1,eye[0]+d[0]*best,eye[1]+d[1]*best,eye[2]+d[2]*best);a.needsUpdate=true;l.visible=true;l.life=.06}
 p.pitch=Math.min(1.4,p.pitch+G.k*(p.ads?.6:1));
 hits.forEach((dmg,q)=>{q.hp-=dmg;q.hurt=.25;p.mark=.15;tx(p,{t:'hit'});tx(q,{t:'hit'});if(q.hp<=0){q.dead=3;q.deaths++;p.kills++}})}
function update(p,dt){for(const k of['cd','swap','flash','hurt','mark'])p[k]=Math.max(0,p[k]-dt);p.kick*=Math.exp(-12*dt);
 if(p.dead){p.dead-=dt;if(p.dead<=0)spawn(p);return}
 const I=p.in,mx=I.mx||0,my=I.my||0;p.ads=!!(I.ads||I.fire&&I.auto);
 const sp=p.ads?3.5:my>.92?9:6.5,s=Math.sin(p.yaw),c=Math.cos(p.yaw),wx=(mx*c-my*s)*sp,wz=(-mx*s-my*c)*sp;
 if(p.slide){p.slide=Math.max(0,p.slide-dt);const f=Math.exp(-1.1*dt);p.vx*=f;p.vz*=f}
 else{const a=Math.min(1,dt*(p.ground?12:1.2));p.vx+=(wx-p.vx)*a;p.vz+=(wz-p.vz)*a}
 const blocked=(x,z)=>walls.some(w=>x>w.x0-.4&&x<w.x1+.4&&z>w.z0-.4&&z<w.z1+.4&&w.h>p.y+.35);
 const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;if(!blocked(nx,p.z))p.x=nx;if(!blocked(p.x,nz))p.z=nz;
 let gh=0;for(const w of walls)if(p.x>w.x0-.4&&p.x<w.x1+.4&&p.z>w.z0-.4&&p.z<w.z1+.4&&w.h<=p.y+.35)gh=Math.max(gh,w.h);
 p.vy-=20*dt;p.y+=p.vy*dt;p.ground=p.y<=gh;if(p.ground){p.y=gh;p.vy=0}
 const v=Math.hypot(p.vx,p.vz);if(p.ground&&!p.slide&&v>1){p.step+=v*dt;if(p.step%2.2<v*dt)snd(350,.09,.35)}
 if(p.rel){p.rel-=dt;if(p.rel<=0){p.rel=0;p.ammo[p.w]=GUNS[p.load[p.w]].m}}
 if(I.fire&&!p.cd&&!p.rel&&!p.swap)fire(p)}
function view(p,dt){const G=GUNS[p.load[p.w]],v=Math.hypot(p.vx,p.vz),c=p.cam;p.eye=(p.eye||1.6)+((p.slide?.9:1.6)-(p.eye||1.6))*Math.min(1,dt*12);
 p.s.o.visible=!p.dead;p.s.o.position.set(p.x,p.y,p.z);p.s.o.rotation.set(p.slide?.6:0,p.yaw,0);p.s.legs.forEach((l,i)=>l.rotation.x=p.ground&&!p.slide?Math.sin(p.step*2.9+i*Math.PI)*Math.min(1,v/6)*.8:.4);
 c.position.set(p.x,p.y+p.eye,p.z);c.rotation.set(p.pitch,p.yaw,p.slide?.07:0);c.fov+=((p.ads?G.z:v>8?84:75)-c.fov)*Math.min(1,dt*14);
 p.vm.forEach((m,i)=>{m.visible=false;const bob=p.ads?0:Math.sin(p.step*2.9)*.012;m.position.set(p.ads?0:.22,(p.ads?-.13:-.22)+bob-p.swap*1.2-(p.rel?.12:0),-.55+p.kick*.09);m.rotation.set(p.kick*.15-(p.rel?.6:0),0,0);m.userData.flash.visible=p.flash>0})}
let last=performance.now(),slow=0,hudT=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);slow=slow*.98+(now-last)*.02;last=now;
 if(slow>28&&scale>.45){scale-=.1;slow=16;size()}
 const a=[...P.values()].sort((x,y)=>x.n-y.n),play=phase==='play';
 if(play){a.forEach(p=>update(p,dt));if(now>end)setPhase('end')}
 tracers.forEach(l=>{if((l.life-=dt)<0)l.visible=false});
 const left=Math.max(0,Math.ceil((end-now)/1000));$('timer').textContent=play?`${left/60|0}:${String(left%60).padStart(2,'0')}`:'';
 const url=new URL('pad.html?room='+room,location.href).href;
 const html=play?'':phase==='end'?'<h1>Final score</h1>'+[...a].sort((x,y)=>y.kills-x.kills).map((p,i)=>`<div>${i+1}. Player ${p.n+1}: ${p.kills} kills, ${p.deaths} deaths</div>`).join(''):
  `<h1>${phase==='lobby'?'Scan to join':'Choose your guns on your phone'}</h1>${phase==='lobby'?`<div id="qr"></div><div>${url}</div>`:''}${a.map(p=>`<div>Player ${p.n+1}: ${p.ready?'ready':'not ready'}</div>`).join('')}<div>2 to 4 players. Press OK on the TV remote for sound.</div>`;
 if(html!==shownMenu){$('menu').innerHTML=shownMenu=html;$('menu').style.display=html?'flex':'none';if($('qr'))new QRCode($('qr'),{text:url,width:512,height:512})}
 $('hud').style.display=play?'':'none';if(!play)return;
 const W=innerWidth,H=innerHeight,cols=a.length>1?2:1,rows=a.length>2?2:1,w=W/cols,h=H/rows;
 ren.setScissorTest(false);ren.clear();ren.setScissorTest(true);
 a.forEach(p=>view(p,dt));
 a.forEach((p,i)=>{const x=i%cols*w,y=(i/cols|0)*h;ren.setViewport(x,H-y-h,w,h);ren.setScissor(x,H-y-h,w,h);p.cam.aspect=w/h;p.cam.updateProjectionMatrix();
  p.s.o.visible=false;const m=p.vm[p.w];m.visible=!p.dead;ren.render(scene,p.cam);m.visible=false;p.s.o.visible=!p.dead;
  const G=GUNS[p.load[p.w]];Object.assign(p.el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',background:p.hurt?'#f003':''});
  p.el.firstChild.textContent=p.dead?'Respawning…':p.mark?'✕':'+';
  p.el.lastChild.textContent=`P${p.n+1}  ♥ ${Math.max(0,p.hp|0)}  ${G.n} ${p.rel?'reloading':p.ammo[p.w]+'/'+G.m}  Kills ${p.kills}`;
  p.el.lastChild.style.color='#'+COL[p.n].toString(16).padStart(6,'0')})}
requestAnimationFrame(frame);
