const SFX=(()=>{let ac,out,noise;
function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback';
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createDynamicsCompressor();out.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ac.state!=='running')ac.resume()}catch(e){}}
['pointerdown','pointerup','touchend','click','keydown'].forEach(e=>addEventListener(e,unlock,true));
function env(n,dur,vol,d){const t=ac.currentTime+d,v=ac.createGain();v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(v);v.connect(out);return t}
function hiss(f,dur,vol,d=0,type='lowpass'){const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=noise;s.loop=true;q.type=type;q.frequency.value=f;s.connect(q);const t=env(q,dur,vol,d);s.start(t,Math.random()*.5);s.stop(t+dur)}
function tone(a,b,dur,vol,type='sine',d=0){const o=ac.createOscillator();o.type=type;const t=env(o,dur,vol,d);o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);o.start(t);o.stop(t+dur)}
// filter, tail, loudness, thump
const SHOT=[[3200,.18,.6,190],[2600,.2,.6,150],[4200,.1,.45,220],[1400,.45,1,90],[2000,.7,1,75]];
const S={
 shot(i){const s=SHOT[i];if(!s){tone(1400,120,.25,.4,'sawtooth');return hiss(5000,.1,.25,0,'highpass')}hiss(3500,.03,s[2]*.7,0,'highpass');hiss(s[0],s[1],s[2]);tone(s[3],40,.12,s[2]);if(i>2)hiss(1600,.07,.4,.55)},
 step(run){const v=run?.9:.6,f=Math.random()*200;hiss(900+f,.09,v,0,'bandpass');tone(130+f/8,50,.09,v*.7)},
 jump(){hiss(900,.14,.4);tone(180,320,.1,.2)},land(){tone(100,40,.16,.7);hiss(600,.14,.5)},slide(){hiss(1800,.65,.5);hiss(500,.65,.4)},
 reload(l){hiss(2500,.06,.5,0,'bandpass');hiss(500,.09,.5,.15);hiss(1100,.08,.6,l*.6);hiss(3000,.04,.5,l*.85,'bandpass');hiss(2200,.05,.5,l*.92)},
 swap(){hiss(3000,.08,.4);hiss(1200,.1,.4,.18)},empty(){tone(900,500,.04,.3,'square')},
 hit(){tone(1700,900,.06,.25,'square')},head(){tone(2600,1400,.12,.35,'square')},
 kill(){tone(660,660,.1,.35,'triangle',.08);tone(990,990,.22,.35,'triangle',.18)},
 hurt(){tone(220,90,.18,.5,'sawtooth')},death(){tone(300,40,.7,.5,'sawtooth')},
 spawn(){tone(300,900,.25,.25,'triangle')},ui(){tone(700,1000,.08,.25)},
 start(){[0,.25,.5].forEach(d=>tone(440,440,.12,.35,'square',d));tone(880,880,.4,.4,'square',.75)},
 over(){[523,392,330,262].forEach((f,i)=>tone(f,f,.3,.35,'triangle',i*.22))}};
return{unlock,play(n,a){if(ac&&S[n])try{S[n](a)}catch(e){}},get on(){return ac&&ac.state==='running'}}})();
