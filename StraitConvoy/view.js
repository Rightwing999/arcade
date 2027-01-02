// ---------- Drawing, input and panels ----------
const $=i=>document.getElementById(i),cv=$('c'),X=cv.getContext('2d');
let W=0,H=0,DPR=1;const cam={x:700,y:300,z:2};let ranges=false,cover=false,threat=false,thT=0,sel=null,ask=null,speed=1,mode='title',days=14,mute=false,uiT=0,last=0,acc=0,saveT=0,slow=false;
const RATES=[0,.5,2,6,20],parts=[],SAVE='strait-convoy-save';
const img=new Image();let mapOK=false;img.onload=()=>mapOK=true;img.src='map.jpg';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;clampCam()}
const minZ=()=>Math.max(W/MW,H/MH);
function clampCam(){cam.z=clamp(cam.z,minZ(),70);const a=W/2/cam.z,b=H/2/cam.z;cam.x=clamp(cam.x,a,MW-a);cam.y=clamp(cam.y,b,MH-b)}
addEventListener('resize',size);const topRO=new ResizeObserver(()=>{const h=$('top').offsetHeight;if(h)document.documentElement.style.setProperty('--th',h+8+'px')});topRO.observe($('top'));
const sx=x=>(x-cam.x)*cam.z+W/2,sy=y=>(y-cam.y)*cam.z+H/2,wx=x=>(x-W/2)/cam.z+cam.x,wy=y=>(y-H/2)/cam.z+cam.y;
const COL={US:'#f4f7f2',UK:'#a9d8ff',FR:'#a9d8ff',IL:'#a9d8ff',UAE:'#a9d8ff',KSA:'#a9d8ff',civ:'#e4a55a',IR:'#ff5a45',neu:'#d9d2bd'},UNK='#ffd83d';

// fine-grain texture so land and sea keep detail when zoomed in
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<65536;i++){const v=Math.random()*255|0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=16}g.putImageData(d,0,0);return c})();
const coastP=(()=>{const p=new Path2D();for(const c of MAPDATA.coast){p.moveTo(c[0],c[1]);for(let i=2;i<c.length;i+=2)p.lineTo(c[i],c[i+1]);p.closePath()}return p})();
const CITY=[[55.3,25.2,26],[54.4,24.42,20],[51.5,25.28,20],[50.58,26.22,14],[56.28,27.19,16],[58.4,23.58,18],[55.45,25.38,12],[50.1,26.4,22],[52.61,27.48,10],[56.35,25.13,9],[50.9,28.88,9],[56.73,24.35,8],[55.75,24.2,12],[52.73,24.1,8],[51.55,25.9,9]];

// ---------- Ship silhouettes, unit length pointing right ----------
const hull=(w,b,s)=>{X.beginPath();X.moveTo(.5,0);X.quadraticCurveTo(.5-b,-w,.5-b*1.7,-w);X.lineTo(-.5+s,-w);X.quadraticCurveTo(-.5,-w,-.5,-w*.6);X.lineTo(-.5,w*.6);X.quadraticCurveTo(-.5,w,-.5+s,w);X.lineTo(.5-b*1.7,w);X.quadraticCurveTo(.5-b,w,.5,0);X.closePath()};
const box=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x,y,w,h)};
function drawShip(cls,L,col,full){
 X.scale(L,L);X.lineWidth=1.1/L;X.strokeStyle='#07161d';const T=cls==='vlcc'||cls==='suez'||cls==='afra';
 if(T){hull(.09,.05,.04);X.fillStyle=full?'#9c3b25':'#c25a35';X.fill();X.stroke();box(-.3,-.012,.68,.024,'#e8dcc0');for(let i=0;i<6;i++)box(-.24+i*.1,-.07,.012,.14,'#5e2115');box(-.46,-.075,.1,.15,'#f3efe2');box(-.43,-.02,.04,.04,'#2a3b45');return}
 if(cls==='cvn'){X.beginPath();X.moveTo(.5,-.05);X.lineTo(.5,.05);X.lineTo(.2,.07);X.lineTo(.1,.115);X.lineTo(-.3,.115);X.lineTo(-.46,.08);X.lineTo(-.5,.05);X.lineTo(-.5,-.05);X.lineTo(-.4,-.11);X.lineTo(.1,-.125);X.lineTo(.22,-.06);X.closePath();X.fillStyle='#59656b';X.fill();X.stroke();X.strokeStyle='#f1f1e6';X.lineWidth=.007;X.beginPath();X.moveTo(-.48,.02);X.lineTo(.12,-.1);X.moveTo(.1,.02);X.lineTo(.47,.02);X.stroke();box(-.16,.07,.09,.04,'#aeb9bc');for(let i=0;i<6;i++)box(.0+i*.045,.05,.022,.02,'#c9d2d3');return}
 if(cls==='lha'){hull(.065,.02,.02);X.fillStyle='#5d696e';X.fill();X.stroke();box(-.45,-.03,.88,.006,'#f1f1e6');box(-.12,.03,.24,.03,'#aeb9bc');return}
 if(cls==='sub'){X.fillStyle='#2c3338';X.beginPath();X.ellipse(0,0,.5,.09,0,0,7);X.fill();X.strokeStyle=col;X.stroke();box(-.05,-.05,.16,.1,col);return}
 if(CLS[cls].small){hull(.16,.12,.08);X.fillStyle=col;X.fill();X.stroke();box(-.25,-.07,.22,.14,'#07161d');return}
 const w=cls==='lcs'?.12:cls==='wpc'||cls==='sand'?.1:.065;hull(w,.12,.05);X.fillStyle='#8f9ca1';X.fill();X.stroke();
 box(-.44,-w*.75,.16,w*1.5,'#5b686e');box(-.24,-w*.6,.4,w*1.2,'#c3ccce');box(-.05,-w*.8,.12,w*1.6,'#dfe5e4');box(-.17,-w*.3,.08,w*.6,'#3b474d');X.fillStyle='#5b686e';X.beginPath();X.arc(.29,0,w*.4,0,7);X.fill();box(.29,-.006,.09,.012,'#3b474d');box(.18,-w*.35,.05,w*.7,'#6d7a80')}
function drawPlane(ty,L,col){const c=AIR[ty];X.scale(L,L);X.fillStyle=col;X.strokeStyle='#07161d';X.lineWidth=1.1/L;X.beginPath();
 if(c.helo){X.ellipse(.08,0,.3,.1,0,0,7);X.rect(-.5,-.025,.4,.05);X.fill();X.stroke();X.lineWidth=1.4/L;X.strokeStyle=col;const a=reduce?.6:performance.now()/60;X.beginPath();for(const k of[0,1.57]){X.moveTo(.08+Math.cos(a+k)*.5,Math.sin(a+k)*.5);X.lineTo(.08-Math.cos(a+k)*.5,-Math.sin(a+k)*.5)}X.stroke();return}
 if(c.uav||c.aew){const w=c.aew?.5:.75;[[.5,0],[.4,-.05],[.08,-.06],[.02,-w],[-.08,-w],[-.08,-.05],[-.4,-.04],[-.48,-.2],[-.5,0]].forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));[[-.48,.2],[-.4,.04],[-.08,.05],[-.08,w],[.02,w],[.08,.06],[.4,.05]].forEach(p=>X.lineTo(...p));X.closePath();X.fill();X.stroke();if(c.aew){X.beginPath();X.arc(-.1,0,.2,0,7);X.fillStyle='#4c5a61';X.fill();X.stroke()}return}
 [[.55,0],[.25,-.07],[.1,-.1],[-.2,-.42],[-.32,-.42],[-.25,-.1],[-.45,-.24],[-.5,-.22],[-.45,0],[-.5,.22],[-.45,.24],[-.25,.1],[-.32,.42],[-.2,.42],[.1,.1],[.25,.07]].forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();X.fill();X.stroke()}
const shipPx=c=>Math.max(CLS[c].len/1000*cam.z,(CLS[c].small?10:c==='vlcc'||c==='suez'||c==='afra'?11:17)+CLS[c].len/333*25),airPx=c=>Math.max(AIR[c].len/1000*cam.z,AIR[c].helo?13:16);
const inV=(x,y,m=40)=>x>-m&&y>-m&&x<W+m&&y<H+m;
function lbl(t,x,y,s,c='#fff',a='center',w=600){X.font=`${w} ${s}px Barlow,sans-serif`;X.textAlign=a;X.lineJoin='round';X.lineWidth=3;X.strokeStyle='#07202cb0';X.strokeText(t,x,y);X.fillStyle=c;X.fillText(t,x,y)}
// one circle per weapon a ship carries, full or empty. Phalanx is left out on purpose: it only swipes at the last second.
// at = where the label goes: t top, b bottom, l left, r right
const armsOf=s=>{const c=CLS[s.cls],us=s.side==='US';return[
 {k:'sm',n:us?'SM-2 / SM-6':'Long-range missiles',r:WPN.sm.r,c:'#7dffc8',at:'tb'},{k:'es',n:us?'ESSM':'Short-range missiles',r:WPN.es.r,c:'#c8ff8a',at:'b'},
 {k:'gun',n:'Main gun',r:c.len>140?22:13,c:'#ffe08a',at:'l',d:[3,4]},{k:'ram',n:us&&c.mine?'SeaRAM':'RAM',r:WPN.ram.r,c:'#ffb37a',at:'r'}].filter(w=>c[w.k]>0).map(w=>({...w,left:s[w.k],off:s.fail?.k==='weapons'}))};
function drawArms(s){const x=sx(s.x),y=sy(s.y);for(const w of armsOf(s)){const dead=w.left<=0||w.off,q=w.r*cam.z,c=dead?'#b9b9b9':w.c,t=w.n+(w.off?', offline':w.left<=0?', empty':'');ring(s,w.r,c+(dead?'99':'dd'),dead?[2,7]:w.d||[]);
  if(w.at.includes('t'))lbl(t,x,y-q-6,13,c);if(w.at.includes('b'))lbl(t,x,y+q+15,13,c);if(w.at==='l')lbl(t,x-q-5,y+4,13,c,'right');if(w.at==='r')lbl(t,x+q+5,y+4,13,c,'left')}}
const ring=(o,r,c,dash=[])=>{X.setLineDash(dash);X.strokeStyle=c;X.lineWidth=1.5;X.beginPath();X.arc(sx(o.x),sy(o.y),r*cam.z,0,7);X.stroke();X.setLineDash([])};
// spotting (blue outline), identify (blue fill) and land-target search (amber) for every friendly unit. One path per layer, so overlaps don't stack up.
function drawRanges(){const E=lookouts(),lay=(i,fill,line,dash)=>{X.beginPath();for(const e of E)if(e[i]>0){const x=sx(e[0].x),y=sy(e[0].y),q=e[i]*cam.z;X.moveTo(x+q,y);X.arc(x,y,q,0,7)}if(fill){X.fillStyle=fill;X.fill()}X.strokeStyle=line;X.lineWidth=1.2;X.setLineDash(dash);X.stroke();X.setLineDash([])};
 X.beginPath();for(const u of[...G.ships.filter(isWar),...G.air])for(const R of u.cls?armsOf(u).filter(w=>w.k!=='gun'&&w.left>0&&!w.off).map(w=>w.r):u.aam?[60]:[]){const q=R*cam.z,x=sx(u.x),y=sy(u.y);X.moveTo(x+q,y);X.arc(x,y,q,0,7)}X.strokeStyle='#7dffc8a0';X.lineWidth=1.6;X.stroke();
 lay(1,null,'#a9d8ff70',[6,6]);lay(2,'#6fc3ff38','#8fd0ffcc',[]);lay(3,'#ffb0202e','#ffc45ccc',[3,4])}
// heat map of how dangerous each area is for a fighter, from the enemy air defences found so far
const thC=document.createElement('canvas');thC.width=RW;thC.height=RH;
function drawThreat(now){if(now-thT>900){thT=now;const m=mapRisk(),g=thC.getContext('2d'),d=g.createImageData(RW,RH);for(let i=0;i<m.length;i++){const v=m[i],o=i*4;if(v<.015)continue;const k=Math.min(1,v/.3);d.data[o]=255;d.data[o+1]=k<.35?214:k<.7?140:40;d.data[o+2]=k<.35?60:k<.7?30:30;d.data[o+3]=60+k*110}g.putImageData(d,0,0)}
 X.imageSmoothingEnabled=true;X.drawImage(thC,sx(0),sy(0),RW*RC*cam.z,RH*RC*cam.z);
 for(const q of G.sites)if(q.k==='radar'&&q.known)ring(q,130,'#ffffff70',[2,7])}
// every missile defence at once. Overlaps get stronger, so weak spots and gaps stand out.
function drawCover(){const S=shields();for(const p of[0,1])for(const c of S){const x=sx(c.x),y=sy(c.y),q=(p?c.low:c.max)*cam.z;if(!q||!inV(x,y,q))continue;X.beginPath();X.arc(x,y,q,0,7);if(c.th){X.fillStyle='#8f7bff14';X.fill();X.strokeStyle='#b9a8ff';X.lineWidth=2;X.setLineDash([14,7]);X.stroke();X.setLineDash([])}else if(p){X.fillStyle=c.pac?'#c9a2ff38':'#3dffa830';X.fill();X.strokeStyle=c.pac?'#d9bfff':'#7dffc8';X.lineWidth=1.8;X.stroke()}else{X.strokeStyle='#7dffc866';X.lineWidth=1.2;X.setLineDash([8,8]);X.stroke();X.setLineDash([])}}
 for(const c of S)for(const R of c.inner||[]){X.beginPath();X.arc(sx(c.x),sy(c.y),R*cam.z,0,7);X.strokeStyle=R===WPN.es.r?'#c8ff8a':'#ffb37a';X.lineWidth=1.4;X.stroke()}}
const nightA=()=>{const h=(G.t/60)%24;return h<5||h>19.5?1:h<7?(7-h)/2:h>17.5?(h-17.5)/2:0};
function draw(now){
 X.setTransform(DPR,0,0,DPR,0,0);X.fillStyle='#1f5c78';X.fillRect(0,0,W,H);const z=cam.z;
 if(mapOK)X.drawImage(img,sx(0),sy(0),MW*z,MH*z);
 if(z>5){X.save();X.globalAlpha=clamp((z-5)/8,0,.7);const p=X.createPattern(grain,'repeat');p.setTransform(new DOMMatrix([1.2,0,0,1.2,sx(0)%4096,sy(0)%4096]));X.fillStyle=p;X.fillRect(0,0,W,H);
  X.setTransform(DPR*z,0,0,DPR*z,DPR*sx(0),DPR*sy(0));X.strokeStyle='#f0e4c4';X.lineWidth=.08+1/z;X.stroke(coastP);X.restore()}
 const n=nightA();
 if(n>0){X.fillStyle=`rgba(4,14,34,${n*.5})`;X.fillRect(0,0,W,H);X.globalCompositeOperation='lighter';for(const[a,b,r]of CITY){const p=LL(a,b),x=sx(p.x),y=sy(p.y),R=r*z*.8;if(!inV(x,y,R))continue;const g=X.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(255,196,110,${n*.6})`);g.addColorStop(1,'rgba(255,170,80,0)');X.fillStyle=g;X.fillRect(x-R,y-R,R*2,R*2)}X.globalCompositeOperation='source-over'}
 if(threat&&mode==='play')drawThreat(now);
 if(cover&&mode==='play')drawCover();
 if(ranges&&mode==='play')drawRanges();
 // shipping lanes
 X.lineWidth=2;for(const L of[LANE_IN,LANE_OUT]){X.strokeStyle='#ff9ccb80';X.setLineDash([10,8]);X.beginPath();L.forEach((p,i)=>i?X.lineTo(sx(p.x),sy(p.y)):X.moveTo(sx(p.x),sy(p.y)));X.stroke()}X.setLineDash([]);
 for(const[t,a,b,k]of PLACES){const p=LL(a,b),x=sx(p.x),y=sy(p.y);if(!inV(x,y,120)||(k===0&&(z<2.6||mode==='title')))continue;if(k===0){X.fillStyle='#fff';X.fillRect(x-2,y-2,4,4);lbl(t,x,y-7,13,'#fff')}else lbl(t,x,y,k===2?clamp(9*z,14,30):clamp(7*z,13,24),k>=3?'#c5e8ef':'#fff6dd','center',k===2?700:600)}
 if(mode==='title'){drawUnits(now,true);return}
 for(const t of TERMINALS){const x=sx(t.x),y=sy(t.y);if(!inV(x,y))continue;X.fillStyle='#17262e';X.strokeStyle='#e4a55a';X.lineWidth=2;X.beginPath();X.arc(x,y,6,0,7);X.fill();X.stroke();if(z>1.6)lbl(t.n+' oil terminal',x,y+20,13,'#ffd9a3')}
 for(const t of PORTS){const x=sx(t.x),y=sy(t.y);if(!inV(x,y))continue;box2(x,y,6,'#f4efdd','#1f5c78');if(z>1.6)lbl(t.n+' port',x,y+20,13,'#dff0f5')}
 drawUnits(now,false)}
const box2=(x,y,r,f,s)=>{X.fillStyle=f;X.strokeStyle=s;X.lineWidth=2;X.fillRect(x-r,y-r,r*2,r*2);X.strokeRect(x-r,y-r,r*2,r*2)};
function drawUnits(now,title){const z=cam.z,S=byId(sel);
 for(const b of G.bases){const x=sx(b.x),y=sy(b.y);if(!inV(x,y)||title)continue;X.save();X.translate(x,y);X.rotate(-.6);box2(0,0,9,b.rwy<40?'#c22a1d':'#f4efdd','#17262e');X.fillStyle='#17262e';X.fillRect(-7,-2,14,4);X.restore();if(sel===b.id)selBox(x,y,14);lbl(b.name.replace(' Air Base',''),x,y+25,13)}
 if(!title)for(const q of G.sites){if(!q.known)continue;const x=sx(q.x),y=sy(q.y);if(!inV(x,y))continue;if(q.k==='gov'&&z<2.4&&sel!==q.id)continue;X.fillStyle=q.k==='gov'?'#7a4a86':q.use?'#a4521a':'#c22a1d';X.strokeStyle='#fff';X.lineWidth=1.5;X.beginPath();const r=q.k==='depot'?10:8;if(q.k==='sam'){X.arc(x,y,r,0,7)}else if(q.k==='radar'){X.arc(x,y,9,Math.PI*.95,Math.PI*2.05);X.lineTo(x+2,y+3);X.lineTo(x+5,y+9);X.lineTo(x-5,y+9);X.lineTo(x-2,y+3);X.closePath()}else if(q.k==='fact'){X.moveTo(x-11,y+8);X.lineTo(x-11,y-2);X.lineTo(x-5,y-7);X.lineTo(x-5,y-2);X.lineTo(x+1,y-7);X.lineTo(x+1,y-2);X.lineTo(x+6,y-2);X.lineTo(x+6,y-11);X.lineTo(x+11,y-11);X.lineTo(x+11,y+8);X.closePath()}else if(q.k==='supp'){X.rect(x-8,y-7,16,14)}else if(q.k==='gov'){X.moveTo(x-10,y-3);X.lineTo(x,y-10);X.lineTo(x+10,y-3);X.lineTo(x+10,y+8);X.lineTo(x-10,y+8);X.closePath()}else if(q.k==='depot'){X.moveTo(x-11,y+7);X.lineTo(x-11,y-5);X.lineTo(x,y-11);X.lineTo(x+11,y-5);X.lineTo(x+11,y+7);X.closePath()}else{X.moveTo(x,y-r);X.lineTo(x+r,y+r*.8);X.lineTo(x-r,y+r*.8);X.closePath()}X.fill();X.stroke();if(sel===q.id)selBox(x,y,14);if(q.dst){X.strokeStyle='#ffb020';X.lineWidth=2.5;X.setLineDash([4,4]);X.beginPath();const a=Math.atan2(q.dst.y-q.y,q.dst.x-q.x);X.moveTo(x+Math.cos(a)*12,y+Math.sin(a)*12);X.lineTo(x+Math.cos(a)*30,y+Math.sin(a)*30);X.stroke();X.setLineDash([])}if(q.k==='depot'){X.fillStyle='#fff';X.fillRect(x-4,y-3,8,10);if(z>2.6)lbl(q.name.split(',')[0],x,y+23,13,'#ffc9c2')}else if(q.k==='gov'){X.fillStyle='#fff';for(const d of[-6,-1.5,3])X.fillRect(x+d,y-1,3,7);if(z>6)lbl(q.name,x,y+23,13,'#e6cdee')}else if(q.use){if(z>2.6)lbl(q.name,x,y+23,13,'#ffd2b0')}else if(z>3)lbl(SITE[q.k].n+(q.dst?', moving':''),x,y+23,13,q.dst?'#ffd27a':'#ffc9c2');if(q.k==='sam'&&(z>1.8))ring(q,samR(q),'#ff5a4555',[4,6])}
 if(!title)for(const L of G.land){const x=sx(L.x),y=sy(L.y);if(!inV(x,y)||(L.w==='cr'&&z<3.2))continue;const bad=L.hp<35||!(L[L.w]>0);X.fillStyle=bad?'#8a5a55':L.w==='th'?'#5b49b8':L.w==='cr'?'#3c6a60':'#2b5f9e';X.strokeStyle='#fff';X.lineWidth=1.6;X.beginPath();X.moveTo(x-9,y-8);X.lineTo(x+9,y-8);X.lineTo(x+9,y+2);X.lineTo(x,y+10);X.lineTo(x-9,y+2);X.closePath();X.fill();X.stroke();X.beginPath();for(const d of L.w==='cr'?[0]:[-4,0,4]){X.moveTo(x+d-1.5,y+3);X.lineTo(x+d+1.5,y-5)}X.stroke();if(sel===L.id)selBox(x,y,15),ring(L,L.w==='pac'?38:WPN[L.w].r,'#b9d8ff',[6,5]);if(z>2.2)lbl({th:'THAAD',pac:'Patriot',nas:'NASAMS',cr:'C-RAM'}[L.w]+(L.dst?', moving':''),x,y+23,13,'#cfe3ff')}
 if(!title&&z>2)for(const c of G.civ){const x=sx(c.x),y=sy(c.y);if(!inV(x,y))continue;const col=c.side==='G'?(c.hp<60?'#ff8a78':'#d9f0e4'):'#d8cfb8';X.fillStyle='#17262ecc';X.beginPath();X.arc(x,y,8,0,7);X.fill();X.fillStyle=X.strokeStyle=col;X.lineWidth=1.6;X.beginPath();
  if(c.t==='airport'){X.moveTo(x,y-5);X.lineTo(x,y+5);X.moveTo(x-5,y+1);X.lineTo(x,y-1);X.lineTo(x+5,y+1);X.moveTo(x-2,y+5);X.lineTo(x+2,y+5);X.stroke()}
  else if(c.t==='water'){X.moveTo(x,y-5);X.quadraticCurveTo(x+6,y+3,x,y+4.5);X.quadraticCurveTo(x-6,y+3,x,y-5);X.fill()}
  else if(c.t==='refinery'){X.fillRect(x-4,y-1,3,5);X.fillRect(x,y-5,2,9);X.fillRect(x+3,y-2,2,6)}
  else{X.moveTo(x-5,y-1);X.lineTo(x,y-5);X.lineTo(x+5,y-1);X.fill();for(const d of[-3.6,-.8,2])X.fillRect(x+d,y,1.7,3);X.fillRect(x-5,y+3.4,10,1.4)}
  if(sel===c.id)selBox(x,y,13);if(z>7)lbl(c.name,x,y+22,13,col)}
 if(!title)for(const m of G.mines)if(m.seen){const x=sx(m.x),y=sy(m.y);X.fillStyle='#17262e';X.strokeStyle='#ff5a45';X.lineWidth=2;X.beginPath();for(let i=0;i<8;i++){const a=i*.785;X.moveTo(x+Math.cos(a)*4,y+Math.sin(a)*4);X.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8)}X.stroke();X.beginPath();X.arc(x,y,4.5,0,7);X.fill();X.stroke()}
 if(S&&!title){ // selection helpers
  if(S.path?.length&&NAVY[S.side]||isTank(S)&&S.path?.length){X.strokeStyle='#ffffffb0';X.setLineDash([5,5]);X.lineWidth=1.5;X.beginPath();X.moveTo(sx(S.x),sy(S.y));for(const p of S.path)X.lineTo(sx(p.x),sy(p.y));X.stroke();X.setLineDash([])}
  if(S.ord?.k==='patrol'&&S.ord.r)ring(S.ord,S.ord.r,'#ffffffaa',[7,5]);
  if(S.cls&&isWar(S))drawArms(S);
  {const e=lookouts().find(e=>e[0]===S);if(e){const R=(q,c,d,t)=>{if(!q)return;ring(S,q,c,d);lbl(t,sx(S.x),sy(S.y)-q*cam.z-5,13,c.slice(0,7))};R(e[1],'#a9d8ff99',[6,6],'Spotting');R(e[2],'#8fd0ffdd',[],'Identify');R(e[3],'#ffc45cdd',[3,4],'Finds launchers')}}
  if(S.ty){if(S.ord.x!==undefined){X.strokeStyle='#a9d8ffb0';X.setLineDash([5,5]);X.beginPath();X.moveTo(sx(S.x),sy(S.y));X.lineTo(sx(S.ord.x),sy(S.ord.y));X.stroke();X.setLineDash([])}}
  if(S.k&&SITE[S.k]?.r<400){ring(S,SITE[S.k].r,'#ff5a45bb');lbl('Its missile range',sx(S.x),sy(S.y)+SITE[S.k].r*cam.z+15,13,'#ffc9c2')}}
 for(const s of G.ships){const sm=CLS[s.cls].small;if(sm&&!s.seen&&!s.ided&&!title)continue;if(sm&&!s.seen&&!title)continue;const x=sx(s.x),y=sy(s.y);if(!inV(x,y))continue;const L=shipPx(s.cls),col=sm&&!s.ided?UNK:COL[s.side];
  if(s.mv&&L>12||s.path?.length&&sm){X.save();X.translate(x,y);X.rotate(s.h);const g=X.createLinearGradient(-L*.4,0,-L*2.1,0);g.addColorStop(0,'#ffffff80');g.addColorStop(1,'#ffffff00');X.fillStyle=g;X.beginPath();X.moveTo(-L*.3,-L*.05);X.lineTo(-L*2.1,-L*.28);X.lineTo(-L*2.1,L*.28);X.lineTo(-L*.3,L*.05);X.fill();X.restore()}
  if(sel===s.id)selBox(x,y,Math.max(14,L*.62));
  X.save();X.translate(x,y);X.rotate(s.h);drawShip(s.cls,L,col,s.full);X.restore();
  const c=CLS[s.cls];if(s.hp<c.hp*.97&&!sm){const w=Math.max(18,L*.7);X.fillStyle='#07161dcc';X.fillRect(x-w/2-1,y-L*.2-9,w+2,5);X.fillStyle=s.hp<c.hp*.35?'#ff5a45':'#8fe0b8';X.fillRect(x-w/2,y-L*.2-8,w*s.hp/c.hp,3)}
  if(s.hp<c.hp*.6&&!sm&&Math.random()<.2)parts.push({k:'smoke',x:s.x,y:s.y,t:now,l:2600});
  if(!title){const off=L*.2+15;if(sm&&!s.ided)lbl('?',x,y-8,14,UNK,'center',700);else if(isWar(s)&&(z>1.9||sel===s.id))lbl(s.name.replace(/^(USS|USCGC|HMS|FS|INS) /,''),x,y+off,13,COL[s.side]);else if(isTank(s)&&(z>4||sel===s.id))lbl(s.name+(s.full?' (loaded)':''),x,y+off,13,COL.civ);
   if(s.taken)lbl('Seized',x,y-L*.2-8,14,'#ff8a78','center',700);else if(s.fail)lbl(FAIL[s.fail.k],x,y-L*.2-12,13,'#ffd27a');
   if(isTank(s)&&s.held)lbl('Holding',x,y-L*.2-6,13,'#ffd9a3')}}
 for(const a of G.air){const x=sx(a.x),y=sy(a.y);if(!inV(x,y))continue;const L=airPx(a.ty);if(sel===a.id)selBox(x,y,15);X.save();X.translate(x,y);X.rotate(a.h);drawPlane(a.ty,L,COL[a.side]);X.restore();if(!title&&(z>4||sel===a.id))lbl(AIR[a.ty].n+(a.n>1?' ×'+a.n:''),x,y+22,13,COL[a.side])}
 if(title)return;
 for(const s of G.shots){if(G.t<s.t0)continue;const T=s.k==='thr'?G.thr.find(q=>q.id===s.tid):byId(s.tid);if(!T)continue;const f=clamp((G.t-s.t0)/(s.t1-s.t0),0,1),f0=Math.max(0,f-(s.w==='gun'?.25:.35)),P=q=>[sx(s.x+(T.x-s.x)*q),sy(s.y+(T.y-s.y)*q)];const a=P(f0),b=P(f);X.strokeStyle=s.w==='gun'?'#ffe9a0':s.w==='tl'||s.w==='bomb'||s.w==='hf'?'#ffffffcc':'#b9f5e0dd';X.lineWidth=s.w==='gun'?1.5:2;X.beginPath();X.moveTo(...a);X.lineTo(...b);X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(...b,2.2,0,7);X.fill()}
 for(const z of G.susp){const x=sx(z.x),y=sy(z.y);X.fillStyle='#ff5a4522';X.beginPath();X.arc(x,y,z.r*cam.z,0,7);X.fill();ring(z,z.r,'#ff8a78',[6,6]);if(z.r*cam.z>30)lbl('Drones launched near here',x,y,13,'#ffc9c2')}
 for(const o of G.orig){const x=sx(o.x),y=sy(o.y),k=reduce?.6:(now%1600)/1600;X.strokeStyle='#ffb020';X.globalAlpha=1-k*.8;X.lineWidth=2.5;X.beginPath();X.arc(x,y,9+k*16,0,7);X.stroke();X.globalAlpha=1;lbl('Launch',x,y-14,13,'#ffd27a','center',700)}
 for(const t of G.sats)if(t.until){const on=G.t>=t.from,x=sx(t.x),y=sy(t.y);X.fillStyle=on?'#ffb02018':'#ffb0200a';X.beginPath();X.arc(x,y,SATR*cam.z,0,7);X.fill();ring(t,SATR,'#ffc45c',on?[]:[6,6]);lbl(`Satellite ${t.id2}`+(on?`, ${((t.until-G.t)/60).toFixed(1)} h left`:', moving in'),x,y-SATR*cam.z-6,13,'#ffd99a')}
 if(ask?.sat&&ptr.x!==null){X.strokeStyle='#ffc45c';X.lineWidth=2;X.beginPath();X.arc(ptr.x,ptr.y,SATR*cam.z,0,7);X.stroke()}
 for(const q of G.req){const a=byId(q.ship),b=byId(q.tgt);if(!a||!b)continue;X.strokeStyle='#ffd83dcc';X.lineWidth=2;X.setLineDash([4,6]);X.beginPath();X.moveTo(sx(a.x),sy(a.y));X.lineTo(sx(b.x),sy(b.y));X.stroke();X.setLineDash([])}
 if(sel==='air'||ask?.pat||ask?.mv)for(const p of G.pats){const x=sx(p.x),y=sy(p.y);ring(p,p.role==='mine'?50:20,'#a9d8ff',[7,5]);lbl(ROLE[p.role].n,x,y+4,13,'#d5ecff')}
 for(const t of G.thr){if(t.wait>0||!t.ided||t.friend||!t.ok)continue;X.strokeStyle='#ff5a4566';X.lineWidth=1.5;X.setLineDash([3,5]);X.beginPath();X.moveTo(sx(t.ox),sy(t.oy));X.lineTo(sx(t.x),sy(t.y));X.stroke();X.setLineDash([]);if(sel===t.id)selBox(sx(t.x),sy(t.y),14)}
 for(const t of G.thr){if(t.wait>0)continue;const x=sx(t.x),y=sy(t.y),c=!t.ided?UNK:t.friend?COL.UAE:'#ff5a45';if(!inV(x,y))continue;X.save();X.translate(x,y);X.rotate(t.h);
  if(t.k==='torp'){const g=X.createLinearGradient(0,0,-46,0);g.addColorStop(0,'#ffffffd0');g.addColorStop(1,'#ffffff00');X.strokeStyle=g;X.lineWidth=5;X.beginPath();X.moveTo(0,0);X.lineTo(-46,0);X.stroke();X.fillStyle='#ff5a45';X.beginPath();X.ellipse(0,0,8,3,0,0,7);X.fill()}
  else if(t.k==='drone'){X.fillStyle=c;X.strokeStyle='#07161d';X.lineWidth=1;X.beginPath();X.moveTo(9,0);X.lineTo(-6,-7);X.lineTo(-4,0);X.lineTo(-6,7);X.closePath();X.fill();X.stroke()}
  else{const g=X.createLinearGradient(0,0,-44,0);g.addColorStop(0,'#ffd0a0');g.addColorStop(1,'#ff5a4500');X.strokeStyle=g;X.lineWidth=t.k==='bm'?5:3;X.beginPath();X.moveTo(0,0);X.lineTo(-44,0);X.stroke();X.fillStyle='#ff5a45';X.beginPath();X.moveTo(8,0);X.lineTo(-4,-4);X.lineTo(-4,4);X.fill()}X.restore();
  if(t.k!=='drone'){X.strokeStyle='#ff5a45aa';X.lineWidth=1.5;X.strokeRect(x-10,y-10,20,20)}else if(!t.ided)lbl('?',x,y-10,13,UNK,'center',700)}
 // effects
 while(FX.length){const f=FX.shift();if(f.k==='voice'){speak(f.v);continue}parts.push({...f,t:now,l:f.k==='sink'?2600:f.k==='hit'?1300:f.k==='launch'?900:700});boom(f.k,f)}
 if(parts.length>400)parts.splice(0,parts.length-400);
 for(let i=parts.length;i--;){const p=parts[i],k=(now-p.t)/p.l;if(k>=1){parts.splice(i,1);continue}const x=sx(p.x),y=sy(p.y);if(!inV(x,y))continue;X.globalAlpha=1-k;
  if(p.k==='smoke'){X.fillStyle='#23292c';X.globalAlpha=(1-k)*.45;X.beginPath();X.arc(x+k*16,y-k*24,3+k*9,0,7);X.fill()}
  else if(p.k==='launch'){X.fillStyle='#fff3d6';X.beginPath();X.arc(x,y,4+k*12,0,7);X.fill()}
  else if(p.k==='splash'){X.strokeStyle='#fff';X.lineWidth=2;X.beginPath();X.arc(x,y,3+k*12,0,7);X.stroke()}
  else{const r=p.k==='sink'?34:p.k==='hit'?22:13;X.fillStyle='#ff8a2a';X.beginPath();X.arc(x,y,r*Math.sqrt(k)+3,0,7);X.fill();X.fillStyle='#fff2c0';X.beginPath();X.arc(x,y,r*.55*(1-k)+1,0,7);X.fill();X.strokeStyle='#fff';X.lineWidth=2;X.beginPath();X.arc(x,y,r*1.5*k,0,7);X.stroke()}
  X.globalAlpha=1}
 if(ask&&ptr.x!==null&&!ask.note){const p={x:wx(ptr.x),y:wy(ptr.y)},ht=hitTest(ptr.x,ptr.y);ask.sk=ht&&ht.k;const q=pendRisk(ht&&SITE[ht.k]?ht:p);if(q){lbl(q.t,ptr.x,ptr.y-22,15,q.v>=.15?'#ff9a8c':q.v>=.05?'#ffd83d':'#b9f5d5','center',700)}}
 if(ask?.host){const h=byId(ask.host);if(h&&ptr.x!==null){X.strokeStyle='#ffffffb0';X.setLineDash([6,6]);X.lineWidth=2;X.beginPath();X.moveTo(sx(h.x),sy(h.y));X.lineTo(ptr.x,ptr.y);X.stroke();X.setLineDash([])}}
 // off-screen warning arrows
 for(const t of G.thr){if(t.friend||t.wait>0||t.k==='drone'&&!t.ided)continue;const x=sx(t.x),y=sy(t.y);if(inV(x,y,0))continue;const a=Math.atan2(y-H/2,x-W/2),px=clamp(x,W>820?236:16,W-20),py=clamp(y,78,H-(W>820?20:80));X.save();X.translate(px,py);X.rotate(a);X.fillStyle='#ff5a45';X.beginPath();X.moveTo(10,0);X.lineTo(-7,-8);X.lineTo(-7,8);X.fill();X.restore()}}
const selBox=(x,y,r)=>{X.strokeStyle='#fff';X.lineWidth=2;const q=r*.45;X.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){X.moveTo(x+a*r,y+b*(r-q));X.lineTo(x+a*r,y+b*r);X.lineTo(x+a*(r-q),y+b*r)}X.stroke()};

// ---------- Sound ----------
let AC=null,vBuf=null,vEnd=0,mus=null;const SND={music:1,voice:1,fx:1};try{Object.assign(SND,JSON.parse(localStorage.getItem('strait-convoy-sound')||'{}'))}catch{}
const saveSnd=()=>{try{localStorage.setItem('strait-convoy-sound',JSON.stringify(SND))}catch{}};
const vRaw=fetch('voice.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
function audioOn(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)()}catch{return}vRaw.then(b=>b&&AC.decodeAudioData(b.slice(0))).then(b=>vBuf=b||null).catch(()=>{});mus=Music(AC)}
function snd(f){if(mute||!SND.fx||!AC)return;try{f(AC,AC.currentTime)}catch{}}
// spoken warnings: one at a time, urgent lines jump the queue, and no line repeats too soon
const URG={missile:9,barrage:10,torpedo:10,ballistic:9,friendly:9,hijack:8,boarding:8,hit:7,assault:7,jackpot:8,failed:8,sunk:7,away:6,ransom:6,thit:6,warship:6,sub:6,boats:5,base:5,drones:4,low:3,unkair:3,unknown:2,mine:2};
const GAP={unknown:75,mine:40,drones:22,missile:16,boats:20,hit:10,thit:12,low:40,unkair:60,base:25};
const vq=[],vLast={};let vLog=[];
function speak(v){if(!VOICE[v]||mode!=='play')return;const n=performance.now()/1000;if(n-(vLast[v]??-1e9)<(GAP[v]||8)||vq.some(q=>q.v===v))return;vq.push({v,n});vq.sort((a,b)=>URG[b.v]-URG[a.v]);vq.length=Math.min(vq.length,3)}
function voiceTick(){if(!vq.length||!AC||!vBuf||mute||!SND.voice){if(mute||!SND.voice)vq.length=0;return}if(AC.currentTime<vEnd)return;const q=vq.shift(),n=performance.now()/1000;if(n-q.n>7)return;const[o,l]=VOICE[q.v];vLast[q.v]=n;vLog.push(q.v);
 const b=AC.createBufferSource(),g=AC.createGain();b.buffer=vBuf;g.gain.value=.95;b.connect(g).connect(AC.destination);b.start(0,o,l);vEnd=AC.currentTime+l+.25;mus?.duck(l)}
// original score, played live: slow pulse and pads at sea, drums and brass when weapons are in the air
function Music(a){const out=a.createGain(),lp=a.createBiquadFilter(),cmp=a.createDynamicsCompressor();out.gain.value=0;lp.type='lowpass';lp.frequency.value=5200;out.connect(lp).connect(cmp).connect(a.destination);
 const dl=a.createDelay(1),fb=a.createGain();dl.delayTime.value=.48;fb.gain.value=.36;dl.connect(fb).connect(dl);dl.connect(out);
 const nz=a.createBuffer(1,a.sampleRate*.5,a.sampleRate),nd=nz.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const hz=n=>440*2**((n-69)/12);let step=0,next=0,heat=0,goal=0;
 const tone=(ty,n,t,l,v,fc,at=.01,dst=out)=>{const o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type=ty;o.frequency.value=hz(n);f.type='lowpass';f.frequency.value=fc;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setValueAtTime(v,t+Math.max(at,l*.6));g.gain.linearRampToValueAtTime(0,t+l);o.connect(f).connect(g).connect(dst);o.start(t);o.stop(t+l+.02);return o};
 const drum=(t,f0,f1,l,v)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+l*.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(out);o.start(t);o.stop(t+l)};
 const hiss=(t,l,v,f)=>{const o=a.createBufferSource(),g=a.createGain(),q=a.createBiquadFilter();o.buffer=nz;q.type='highpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(q).connect(g).connect(out);o.start(t,Math.random()*.2,l)};
 const CH=[[38,[62,65,69]],[34,[62,65,70]],[41,[60,65,69]],[36,[60,64,67]],[38,[62,65,69]],[31,[62,67,70]],[34,[58,62,65]],[33,[61,64,69]]];
 const MEL=[[0,74],[6,72],[8,69],[16,70],[22,69],[24,65],[32,69],[40,72],[48,67],[54,69],[56,64],[64,74],[70,77],[72,76],[80,74],[88,70],[96,65],[104,69],[112,69],[118,68],[120,69]];
 const play=(i,t)=>{const bar=(i>>4)%8,s=i%16,[b,c]=CH[bar],q=60/heatBpm()/4;
  if(s===0){for(const n of c)for(const d of[-.06,.07])tone('sawtooth',n-12+d,t,q*16.5,.017,520+heat*900,q*3);tone('sine',b,t,q*15,.13,300,.3)}
  if(heat<.5){if(s%4===0)tone('triangle',b+12,t,q*2.4,.055,500);if(s===0||s===10)drum(t,72,40,.4,.2);if((i>>7)%2)for(const[p,n]of MEL)if(p===i%128)tone('triangle',n,t,q*5,.05,2400,.03,dl),tone('triangle',n,t,q*5,.045,2400,.03)}
  else{tone('sawtooth',b+(s%4===3?12:0),t,q*.8,.075,420+(s%4===0?700:0));if([0,3,6,10,12].includes(s))drum(t,120,46,.3,.42);if([4,12].includes(s)){hiss(t,.16,.13,1700);drum(t,210,110,.16,.16)}if(s%2===0)hiss(t,.04,.035,7000);
   if(bar%2===1&&s>=12)drum(t,170-s*4,70,.18,.2);if(s===0||s===6)for(const n of c)tone('sawtooth',n-12,t,q*(s?2.5:4),.032,1700,.02)}};
 const heatBpm=()=>heat>=.5?116:84;
 const run=()=>{if(a.state!=='running'||mute||!SND.music||document.hidden)return next=0;const n=a.currentTime;if(next<n)next=n+.06;while(next<n+.35){if(step%16===0)heat=goal;play(step++,next);next+=60/heatBpm()/4}};setInterval(run,90);
 return{set:(on,h)=>{goal=h;out.gain.setTargetAtTime(on&&!mute&&SND.music?.62:0,a.currentTime,.5)},duck:l=>{const t=a.currentTime;lp.frequency.setTargetAtTime(700,t,.05);lp.frequency.setTargetAtTime(5200,t+l,.3)},level:()=>[out.gain.value,step,heat]}}
let lastB=0;function boom(k,p){const v=k==='sink'?.35:k==='hit'?.22:k==='launch'?.07:k==='pop'?.09:0;if(!v||performance.now()-lastB<70)return;lastB=performance.now();snd((a,t)=>{const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*.6,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*(k==='launch'?4:7));n.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=k==='launch'?1500:k==='pop'?900:320;const g=a.createGain();g.gain.value=v*(inV(sx(p.x),sy(p.y),0)?1:.35);n.connect(f).connect(g).connect(a.destination);n.start(t)})}
const beep=()=>snd((a,t)=>[0,.16].forEach(o=>{const s=a.createOscillator(),g=a.createGain();s.type='square';s.frequency.value=720;g.gain.setValueAtTime(.04,t+o);g.gain.linearRampToValueAtTime(0,t+o+.11);s.connect(g).connect(a.destination);s.start(t+o);s.stop(t+o+.12)}));

// ---------- Panels ----------
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cache={};let down=false;const put=(id,h)=>{if(cache[id]!==h&&!down){cache[id]=h;$(id).innerHTML=h}};
const money=m=>m>=1000?'$'+(m/1000).toFixed(2)+'B':'$'+Math.round(m)+'M';
const btn=(a,t,c='',d='')=>`<button data-a="${a}" class="${c}" ${d}>${t}</button>`;
const bar=v=>`<i class="bar"><i class="${v<.25?'b':v<.5?'w':''}" style="width:${clamp(v*100,0,100)|0}%"></i></i>`;
const ordT=s=>{const o=s.ord,t=o.tgt&&byId(o.tgt);return s.fail&&o.k!=='port'?FAIL[s.fail.k]+', '+Math.ceil((s.fail.t-G.t)/60)+' h to fix':o.k==='patrol'?'On patrol':o.k==='escort'?'Escorting '+(t?t.name:''):o.k==='go'?'Closing on a contact':o.k==='port'?(s.path.length?'Going to '+PORTS[o.port].n:'Rearming, '+Math.ceil((840-(o.rt||0))/60)+' h left'):o.k==='leave'?'Heading home':s.path.length?'Under way':'On station'};
function ui(){if(!G||mode!=='play')return;const el=G.t-360,h=Math.floor(G.t/60)%24,m=Math.floor(G.t%60);
 $('cl').textContent=`Day ${Math.floor(el/1440)+1} of ${G.days}`;$('ck').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
 $('cfn').textContent=Math.round(G.conf)+'%';const ci=$('cfb').firstChild;ci.style.width=G.conf+'%';ci.style.background=G.conf<40?'var(--red)':'';
 $('oil').textContent=G.bbl.toFixed(1)+'M bbl';$('mis').textContent=Object.values(G.fired).reduce((a,b)=>a+b,0);$('cst').textContent=money(G.cost)+' / '+money(G.ecost);
 put('spd',['Pause','Slow','1×','3×','10×'].map((t,i)=>btn('sp'+i,t,speed===i?'on':'')).join('')+btn('hold',G.hold?'Release tankers':'Hold tankers','wide'+(G.hold?' hot':''))+btn('roe',G.roe==='tight'?'ID before firing':'Fire at unknowns','wide'+(G.roe==='tight'?'':' hot'))+btn('auto',G.auto?'Auto air: on':'Auto air: off','wide'+(G.auto?' on':''))+btn('strike',G.strike?'Auto strike: on':'Auto strike: off','wide'+(G.strike?' on':''))+btn('cov',cover?'Hide defences':'Missile defences','wide'+(cover?' on':''))+btn('thr',threat?'Hide enemy defences':'Enemy air defences','wide'+(threat?' on':''))+btn('rng',ranges?'Hide ranges':'Show ranges','wide'+(ranges?' on':''))+btn('tgt','Targets','wide'+(sel==='tgt'?' on':''))+btn('loss','Losses','wide'+(sel==='loss'?' on':''))+btn('snd',mute?'Sound: off':'Sound','wide'+(sel==='snd'?' on':''))+btn('menu','Menu'));
 const U=s=>btn('sel:'+s.id,`${esc(s.name.replace(/^(USS|USCGC) /,''))}<span${s.fail?' class="ff"':''}>${esc(CLS[s.cls].n+(s.side==='US'?'':' ('+({UK:'UK',FR:'France',IL:'Israel',UAE:'UAE',KSA:'Saudi'}[s.side])+')'))}<br>${s.fail?FAIL[s.fail.k]:esc(ordT(s))}</span>${bar(s.air?s.hp/CLS[s.cls].hp:Math.min(s.hp/CLS[s.cls].hp,lowAmmo(s)))}`,'u'+(sel===s.id?' on':''));
 const RANK=['cvn','lha','cg','ddg','t45','fremm','saar','bay','lcs','sand','wpc'],byRank=(a,b)=>RANK.indexOf(a.cls)-RANK.indexOf(b.cls)||a.id-b.id;
 const us=G.ships.filter(s=>s.side==='US').sort(byRank),al=G.ships.filter(s=>isWar(s)&&s.side!=='US').sort(byRank);
 put('fleet',btn('air',`Air operations<span>${G.air.filter(a=>a.side==='US').length} up, ${G.pats.length} standing patrol${G.pats.length===1?'':'s'}</span>`,'u airb'+(sel==='air'?' on':''))+'<h3>US ships</h3>'+us.map(U).join('')+'<h3>Air bases</h3>'+G.bases.map(b=>btn('sel:'+b.id,`${b.name.replace(' Air Base','')}<span>Runway ${Math.round(b.rwy)}%</span>${bar(b.rwy/100)}`,'u'+(sel===b.id?' on':''))).join('')+'<h3>Land defences</h3>'+G.land.filter(L=>L.w!=='cr').map(L=>btn('sel:'+L.id,`${esc(L.name.split(', ')[1])}<span>${{th:'THAAD',pac:'Patriot',nas:'NASAMS'}[L.w]}${L.dst?', moving':L.hp<35?', under repair':''}</span>${bar(Math.min(L.hp/100,L[L.w]/LTYPE[L.w].max))}`,'u'+(sel===L.id?' on':''))).join('')+(G.air.length?'<h3>In the air</h3>'+G.air.filter(a=>a.side==='US').map(a=>btn('sel:'+a.id,`${AIR[a.ty].n}<span>${a.ord.k==='rtb'?'Returning':'Fuel for '+(a.fuel/60).toFixed(1)+' h'}</span>${bar(a.fuel/AIR[a.ty].end)}`,'u'+(sel===a.id?' on':''))).join(''):'')+'<h3>Allies</h3>'+al.map(U).join('')+G.due.map(d=>`<p style="margin:4px 2px">${esc(d.name)} arrives in ${Math.max(1,Math.round((d.t-G.t)/60))} h</p>`).join(''));
 const lt=t=>`${Math.floor((t-360)/1440)+1}/${String(Math.floor(t/60)%24).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
 put('log',G.log.slice(-14).reverse().map((l,i)=>`<div class="${l.c}" data-a="look:${l.x??''}:${l.y??''}"><time>${lt(l.t)}</time>${esc(l.m)}</div>`).join(''));
 const ap=['air','snd','loss','tgt'].includes(sel),s=ap?null:byId(sel);if(sel&&!s&&!ap)sel=null;$('sel').hidden=!s&&!ap;$('ui').classList.toggle('selopen',!!s||ap);if(s||ap)put('sel',btn('desel','×','x','aria-label="Close"')+(sel==='air'?airPanel():sel==='tgt'?targets():sel==='loss'?`<h2>Losses</h2>${lossT()}`:ap?sndPanel():panel(s)));
 put('req',G.req.slice(0,1).map(q=>{const a=byId(q.ship),b=byId(q.tgt);return a&&b?`<div><p><b>${esc(a.name)}</b> wants to leave its patrol to check ${contact(b)} ${Math.round(D(a,b))} km away.${G.req.length>1?` ${G.req.length-1} more waiting.`:''}</p>${btn('req:'+q.id+':1','Approve','hot')}${btn('req:'+q.id+':0','Stay')}${btn('look:'+b.x+':'+b.y,'Show')}</div>`:''}).join(''));$('req').hidden=!G.req.length;
 $('key').hidden=!ranges&&!cover&&!threat;$('key').className='hud'+(ranges?' kr':'')+(cover?' kc':'')+(threat?' kt':'');
 $('ask').hidden=!ask;if(ask)$('ask').firstElementChild.textContent=ask.msg}
const tog=(k,t)=>btn('sset:'+k,`${t}: ${SND[k]?'on':'off'}`,SND[k]?'on':'');
const sndPanel=()=>`<h2>Sound</h2><div class="row">${tog('music','Music')}</div><div class="row">${tog('voice','Voice warnings')}</div><div class="row">${tog('fx','Effects')}</div><div class="row">${btn('mute',mute?'Turn all sound on':'Turn all sound off')}</div>`;
const LIST=[['Scout drones',['mq9','mq4','rq4']],['Growler and radar planes',['ea18','e2','e3']],['Helicopters',['mh60','ah1','ah64']],['Fighters and strike',['f18','f35','f16','f22']]];
function airPanel(){return`<h2>Air operations</h2><div class="row">${btn('auto',G.auto?'Auto air support is on':'Auto air support is off',G.auto?'on':'')}</div><p>On: patrols stay up, fighters scramble at incoming drones, aircraft go and identify unknown contacts, and a scout drone looks for launch sites. Off: nothing launches unless you send it.</p><h3>Standing patrols</h3><p>${G.auto?'A fresh aircraft goes out before the last one runs low on fuel.':'Paused while auto air support is off.'}</p>`
 +G.pats.map(p=>`<div class="pat"><b>${ROLE[p.role].n}</b><span>${patState(p)}</span>${btn('patmv:'+p.id,'Move')}${btn('patrm:'+p.id,'Stop')}</div>`).join('')
 +(G.pats.length?'':`<div class="row">${btn('patstd','Start all six patrols','hot')}</div>`)
 +'<div class="row">'+Object.entries(ROLE).map(([k,r])=>btn('patadd:'+k,'+ '+r.n)).join('')+'</div>'
 +'<h3>Satellites</h3><p>A satellite watches one area. It spots ships and any launcher driving in the open, and nothing can shoot it down. It then needs as long again before its next task.</p>'
 +G.sats.map(t=>`<p><b>Satellite ${t.id2}:</b> ${t.until?(G.t<t.from?'moving into position':'watching for '+((t.until-G.t)/60).toFixed(1)+' h more'):G.t<t.ready?'ready in '+Math.ceil((t.ready-G.t)/60)+' h':'ready'}</p>`).join('')
 +`<div class="row">${[3,8,16].map(h=>btn('sat:'+h,`Watch ${h} h`,'',G.sats.some(t=>!t.until&&G.t>=t.ready)?'':'disabled')).join('')}</div>`
 +'<h3>Launch now</h3><p>Aircraft are reused. After a flight each one needs 2 to 4 hours, and some are always rotating through maintenance. Pick one, then click the map or an enemy site. The nearest base or ship sends it.</p>'
 +LIST.map(([t,a])=>`<h4>${t}</h4>`+a.map(k=>{const q=fleetPool(k);return`<button class="ac" data-a="any:${k}" ${q.r?'':'disabled'}>${AIR[k].n}<span>${AIR[k].s}<br>${poolT(q)}</span><b>${q.r}/${q.n}</b></button>`}).join('')).join('')}
const poolT=q=>[q.air?q.air+' flying':'',q.tur?q.tur+' refuelling':'',q.mx?q.mx+' in maintenance':''].filter(Boolean).join(', ')+(q.nx?`. Next in ${q.nx<60?Math.ceil(q.nx)+' min':Math.round(q.nx/60)+' h'}`:'');
const fleetPool=k=>{const o={r:0,air:0,tur:0,mx:0,n:0,nx:0};for(const h of hosts())if(h.air[k]){const q=pool(h,k);for(const f of['r','air','tur','mx','n'])o[f]+=q[f];if(q.nx&&(!o.nx||q.nx<o.nx))o.nx=q.nx}return o};
function lossT(){const L=G.loss,k=G.kills,sec=(t,o,none)=>`<h3>${t}</h3>`+(Object.keys(o).length?kv(o):`<p>${none}</p>`);const nm=c=>{const a=L.list.filter(q=>q.cat===c);return a.length?`<p>${a.map(q=>`${esc(q.n)} (${q.why}, day ${Math.floor((q.t-360)/1440)+1})`).join(', ')}</p>`:''};
 return sec('Military',L.mil,'None.')+nm('mil')+sec('Civilian',L.civ,'None.')+nm('civ')+sec('Enemy',{...L.foe,...(k.ascm?{'Anti-ship missiles stopped':k.ascm}:{}),...(k.drone?{'Drones stopped':k.drone}:{}),...(k.bm?{'Ballistic missiles stopped':k.bm}:{})},'None yet.')}
const paceT=()=>`<p><b>Iran's rebuilding speed:</b> missile launchers ${Math.round(pace('truck')*100)}%, drone launchers ${Math.round(pace('drone')*100)}%. Bomb factories and repair yards to slow it.</p>`;
const pc=v=>v<.01?'under 1%':Math.round(v*100)+'%',lvl=v=>v<.05?'Low':v<.15?'Medium':'High';
function strikeInfo(k,q){const b=flyer(q,[k]);return b?`<span>${q.k==='depot'?`Expected damage: ${Math.round(AIR[k].bomb*Math.min(AIR[k].fl,ready(b.h,k))*.82*((q.hard?12:34)+(q.intel>=90?12:0))/SITE.depot.hp*100)}%`:`Destroys it: ${pc(killOdds(k,q,Math.min(AIR[k].fl,ready(b.h,k))))}`}. Risk of a loss: ${pc(flyRisk(k,b.h,q))}</span>`:'<span>None ready</span>'}
// what the pending order risks at a point on the map
function pendRisk(p){if(!ask)return null;const ty=ask.any||(ask.host&&ask.ty)||(ask.pat&&ROLE[ask.pat].ty.find(t=>flyer(p,[t])));
 if(ty){const h=ask.host?byId(ask.host):flyer(p,[ty])?.h;if(!h)return{t:'None ready in range',v:0};const v=flyRisk(ty,h,p,ask.pat||!SITE[ask.sk]?60:3);return{t:`Risk of a loss: ${lvl(v)}, ${pc(v)}${ask.pat||!SITE[ask.sk]?' in the first hour':''}`,v}}
 if(ask.ship&&ask.need!=='escort'){const q=seaRisk(p);return{t:`Risk to ship: ${q.t}${q.n?`, ${q.n} known launcher${q.n>1?'s':''} in range`:''}`,v:q.n>2?.2:q.n?.1:0}}return null}
function targets(){const K=G.sites.filter(q=>q.known),B=K.filter(q=>q.k==='depot').sort((a,b)=>a.name.localeCompare(b.name)),I2=K.filter(q=>q.use),V=K.filter(q=>q.k==='gov'),O=K.filter(q=>q.k!=='depot'&&!q.use&&q.k!=='gov'),hi=G.sites.filter(q=>q.use&&!q.known).length,hid=G.sites.filter(q=>q.k==='depot'&&!q.known).length;
 const row=q=>`<button class="ac" data-a="pick:${q.id}">${esc(q.k==='depot'?q.name:q.name===SITE[q.k].n?SITE[q.k].n+' '+where(q):q.name)}<span>${q.k==='depot'?`Intel ${Math.round(q.intel||0)}%`+(q.intel>=40?', '+{n:'naval',m:'missiles',d:'drones',h:'headquarters'}[q.role]:'')+(q.intel>=60?', condition '+Math.round(q.hp/5)+'%':''):q.dst?'Moving':q.k==='truck'?(q.st==='fire'?'Ready to fire':'Hiding'):'Condition '+Math.round(q.hp/SITE[q.k].hp*100)+'%'}</span></button>`;
 return`<h2>Targets</h2><p>Click one to spy on it or attack it.</p><h3>Bases</h3>${B.map(row).join('')||'<p>None known.</p>'}<p>${hid?`At least ${hid>4?'five':hid>1?'two':'one'} more ${hid===1?'base is':'bases are'} hidden. Scout drones and satellites can find them.`:'Every base has been found.'}</p>${paceT()}<h3>Factories and support</h3>${I2.map(row).join('')||'<p>None found yet.</p>'}${hi?'<p>There are more to find. They are inland, so send scout drones or satellites.</p>':''}<h3>Government buildings</h3>${V.map(row).join('')||'<p>All destroyed.</p>'}<h3>Launchers and air defences</h3>${O.map(row).join('')||'<p>None found yet.</p>'}`}
function basePanel(s){const I=s.intel||0,sm=G.sites.filter(q=>q.k==='sam'&&q.known&&D(q,s)<75).length,tr=G.sites.filter(q=>q.k==='truck'&&D(q,s)<45).length,pr=k=>{const b=flyer(s,[k]);return b?flyRisk(k,b.h,s):0};
 const all=1-(1-pr('f35'))*(1-pr('f18'))*(1-pr('f16'));
 return`<h2>${esc(s.name)}</h2><p>${I>=40?ROLES[s.role]:'Purpose not confirmed. Spy on it to learn more.'}</p><p>Intel ${Math.round(I)}%</p>${bar(I/100)}`+kv({'Own air defences':I>=20?['','Light','Medium','Heavy'][s.def]:'Unknown','Known batteries covering it':sm,Condition:I>=60?Math.round(s.hp/SITE.depot.hp*100)+'%':'Unknown','Missile trucks nearby':I>=75?tr:'Unknown','Civilians close by':s.town?'Yes':'No','Radar cover':linked(s)?'Yes':'No',Bunkers:I>=40?(s.hard?'Yes, only a B-2 does full damage':'No'):'Unknown','Weak points found':I>=90?'Yes, bombs do more damage':'Not yet'})
  +`<div class="row">${btn('spyd','Send a scout drone')}${btn('spys','Watch by satellite, 8 h','',G.sats.some(t=>!t.until&&G.t>=t.ready)?'':'disabled')}</div><div class="row stk">${btn('pkg',`Send a full strike package<span>Growler, F-35s, F/A-18s and F-16s. Risk of a loss: ${pc(all)}, less with the Growler overhead</span>`,'hot')}</div>`}
function civPanel(s){return`<h2>${esc(s.name)}</h2><p>${CT[s.t]}. ${s.side==='G'?'Iran may attack it. Keep fighters, Patriots or a destroyer close.':'Civilian. It cannot be targeted.'}</p>`+(s.side==='G'?kv({Condition:Math.round(s.hp)+'%'})+`<p>${{airport:'Hits here kill civilians and shake confidence.',water:'Millions depend on it for drinking water.',refinery:'A hit delays tankers loading nearby.',gov:'A hit costs you the trust of Gulf allies.'}[s.t]}</p>`:'')}
function hangar(h){return Object.entries(h.air).filter(([k])=>k!=='raf'&&k!=='raid').map(([k,a])=>{const q=pool(h,k);return`<button class="ac" data-a="fly:${h.id}:${k}" ${q.r?'':'disabled'}>${AIR[k].n}<span>${poolT(q)}</span><b>${q.r}/${a.n}</b></button>`}).join('')}
const kv=o=>'<dl>'+Object.entries(o).filter(([,v])=>v!==null).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
function panel(s){
 if(s.ld){const c=LTYPE[s.w],q=WPN[s.w];return`<h2>${esc(s.name)}</h2><p>${esc(s.by)}. ${c.s}</p>`+kv({Interceptors:s.w==='cr'?null:s[s.w]+'/'+c.max,Rounds:s.w==='cr'?s[s.w]:null,Range:q.r+' km',Condition:Math.round(s.hp)+'%',Status:s.dst?'Moving, cannot fire':s.hp<35?'Under repair':s[s.w]>0?'Ready':'Out of missiles'})+(s.w==='cr'?'':`<div class="row">${btn('ldmv',s.by==='United States'?'Move it':'Ask to move it')}</div>`)}
 if(s.cv)return civPanel(s);
 if(THR[s.k]){const g=tgtOf(s),c=THR[s.k];return s.friend&&s.ided?`<h2>Friendly aircraft</h2><p>${NAVY[s.friend]}. Do not shoot.</p>`:!s.ided?'<h2>Unknown air contact</h2><p>Could be a drone or a friendly aircraft. Ships will fire once it is confirmed.</p>':`<h2>${c.n}</h2>`+kv({Target:g?esc(g.name):'Unknown','Launched from':s.ox===undefined?'Unknown':(s.ok?'':'around ')+where({x:s.ox,y:s.oy}),'Time to impact':Math.max(1,Math.round(s.d/c.spd))+' min'})}
 if(s.sec)return`<h2>${esc(s.name)}</h2><p>${s.c}. Pick an aircraft to launch. Numbers show how many are ready.</p>${hangar(s)}`+kv({Security:s.sec,Runway:Math.round(s.rwy)+'%'+(s.rwy<40?' (closed)':''),'C-RAM and base defence':Math.round(s.ad)+'%','Patriot missiles nearby':G.land.filter(L=>L.w==='pac'&&D(L,s)<40).reduce((a,L)=>a+L.pac,0)});
 if(s.ty){const c=AIR[s.ty];return`<h2>${c.n}${s.n>1?' ×'+s.n:''}</h2><p>${c.s}. ${s.ord.k==='rtb'?'Returning to base.':'Click the map to send it somewhere else.'}</p>`+kv({Fuel:(s.fuel/60).toFixed(1)+' h',AMRAAM:c.aam?s.aam:null,'Guided bombs':c.bomb?s.bomb:null,Hellfire:c.hf?s.hf:null})+(s.side==='US'&&s.ty!=='raid'&&!AIR[s.ty].heavy?`<div class="row">${s.pat?'':btn('keep','Keep a patrol here')}${btn('rtb','Return to base')}</div>`:'')}
 if(SITE[s.k]){const n=nearestShip(s,q=>q.side==='US'&&q.tl>0);return(s.k==='depot'?basePanel(s):`<h2>${esc(s.name)}</h2><p>Enemy ${SITE[s.k].n.toLowerCase()}${s.use?'. '+USE[s.use]+' Gone for good once destroyed.':s.k==='gov'?'. Destroying it makes Iran slower to organise attacks. It will also kill civilians, shake shipping confidence and cost you trust with every ally. If trust falls too low, they leave.':s.k==='coast'?'. Gone for good once destroyed.':''}${s.k==='radar'?'. It feeds every air defence battery within 130 km. Destroy it and they reach less far and miss more.':s.k==='sam'?(linked(s)?'. Linked to an early warning radar.':'. Cut off from radar, so it is much weaker.'):''}${s.dst?'. Driving at about 40 km/h, so it cannot fire.':s.k==='truck'?(s.st==='fire'?'. In a firing position, and it will drive off after it shoots.':'. Hiding.'):''}</p>`+kv({Condition:Math.round(s.hp/SITE[s.k].hp*100)+'%',Range:SITE[s.k].r?SITE[s.k].r+' km':null}))+`<div class="row stk">${['f35','f18','f16'].map(k=>btn('strike:'+k,'Send '+{f35:'F-35s',f18:'F/A-18s',f16:'F-16s'}[k]+strikeInfo(k,s),'',flyer(s,[k])?'':'disabled')).join('')}${btn('tlam',`2 Tomahawks<span>${n?n.tl+' left. No crew at risk. About 1 in 8 is shot down':'None in range'}</span>`,'',n?'':'disabled')}${btn('ally','Ask allies to strike')}${s.dst||s.k==='truck'?'':['b1','b2'].map(k=>{const w=G.off.nx[k]-G.t,on=G.off.req.find(z=>z.ty===k);return btn('bmr:'+k,`Request a ${AIR[k].n}<span>${on?(on.tgt===s.id?'On its way, about '+Math.ceil((on.t-G.t)/60)+' h':'Busy with another target'):w>0?'Available in '+Math.ceil(w/60)+' h':`${k==='b1'?'24 heavy bombs, 6 to 9 h away':'Breaks bunkers, 8 to 13 h away'}. Risk of a loss: ${pc(flyRisk(k,G.off,s))}`}</span>`,'',w>0||on?'disabled':'')}).join('')}</div><p>Risk counts only the air defences you have found. There may be more.</p>`}
 const c=CLS[s.cls];
 if(c.small){return s.ided?`<h2>${c.n}</h2><p>${s.side==='neu'?'Civilian. Leave it alone.':'Hostile. '+c.c+'.'}</p>`+(c.am?kv({[c.w==='torp'?'Torpedoes left':'Missiles left']:s.am}):'')+(s.side==='IR'?`<div class="row">${btn('fire','Open fire')}${c.arm?'':btn('sendcut','Send a cutter to board')}</div>`:''):`<h2>Unknown contact</h2><p>Risk to a ship going there: ${seaRisk(s).t.toLowerCase()}. Could be a fishing boat, a minelayer or an attack boat. ${s.path.length?'Moving at '+c.kn+' knots.':'Stopped.'}</p><div class="row">${btn('idship','Send nearest ship to look')}${btn('idair','Send aircraft to look')}${btn('fire','Fire without checking','hot')}</div>`}
 if(s.taken){const k=s.taken,out=G.air.some(a=>a.ty==='raid'&&a.ord.tgt===s.id),od=Math.round(raidOdds(s)*100),L=G.ships.find(q=>q.air?.raid),ok=G.teams>0&&L&&ready(L,'raid')>0&&!out;return`<h2>${esc(s.name)}</h2><p>Seized by Iran. ${s.path.length?'Being taken to port.':'Anchored under guard.'}</p>`+kv({'Crew aboard':k.crew,Ransom:'$'+k.ask+'M','Held for':Math.floor((G.t-k.at)/60)+' h','Raid success chance':od+'%','Teams ready':G.teams+' of 2'})+(out?'<p><b>The team is on its way.</b></p>':`<div class="row">${btn('raid','Send special ops','hot',ok?'':'disabled')}${btn('pay',`Pay $${k.ask}M ransom`)}</div>`)+'<p>A raid can cost lives, both crew and team. Odds are better at night, with a Growler overhead, and before the ship reaches port. Paying is safe for the crew but buys Iran more weapons. After six days Iran keeps the ship.</p>'}
 if(isTank(s))return`<h2>${esc(s.name)}</h2><p>${c.n} (${c.c}), ${c.len} m. ${s.ph==='in'?'Going to '+TERMINALS[s.term].n+' to load.':s.ph==='load'?'Loading, '+Math.ceil(s.lt/60)+' h left.':s.ph==='out'?'Loaded, heading out.':'Turned around.'}${s.fail?' Engine failure, '+Math.ceil((s.fail.t-G.t)/60)+' h to fix.':''}</p>`+kv({Hull:Math.round(s.hp/c.hp*100)+'%',Capacity:c.bbl+'M barrels',Escort:escorted(s)?'Yes':'None nearby'})+`<div class="row">${btn('esc','Send nearest free escort')}${btn('stop',s.stop||s.held?'Resume':'Stop here')}</div>`;
 const us=s.side==='US';let h=`<h2>${esc(s.name)}</h2><p>${c.n}, ${c.c}. ${us?'':NAVY[s.side]+'. '}${esc(ordT(s))}.</p>`;
 if(s.air)h+=hangar(s);
 h+=kv({Hull:Math.round(s.hp/c.hp*100)+'%',[us?'SM-2 / SM-6':'Long-range missiles']:c.sm?s.sm+'/'+c.sm:null,[us?'ESSM':'Short-range missiles']:c.es?s.es+'/'+c.es:null,'RAM / SeaRAM':c.ram?s.ram+'/'+c.ram:null,Tomahawk:c.tl?s.tl+'/'+c.tl:null,'Gun rounds':c.gun?s.gun:null,Phalanx:c.ciws?(us?c.ciws:null):null,Speed:c.kn+' knots',Trust:us?null:Math.round(G.trust[s.side])+'%'});
 const D0=s.ord.k==='leave';h+=us?`<div class="row">${btn('o:move','Move','',D0?'disabled':'')}${btn('o:escort','Escort')}${btn('o:hold','Stop')}</div>${c.big?'':`<div class="row">${btn('o:patrol','Patrol an area')}</div><div class="row">${btn('dev',G.dev==='ask'?'Leaving patrol: ask me first':'Leaving patrol: go without asking')}</div>`}<div class="row">${c.gun||c.ram?btn('rearm','Rearm at nearest port'):''}${!c.big&&!c.board&&!c.mine&&!D0?btn('swap',`Swap for fresh ship (${G.reserve})`,'',G.reserve?'':'disabled'):''}</div>`:`<div class="row">${btn('o:escort','Ask to escort a tanker')}${btn('o:move','Ask to move')}</div>`;
 return h}

// ---------- Orders ----------
function doOrder(s,p,hit){const us=s.side==='US',give=o=>us?orderShip(s,o):askAlly(s,o);
 if(s.ord.k==='leave')return;
 if(hit&&hit.cls){if(isTank(hit)||isWar(hit)&&hit!==s)return give({k:'escort',tgt:hit.id});if(CLS[hit.cls].small)return give({k:'go',tgt:hit.id})}
 if(us){const i=PORTS.findIndex(q=>Math.hypot(sx(q.x)-sx(p.x),sy(q.y)-sy(p.y))<18);if(i>=0)return orderShip(s,{k:'port',port:i})}
 if(isLand(p.x,p.y)&&!SEA[cell(p.x,p.y)]&&COAST[cell(p.x,p.y)]===0){const q=nearSea(p);if(D(q,p)>12)return note('Ships need open water. Click the sea.')}
 give({k:'move',x:p.x,y:p.y})}
let noteT;function note(m){const a={msg:m,note:1};ask=a;clearTimeout(noteT);noteT=setTimeout(()=>{if(ask===a)ask=null},2600)}
const bestFlyer=flyer;
function act(a){const[k,x,y]=a.split(':'),s=byId(sel);
 if(k==='start'){newGame(days);begin()}
 else if(k==='cont'){load()&&begin()}
 else if(k==='len'){days=+x;lens()}
 else if(k==='help')$('help').hidden=false;else if(k==='unhelp')$('help').hidden=true;
 else if(k==='again'){$('end').hidden=true;toTitle()}
 else if(k==='menu'){save();toTitle()}
 else if(/^sp\d/.test(k)){speed=+k[2];slow=false}
 else if(k==='hold'){G.hold=!G.hold;if(!G.hold)for(const t of G.ships)t.held=0;say(G.hold?'Tankers will wait at the hold points on each side of the strait.':'Tankers released.','say')}
 else if(k==='roe')G.roe=G.roe==='tight'?'free':'tight';
 else if(k==='sel'){const id=+x;if(sel===id||W>820){const o=byId(id);if(o&&sel===id){cam.x=o.x;cam.y=o.y;cam.z=Math.max(cam.z,3.4);clampCam()}}sel=id;ask=null;const o=byId(id);if(o&&!inV(sx(o.x),sy(o.y),-60)){cam.x=o.x;cam.y=o.y;clampCam()}}
 else if(k==='look'){if(x){cam.x=+x;cam.y=+y;cam.z=Math.max(cam.z,3);clampCam()}}
 else if(k==='req')answer(+x,y==='1');
 else if(k==='dev')G.dev=G.dev==='ask'?'auto':'ask';
 else if(k==='rng')ranges=!ranges;
 else if(k==='cov')cover=!cover;
 else if(k==='thr'){threat=!threat;thT=0}
 else if(k==='ldmv')ask={land:s.id,msg:'Click where to move it'};
 else if(k==='bmr')askBomber(x,s);
 else if(k==='strike'){G.strike=!G.strike;say(G.strike?'Auto strike on. Aircraft and Tomahawks will hit known launchers. Bases are left for you to order.':'Auto strike off. Aircraft already sent will finish.','say')}
 else if(k==='tgt'){sel=sel==='tgt'?null:'tgt';ask=null}
 else if(k==='pick'){sel=+x;const o=byId(+x);if(o){cam.x=o.x;cam.y=o.y;clampCam()}}
 else if(k==='loss'){sel=sel==='loss'?null:'loss';ask=null}
 else if(k==='snd'){sel=sel==='snd'?null:'snd';ask=null}
 else if(k==='sset'){SND[x]=SND[x]?0:1;saveSnd()}
 else if(k==='mute')mute=!mute;
 else if(k==='air'){sel=sel==='air'?null:'air';ask=null}
 else if(k==='auto'){G.auto=!G.auto;say(G.auto?'Auto air support on.':'Auto air support off. Aircraft already up will finish and come home.','say')}
 else if(k==='sat')ask={sat:+x,msg:'Click the area to watch for '+x+' hours'};
 else if(k==='any')ask={any:x,msg:`Click where the ${AIR[x].n} should go`};
 else if(k==='patadd')ask={pat:x,msg:`Click where to keep the ${ROLE[x].n.toLowerCase()}`};
 else if(k==='patmv')ask={mv:+x,msg:'Click the new patrol area'};
 else if(k==='patrm'){G.pats=G.pats.filter(p=>p.id!==+x);for(const a of G.air)if(a.pat===+x){a.pat=0;a.ord={k:'rtb'}}}
 else if(k==='patstd')for(const[r,a,b]of STD)addPat(r,LL(a,b));
 else if(k==='desel'){sel=null;ask=null}else if(k==='cancel')ask=null;
 else if(k==='fly')ask={host:+x,ty:y,msg:`Click where the ${AIR[y].n} should go`};
 else if(!s){}
 else if(k==='rtb'){s.ord={k:'rtb'};s.pat=0}
 else if(k==='keep'){const r=Object.keys(ROLE).find(r=>ROLE[r].ty.includes(s.ty)),o={id:nid(),role:r,x:s.ord.x??s.x,y:s.ord.y??s.y};G.pats.push(o);s.pat=o.id;note(ROLE[r].n+' will be kept here.')}
 else if(k==='o'){if(x==='hold')orderShip(s,{k:'hold'});else ask={ship:s.id,need:x,msg:x==='patrol'?'Click the middle of the patrol area':x==='move'?'Click where to go':'Click a tanker or ship to escort'}}
 else if(k==='raid'){if(!raid(s))note('No team or helicopters ready.')}
 else if(k==='pay')ransom(s);
 else if(k==='rearm'){const i=PORTS.map((p,i)=>[D(p,s),i]).sort((a,b)=>a[0]-b[0])[0][1];orderShip(s,{k:'port',port:i});say(`${s.name} is heading to ${PORTS[i].n} to rearm.`,'',s)}
 else if(k==='swap')swap(s);
 else if(k==='esc'){const w=nearestShip(s,q=>q.side==='US'&&!q.fail&&['cg','ddg'].includes(q.cls)&&q.ord.k!=='escort'&&q.ord.k!=='port'&&q.ord.k!=='leave');if(w){orderShip(w,{k:'escort',tgt:s.id});say(`${w.name} is moving to escort ${s.name}.`,'',w)}else note('No free destroyer or cruiser right now.')}
 else if(k==='stop'){if(s.stop||s.held){s.stop=0;s.go=1;s.held=0}else s.stop=1}
 else if(k==='idship'||k==='sendcut'){const w=nearestShip(s,q=>q.side==='US'&&(k==='sendcut'?q.cls==='wpc':['wpc','ddg','lcs'].includes(q.cls))&&q.ord.k!=='port'&&q.ord.k!=='leave'&&(k==='sendcut'||q.ord.k!=='escort'));if(w){orderShip(w,{k:'go',tgt:s.id});say(`${w.name} is going to ${k==='sendcut'?'board it':'take a look'}.`,'',w)}else note('No free ship for that.')}
 else if(k==='idair'){const b=bestFlyer(s,['mh60','ah1','f18','ah64']);if(b)launch(b.h,b.k,s,false,s);else note('No aircraft ready.')}
 else if(k==='fire'){const w=fireOn(s);note(w?`${w.name||AIR[w.ty].n} is opening fire.`:'Nothing armed is close enough. Send a ship or aircraft first.')}
 else if(k==='strike'){const b=bestFlyer(s,[x]);if(b)launch(b.h,b.k,s,false,s);else note(`No ${AIR[x].n} ready.`)}
 else if(k==='pkg'){if(!packageStrike(s))note('No aircraft are ready.')}
 else if(k==='spyd'){const b=flyer(s,ROLE.scout.ty);if(b){launch(b.h,b.k,s,false);note('Scout drone on its way.')}else note('No scout drone is ready.')}
 else if(k==='spys'){if(!taskSat(s,8))note('No satellite is free.')}
 else if(k==='tlam'){const w=nearestShip(s,q=>q.side==='US'&&q.tl>0);if(w){tomahawk(w,s);say(`${w.name} launched Tomahawks.`,'',w)}}
 else if(k==='ally'){const h=G.bases.find(b=>b.air.raf&&ready(b,'raf'));if(G.trust.FR<40)say('France has pulled back its jets.','say');else if(h){launch(h,'raf',s,true,s);say('France: Rafales are on their way to the target.','say',s)}else say('France: No Rafales are ready right now.','say')}
 ui()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){audioOn();act(b.dataset.a)}});
addEventListener('pointerdown',()=>{down=true;audioOn()},true);addEventListener('pointerup',()=>setTimeout(()=>down=false,60),true);addEventListener('pointercancel',()=>down=false,true);
function hitTest(px,py){let b=null,bd=1e9;const T=(o,r,pr=0)=>{const d=Math.hypot(sx(o.x)-px,sy(o.y)-py);if(d<r&&d-pr<bd){bd=d-pr;b=o}};
 for(const s of G.ships){if(CLS[s.cls].small&&!s.seen)continue;T(s,Math.max(17,shipPx(s.cls)*.55),isWar(s)?3:0)}for(const a of G.air)T(a,16);for(const t of G.thr)if(!(t.wait>0))T(t,15);for(const q of G.sites)if(q.known)T(q,17);for(const q of G.bases)T(q,18);for(const q of G.land)T(q,14);if(!b&&cam.z>2)for(const q of G.civ)T(q,13);return b}
function tap(px,py){if(mode!=='play')return;const p={x:wx(px),y:wy(py)},hit=hitTest(px,py),s=byId(sel);if(ask?.note)ask=null;
 if(ask){const site=hit&&(SITE[hit.k]||hit.cls&&CLS[hit.cls].small)?hit:null;ask.sk=hit&&hit.k;
  // risky flights need a second click
  if(ask.any||ask.host||ask.pat){const q=pendRisk(site||p);if(q&&q.v>=.15&&!(ask.ok&&Math.hypot(ask.ok.x-px,ask.ok.y-py)<40)){ask.ok={x:px,y:py};ask.msg=q.t+'. Click there again to send it anyway';ui();return}}
  if(ask.land){const L=byId(ask.land),m=L?moveLand(L,p):'';if(m)note(m);else ask=null;ui();return}
  if(ask.sat){if(!taskSat(p,ask.sat))note('No satellite is free.');else ask=null;ui();return}
  if(ask.any){const b=flyer(p,[ask.any]);if(!b)return note(`No ${AIR[ask.any].n} is ready and close enough.`);launch(b.h,b.k,site||p,false,site);ask=null}
  else if(ask.pat){addPat(ask.pat,p);ask=null}
  else if(ask.mv){const o=G.pats.find(q=>q.id===ask.mv);if(o){o.x=p.x;o.y=p.y;for(const a of G.air)if(a.pat===o.id&&a.ord.k==='patrol'){a.ord.x=p.x;a.ord.y=p.y}}ask=null}
  else if(ask.host){const h=byId(ask.host);if(h){const site=hit&&SITE[hit.k],ct=hit&&hit.cls&&CLS[hit.cls].small;const a=launch(h,ask.ty,site||ct?hit:p,false,site||ct?hit:null);if(!a)note('None ready.');else if(!ready(h,ask.ty))ask=null;else ask=null}}
  else{const w=byId(ask.ship);if(ask.need==='escort'&&!(hit?.cls&&(isTank(hit)||isWar(hit))))return note('That needs a tanker or friendly ship.');if(w&&ask.need==='patrol'){if(isLand(p.x,p.y))return note('Pick a spot at sea.');orderShip(w,{k:'patrol',x:p.x,y:p.y,r:22});say(`${w.name} is patrolling a new area.`,'',w)}else if(w)doOrder(w,p,hit);ask=null}ui();return}
 const own=s&&(s.cls&&s.side==='US'&&isWar(s)||s.ty&&s.ty!=='raid'&&!AIR[s.ty].heavy&&s.side==='US');
 if(own&&hit&&hit!==s&&(hit.cls&&(isTank(hit)||CLS[hit.cls].small)||SITE[hit.k])&&!s.air){ // order the selected unit onto it
  if(s.ty)s.pat=0,s.ord={k:'go',tgt:hit.id,x:hit.x,y:hit.y};else if(hit.cls)doOrder(s,p,hit);else sel=hit.id}
 else if(hit)sel=hit.id;
 else if(own&&s.ty){s.pat=0;s.ord={k:'patrol',...p};fx('splash',p.x,p.y)}
 else if(own){doOrder(s,p,null);fx('splash',p.x,p.y)}
 else sel=null;ui()}
const ptr={x:null,y:null},P=new Map();let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});cv.setPointerCapture(e.pointerId);moved=P.size>1?99:0;pinch=0});
cv.addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
 if(P.size===1){moved+=Math.abs(dx)+Math.abs(dy);if(moved>7){cam.x-=dx/cam.z;cam.y-=dy/cam.z}}
 else{const[a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/pinch);pinch=d;cam.x-=dx/2/cam.z;cam.y-=dy/2/cam.z}clampCam()});
const up=e=>{if(P.delete(e.pointerId)&&e.type==='pointerup'&&moved<=7&&!P.size&&e.button!==2)tap(e.clientX,e.clientY);if(!P.size)pinch=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(mode==='play'&&byId(sel))tap(e.clientX,e.clientY)});
function zoomAt(x,y,f){const a=wx(x),b=wy(y);cam.z=clamp(cam.z*f,minZ(),70);cam.x=a-(x-W/2)/cam.z;cam.y=b-(y-H/2)/cam.z;clampCam()}
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0014))},{passive:false});
let lastSp=2;addEventListener('keydown',e=>{if(mode!=='play'||e.ctrlKey||e.metaKey)return;const k=e.key;if(k===' '){e.preventDefault();if(speed){lastSp=speed;speed=0}else speed=lastSp}else if(k>='1'&&k<='4')speed=+k;else if(k==='Escape'){if(ask)ask=null;else sel=null}else if(k==='h'||k==='H')act('hold');else if(k==='a'||k==='A')act('air');else if(k==='r'||k==='R')act('rng');else if(k==='d'||k==='D')act('cov');else if(k==='e'||k==='E')act('thr');else if(k==='m'||k==='M')act('mute');else return;ui()});

// ---------- Save, screens, loop ----------
function save(){if(!G||G.over||mode!=='play')return;try{localStorage.setItem(SAVE,JSON.stringify(G))}catch{}}
function load(){try{const d=JSON.parse(localStorage.getItem(SAVE));if(d?.v===1){G=realNames(d);return true}}catch{}return false}
const hasSave=()=>{try{return!!localStorage.getItem(SAVE)}catch{return false}};
function lens(){$('lens').innerHTML=[[7,'Short, 7 days'],[14,'Standard, 14 days'],[30,'Full, 30 days']].map(([d,t])=>btn('len:'+d,t,days===d?'on':'')).join('')}
function begin(){mode='play';sel=null;ask=null;speed=2;acc=0;$('title').hidden=true;$('ui').hidden=false;$('spd').innerHTML||ui();const p=LL(56.1,26.05);cam.x=p.x;cam.y=p.y;cam.z=W>820?3.1:2.3;clampCam();for(const k in cache)delete cache[k];ui();size()}
function toTitle(){mode='title';$('ui').hidden=true;$('title').hidden=false;$('cont').hidden=!hasSave();newGame(14);const p=LL(56.05,26.1);cam.z=W>820?5.2:3.6;cam.x=p.x;cam.y=p.y+(W>820?0:18);clampCam()}
function ended(){mode='end';try{localStorage.removeItem(SAVE)}catch{}const k=G.kills;$('endc').innerHTML=`<h2>${G.over.win?'The strait stayed open':'The strait is closed'}</h2><p>${esc(G.over.why)}</p>`+kv({'Oil delivered':G.bbl.toFixed(1)+'M barrels','Tankers delivered':G.deliv,'Missiles fired':Object.values(G.fired).reduce((a,b)=>a+b,0),'Your weapons cost':money(G.cost),"Iran's weapons cost":money(G.ecost)})+lossT()+`<div class="row">${btn('again','Back to title','hot')}</div>`;$('end').hidden=false}
let wasHot=false;
function frame(now){const dt=Math.min(.1,(now-last)/1000||0);last=now;
 if(mode==='play'){const hot=G.thr.some(t=>!t.friend&&t.k!=='drone'&&!(t.wait>0));if(hot&&!wasHot)beep();if(hot&&!wasHot&&speed>1){slow=speed;speed=1}if(!hot&&wasHot&&slow){if(speed===1)speed=slow;slow=false}wasHot=hot;
  if($('help').hidden){acc+=dt*RATES[speed];const s=speed<=1?.05:.25;let n=0;while(acc>=s&&n++<16&&!G.over){step(s);acc-=s}if(n>16)acc=0}
  if(G.over)ended();if(now-saveT>8000){saveT=now;save()}}
 else if(mode==='title'&&!reduce){for(const s of G.ships)stepShip(s,dt*.7);for(const a of G.air){a.fuel=999;stepAir(a,dt*.3)}}
 voiceTick();mus?.set(!document.hidden,mode==='play'&&speed&&G.thr.some(t=>!t.friend&&t.ided&&!(t.wait>0))?1:0);
 draw(now);if(now-uiT>220){uiT=now;ui()}requestAnimationFrame(frame)}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>document.hidden&&save());
$('ver').textContent=VERSION;lens();size();toTitle();
window.claude?.hot?.snapshot?.(()=>mode==='play'&&!G.over?{G}:{});
const boot=d=>{if(d?.G?.v===1){G=realNames(d.G);begin();speed=0}};window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
requestAnimationFrame(frame);
