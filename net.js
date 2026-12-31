// WebSocket-like wrapper over WebRTC (PeerJS): no server of our own
const PRE='tvgungame-';
function tvNet(room){const conns=new Map(),peer=new Peer(PRE+room);
 const ws={readyState:1,send(s){const c=conns.get(JSON.parse(s).to);if(c&&c.open)c.send(s)}};
 const emit=m=>ws.onmessage&&ws.onmessage({data:JSON.stringify(m)});
 peer.on('connection',c=>{const id=c.metadata.id;
  c.on('open',()=>{conns.set(id,c);emit({id,t:'join'})});
  c.on('data',d=>{try{emit({...JSON.parse(d),id})}catch(e){}});
  c.on('close',()=>{if(conns.get(id)===c){conns.delete(id);emit({id,t:'leave'})}})});
 peer.on('disconnected',()=>peer.reconnect());return ws}
function padNet(room,id){const peer=new Peer();let c,dead=false;
 const ws={readyState:0,send(s){c.send(s)}};
 const drop=()=>{if(dead)return;dead=true;ws.readyState=0;peer.destroy();ws.onclose&&ws.onclose()};
 peer.on('open',()=>{c=peer.connect(PRE+room,{metadata:{id},reliable:true});
  c.on('open',()=>{ws.readyState=1;ws.onopen&&ws.onopen()});
  c.on('data',d=>ws.onmessage&&ws.onmessage({data:d}));c.on('close',drop);c.on('error',drop)});
 peer.on('error',drop);setTimeout(()=>ws.readyState||drop(),10000);return ws}
