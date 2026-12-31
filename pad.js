const $=i=>document.getElementById(i),room=new URLSearchParams(location.search).get('room');
const id=sessionStorage.id||(sessionStorage.id=Math.random().toString(36).slice(2));
const DEF={op:.6,sens:1,move:1,auto:1,assist:1,sprint:1,vib:1,snd:1,tap:1,ads:.6,b:{joy:[16,68,140],fire:[84,66,116],fire2:[17,30,70],aim:[92,38,62],reload:[68,86,58],jump:[94,86,70],slide:[81,90,62],swap:[62,16,58]}};
const copy=o=>JSON.parse(JSON.stringify(o));let slot=+localStorage.slot||0,L;
const load=()=>{const o=JSON.parse(localStorage['lay'+slot]||'{}');L={...copy(DEF),...o,b:{...copy(DEF).b,...o.b}}},save=()=>{localStorage['lay'+slot]=JSON.stringify(L);localStorage.slot=slot};load();
let ws,phase='lobby',edit=false,sel='fire',ready=false,guns=JSON.parse(localStorage.guns||'[1,3]');
const send=m=>ws.readyState===1&&ws.send(JSON.stringify(m));
function connect(){ws=padNet(room,id);
 ws.onopen=()=>send({t:'loadout',g:guns});ws.onclose=()=>setTimeout(connect,1500);
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='phase'||m.t==='sfx'&&m.n==='death')aim(false);if(m.t==='sfx'&&L.snd)SFX.play(m.n,m.a);if(m.t==='hit')L.vib&&navigator.vibrate&&navigator.vibrate(40);if(m.t==='phase'){phase=m.phase;ready=false;send({t:'loadout',g:guns});menu()}}}
const st={mx:0,my:0,dx:0,dy:0,fire:false,ads:false,run:false},T=new Map();
function draw(){$('pads').innerHTML='';for(const[k,[x,y,s]]of Object.entries(L.b)){const d=document.createElement('div');d.id=k;d.className='c'+(edit&&k===sel?' sel':'');
 d.style.cssText=`left:${x}%;top:${y}%;width:${s}px;height:${s}px;opacity:${L.op}`;d.innerHTML=k==='joy'?'<i></i>':k==='slide'?(st.run?'Slide':'Crouch'):k==='fire2'?'Fire':k[0].toUpperCase()+k.slice(1);$('pads').append(d)}}
let mini=false,low=false;
function bar(){const e=$('bar');e.style.top=edit&&low?'auto':'4px';e.style.bottom=edit&&low?'4px':'auto';
 const tools=`<button id="hide">${mini?'Show panel':'Hide panel'}</button><button id="move">${low?'Move to top':'Move to bottom'}</button><button id="done">Save</button>`;
 e.innerHTML='<div class="panel">'+(edit?mini?tools:`${tools}${[0,1,2].map(i=>`<button data-s="${i}" class="${i===slot?'on':''}">Layout ${i+1}</button>`).join('')}<button id="reset">Reset</button><br>
 ${[['size',40,220,1,L.b[sel][2]],['op',.15,1,.05,L.op],['sens',.3,3,.1,L.sens],['ads',.2,1.5,.05,L.ads],['move',.5,2,.1,L.move]].map(a=>`${{size:sel+' size',op:'Opacity',sens:'Look speed',ads:'Aiming speed',move:'Stick sensitivity'}[a[0]]} <input type="range" data-r="${a[0]}" min="${a[1]}" max="${a[2]}" step="${a[3]}" value="${a[4]}"> `).join('')}<br>${[['assist','Auto-aim'],['auto','Fire zooms in'],['sprint','Sprint lock'],['snd','Phone sound'],['tap','Right side fires when aimed'],['vib','Vibration']].map(([k,n])=>`<button data-o="${k}" class="${L[k]?'on':''}">${n}: ${L[k]?'on':'off'}</button>`).join('')}`:'<button id="edit">Settings</button>')+'</div>'}
const icon=G=>`<svg viewBox="-.7 -.25 1.8 .6">${G.a.map(a=>`<rect x="${a[0]-a[2]/2}" y="${-a[1]-a[3]/2}" width="${a[2]}" height="${a[3]}" fill="#fff"/>`).join('')}</svg>`;
function menu(){const m=$('menu');m.style.display=phase==='play'||edit?'none':'block';
 m.innerHTML=phase==='end'?'<h2>Match over. Look at the TV.</h2>':`<h3>${phase==='lobby'?'Turn your phone sideways':'Pick 2 guns'}</h3>${phase==='guns'?GUNS.map((G,i)=>`<button data-g="${i}" class="${guns.includes(i)?'on':''}">${icon(G).replace(/#fff/g,'#222')}${G.n}<br><small>Damage ${G.d*G.p} · ${(1/G.r).toFixed(1)}/s · Mag ${G.m}</small></button>`).join(''):''}<br><button id="ready">${ready?'Waiting for others':'Ready'}</button>`}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='ready'){ready=!ready;send({t:'ready'});document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});menu()}
 else if(d.g){guns=[guns[1],+d.g];localStorage.guns=JSON.stringify(guns);send({t:'loadout',g:guns});menu()}
 else if(d.o){L[d.o]=L[d.o]?0:1;save();bar()}
 else if(b.id){if(b.id==='edit'){edit=true;mini=false}if(b.id==='hide')mini=!mini;if(b.id==='move')low=!low;if(b.id==='done'){save();edit=false}if(b.id==='reset')L=copy(DEF);draw();bar();menu()}
 else if(d.s){slot=+d.s;localStorage.slot=slot;load();draw();bar()}});
addEventListener('input',e=>{const k=e.target.dataset.r,v=+e.target.value;if(k==='size')L.b[sel][2]=v;else L[k]=v;draw()});
function aim(v){st.ads=v;const a=$('aim');if(a)a.style.background=v?'#ffc933':''}
function run(v){if(v&&st.ads)aim(false);st.run=v;const c=$('slide');if(c)c.textContent=v?'Slide':'Crouch';const j=$('joy');if(j){j.style.background=v?'#ffc933':'';if(!v&&!st.mx&&!st.my)j.firstChild.style.transform=''}}
function unlock(){if(st.run){st.mx=st.my=0;run(false)}}
function stick(e,t){const r=t.el.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(r.top+R-e.clientY)/R;run(y>1.6&&Math.abs(x)<y*.7);const n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;
 t.el.firstChild.style.transform=`translate(${x*R*.6}px,${-y*R*.6}px)`;const k=Math.min(L.move,1/(Math.hypot(x,y)||1));st.mx=x*k;st.my=y*k}
addEventListener('pointerdown',e=>{if(phase!=='play'&&!edit)return;if(e.target.closest('#bar'))return;const el=e.target.closest('.c'),k=el?el.id:'look',t={k,el,x:e.clientX,y:e.clientY};T.set(e.pointerId,t);
 if(edit){if(el){sel=k;draw();bar()}return}
 if(k==='fire2')t.k='fire';if(t.k==='fire'||k==='aim'){if([...T.values()].some(q=>q.k==='joy'))run(false);else unlock()}
 if(k==='joy'){run(false);stick(e,t)}if(k==='look'&&st.ads&&L.tap&&e.clientX>innerWidth/2){t.k='fire';unlock()}if(t.k==='fire'){st.fire=true;push()}if(k==='aim')aim(!st.ads);if(['jump','slide','reload','swap'].includes(k))send({t:k})});
addEventListener('pointermove',e=>{const t=T.get(e.pointerId);if(!t)return;
 if(edit){if(t.el){$('bar').style.visibility='hidden';const b=L.b[t.k],cl=v=>Math.max(3,Math.min(97,v));b[0]=cl(e.clientX/innerWidth*100);b[1]=cl(e.clientY/innerHeight*100);const d=$(t.k);d.style.left=b[0]+'%';d.style.top=b[1]+'%'}return}
 if(t.k==='joy')stick(e,t);else if(t.k==='look'||t.k==='fire'||t.k==='aim'){const s=.005*L.sens*(st.ads||st.fire&&L.auto?L.ads:1);st.dx+=(e.clientX-t.x)*s;st.dy+=(e.clientY-t.y)*s}t.x=e.clientX;t.y=e.clientY});
const up=e=>{$('bar').style.visibility='';const t=T.get(e.pointerId);if(!t)return;T.delete(e.pointerId);if(t.k==='fire')st.fire=false;if(t.k==='joy'&&st.run&&L.sprint){st.mx=0;st.my=1}else if(t.k==='joy'){st.mx=st.my=0;run(false);const i=t.el.firstChild;if(i)i.style.transform=''}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
function push(){if(phase==='play'&&!edit){send({t:'in',...st,auto:L.auto,assist:L.assist});st.dx=st.dy=0}}
setInterval(push,33);
draw();bar();menu();connect();
