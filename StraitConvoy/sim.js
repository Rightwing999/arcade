// ---------- Simulation. No drawing in here, so it can also run headless for balance tests ----------
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(R()*a.length)];
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>v<a?a:v>b?b:v;
let G=null;                    // whole game state: plain data, so it saves as JSON
const FX=[];                   // visual events for the view: {k,x,y,t}
const vo=v=>FX.push({k:'voice',v,x:0,y:0}); // ask the view to speak a line
const fx=(k,x,y)=>{FX.push({k,x,y});if(FX.length>200)FX.shift()};

// ---------- Sea navigation ----------
const GW=MAPDATA.gw,GH=MAPDATA.gh,CS=MW/GW;
const LAND=(()=>{const b=atob(MAPDATA.land),o=new Uint8Array(GW*GH);for(let i=0;i<o.length;i++)o[i]=b.charCodeAt(i>>3)>>(7-(i&7))&1;return o})();
const cell=(x,y)=>clamp(y/CS|0,0,GH-1)*GW+clamp(x/CS|0,0,GW-1);
const isLand=(x,y)=>LAND[cell(x,y)]===1;
const COAST=(()=>{ // cells to nearest land, capped
 const o=new Uint8Array(GW*GH).fill(20);let q=[];for(let i=0;i<o.length;i++)if(LAND[i]){o[i]=0;q.push(i)}
 for(let d=1;d<20;d++){const n=[];for(const i of q){const x=i%GW,y=i/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=GW||v>=GH)continue;const j=v*GW+u;if(o[j]>d){o[j]=d;n.push(j)}}}q=n}
 return o})();
// main sea, so boats never get a target in a landlocked pocket
const SEA=(()=>{const o=new Uint8Array(GW*GH),s=cell(LL(56.5,26.5).x,LL(56.5,26.5).y),q=[s];o[s]=1;while(q.length){const i=q.pop(),x=i%GW,y=i/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u<0||v<0||u>=GW||v>=GH)continue;const j=v*GW+u;if(!o[j]&&!LAND[j]){o[j]=1;q.push(j)}}}return o})();
function nearSea(p){let c=cell(p.x,p.y);if(SEA[c])return{x:clamp(p.x,1,MW-1),y:clamp(p.y,1,MH-1)};
 const cx=c%GW,cy=c/GW|0;for(let r=1;r<60;r++){let b=null,bd=1e9;for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(Math.max(Math.abs(x-cx),Math.abs(y-cy))!==r||x<0||y<0||x>=GW||y>=GH||!SEA[y*GW+x])continue;const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;b={x:(x+.5)*CS,y:(y+.5)*CS}}}if(b)return b}return{x:p.x,y:p.y}}
function clear(a,b,m){const n=Math.ceil(D(a,b)/(CS*.6));for(let i=0;i<=n;i++){const c=cell(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n);if(COAST[c]<m)return false}return true}
const gS=new Float32Array(GW*GH),from=new Int32Array(GW*GH);
function route(a,b){a=nearSea(a);b=nearSea(b);if(clear(a,b,2))return[b];
 const s=cell(a.x,a.y),e=cell(b.x,b.y),ex=e%GW,ey=e/GW|0;gS.fill(1e9);gS[s]=0;from[s]=-1;
 const H=[[0,s]];const push=(k,v)=>{let i=H.length;H.push([k,v]);while(i){const p=i-1>>1;if(H[p][0]<=k)break;H[i]=H[p];i=p}H[i]=[k,v]};
 const pop=()=>{const t=H[0],l=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=l[0])break;H[i]=H[c];i=c}H[i]=l}return t};
 while(H.length){const[,i]=pop();if(i===e)break;const x=i%GW,y=i/GW|0;
  for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){if(!p&&!q)continue;const u=x+p,v=y+q;if(u<0||v<0||u>=GW||v>=GH)continue;const j=v*GW+u;if(!SEA[j])continue;
   const c=gS[i]+(p&&q?1.414:1)*(COAST[j]<2?4:COAST[j]<4?1.4:1);if(c<gS[j]-1e-4){gS[j]=c;from[j]=i;push(c+Math.hypot(u-ex,v-ey),j)}}}
 if(gS[e]>1e8)return[b];const P=[];for(let i=e;i!==-1;i=from[i])P.push({x:(i%GW+.5)*CS,y:((i/GW|0)+.5)*CS});P.reverse();P[P.length-1]=b;
 const o=[];let c=a,k=0;while(k<P.length-1){let j=Math.min(P.length-1,k+60);while(j>k+1&&!clear(c,P[j],2)&&!(j<k+3))j--;o.push(P[j]);c=P[j];k=j}return o.length?o:[b]}
const isIran=(x,y)=>{if(!isLand(x,y))return false;const lo=L0+x/KX,la=B1-y/KY;return la>(lo<51?27.6:lo<52.5?27.2:lo<54.9?26.3:lo<56.4?26.45:lo<56.65?26.65:25.2)};

// ---------- Setup ----------
const nid=()=>++G.nid;
function mkShip(cls,side,name,p,o={}){const c=CLS[cls],s={id:nid(),cls,side,name,x:p.x,y:p.y,h:o.h??-1.57,path:[],hp:c.hp,sm:c.sm||0,es:c.es||0,ram:c.ram||0,gun:c.gun||0,tl:c.tl||0,am:c.am||0,ord:{k:'hold'},cd:0,...o};G.ships.push(s);return s}
const mkHang=o=>Object.fromEntries(Object.entries(o).map(([k,n])=>[k,{n,air:0,tur:[],mx:null}]));
function mkSite(k,p,name){const s={id:nid(),k,name:name||SITE[k].n,x:p.x,y:p.y,hp:SITE[k].hp,known:0,cd:0};G.sites.push(s);return s}
function landSpot(near,a,b){for(let i=0;i<300;i++){const g=rnd(0,6.283),r=rnd(a,b),x=near.x+Math.cos(g)*r,y=near.y+Math.sin(g)*r;if(x>5&&y>5&&x<MW-5&&y<MH-5&&isIran(x,y)&&COAST[cell(x,y)]<14)return{x,y}}return{x:near.x,y:near.y}}
// a land spot between a and b km away whose distance from the sea is lo..hi km, reachable over land
function spot(q,a,b,lo,hi){for(let i=0;i<260;i++){const g=rnd(0,6.283),r=rnd(a,b),x=q.x+Math.cos(g)*r,y=q.y+Math.sin(g)*r;if(x<8||y<8||x>MW-8||y>MH-8||!isIran(x,y))continue;const c=COAST[cell(x,y)]*CS;if(c<lo||c>hi)continue;if([.2,.4,.6,.8].every(f=>isIran(q.x+(x-q.x)*f,q.y+(y-q.y)*f)))return{x,y}}return null}
function addBases(){for(const b of IRBASES){const q=mkSite('depot',LL(b.lo,b.la),b.n);Object.assign(q,{role:b.role,hard:b.hard||0,def:b.def,town:b.town||0,known:b.known?1:0,intel:b.known?20:0})}}
const basesOf=r=>G.sites.filter(s=>s.k==='depot'&&(s.role||'m')===r);
const share=r=>basesOf(r).length/IRBASES.filter(b=>b.role===r).length;
// where boats put to sea: the nearest surviving naval base
function boatBase(t){const b=basesOf('n');return b.length?nearSea(b.reduce((a,c)=>D(a,t)<D(c,t)?a:c)):null}
// ---------- Iran's production ----------
const alive=u=>G.sites.filter(q=>q.use===u).length/INDUSTRY.filter(q=>q[2]===u).length;
const govLeft=()=>G.sites.filter(q=>q.k==='gov').length/GOVB.length;
// share of full speed. A quarter always gets through from factories deeper inside the country, as long as a base is left to receive it.
const pace=k=>(k==='drone'?share('d'):share('m'))>0?.25+.5*alive(k==='drone'?'drone':'missile')+.25*alive('repair'):0;
function produce(){const day=(G.t-360)/1440,B=G.build,cnt=k=>G.sites.filter(s=>s.k===k).length;
 for(const[k,perDay,cap]of[['truck',3.6,15+Math.min(6,day/2|0)],['drone',1.8,5],['bm',.6,3]]){if(cnt(k)>=cap){B[k]=Math.min(B[k],.6);continue}B[k]+=perDay*pace(k)/1440;if(B[k]>=1){B[k]-=1;deliver(k)}}}
// ---------- Air defences around a target, felt on the attack run ----------
function runRisk(ty,q){const c=AIR[ty],j=G.air.some(e=>AIR[e.ty].jam&&D(e,q)<AIR[e.ty].jam);const base=q.k==='depot'?.042*(q.def||1)*(.35+.65*q.hp/SITE.depot.hp)*(q.intel>=60?.75:1)*(linked(q)?1:.65):q.k==='sam'?.06*samK(q):q.k==='radar'?.025:q.k==='coast'?.03:.012;return Math.min(.6,base*c.sig*(j?.45:1))}
function deliver(k){const d=pick(basesOf(k==='drone'?'d':'m'));if(!d)return;const q=mkSite(k,{x:d.x+rnd(-2,2),y:d.y+rnd(-2,2)});q.dst=spot(q,18,95,k==='sam'?5:20,k==='sam'?30:50)||null;if(k==='truck'){q.st='hide';q.mvAt=G.t+rnd(200,700)}}
function newGame(days){
 FX.length=0;
 G={v:1,civ:mkCiv(),land:[],off:mkOff(),loss:newLoss(),sats:newSats(),t:360,days,conf:62,bbl:0,deliv:0,nid:0,ships:[],air:[],thr:[],shots:[],sites:[],mines:[],bases:[],due:[],log:[],hold:false,roe:'tight',autoslow:true,reserve:4,
  fired:{},cost:0,ecost:0,kills:{ascm:0,drone:0,bm:0},lost:{ship:0,air:0,tanker:0,crew:0,team:0},trust:{UK:70,FR:70,IL:65,UAE:70,KSA:70},stock:{ascm:120,drone:320,bm:46,mine:60,boat:40,corv:3,sub:4},
  nAtk:480,nTank:0,nTraf:0,nMine:900,nBoat:760,nRadio:600,nDay:1440,nFriend:700,over:null,stats:{},pats:[],susp:[],orig:[],auto:true,strike:false,dev:'ask',req:[],teams:2,tdue:[],nShip:1500,nHij:1300,seized:0};
 // US
 mkShip('cvn','US','USS Abraham Lincoln',LL(58.25,24.6),{air:mkHang({f18:36,f35:10,ea18:5,e2:4,mh60:11})});
 mkShip('lha','US','USS Tripoli',LL(57.7,24.75),{air:mkHang({f35:6,ah1:7,mh60:4,raid:4})});
 mkShip('cg','US','USS Gettysburg',LL(57.95,24.8));
 mkShip('ddg','US','USS Spruance',LL(56.75,26.15));mkShip('ddg','US','USS Michael Murphy',LL(55.4,26.05));mkShip('ddg','US','USS Frank E. Petersen Jr.',LL(57.2,25.3));
 mkShip('lcs','US','USS Canberra',LL(56.4,26.42));mkShip('lcs','US','USS Santa Barbara',LL(54.9,25.75));
 mkShip('wpc','US','USCGC Charles Moulthrope',LL(56.3,26.35));mkShip('wpc','US','USCGC Robert Goldman',LL(55.2,25.7));
 // Allies
 mkShip('t45','UK','HMS Dragon',LL(56.9,25.6));mkShip('fremm','FR','FS Alsace',LL(54.5,25.4));mkShip('saar','IL','INS Magen',LL(57.5,25));
 mkShip('bay','UAE','Baynunah',LL(54.6,25));mkShip('sand','KSA','Al Jawf',LL(55.8,25.95));
 const B=(n,c,p,o)=>G.bases.push({id:nid(),name:n,c,x:p.x,y:p.y,sec:o.sec,rwy:100,ad:100,pac:o.pac,cram:o.cram,air:mkHang(o.air),hp:100});
 B('Al Udeid Air Base','Qatar',LL(51.315,25.117),{sec:'High',pac:48,cram:.6,air:{f16:12,f22:12,e3:2,rq4:2}});
 B('Al Dhafra Air Base','UAE',LL(54.548,24.248),{sec:'High',pac:40,cram:.6,air:{mq9:8,mq4:2,f16:12,ah64:8,raf:8}});
 B('Isa Air Base','Bahrain',LL(50.59,25.918),{sec:'Medium',pac:24,cram:.4,air:{f16:12,mh60:4,ea18:3}});
 // Iran
 const S=(k,lo,la,n)=>mkSite(k,LL(lo,la),n);
 S('coast',56.12,27.17,'Bandar Abbas battery');S('coast',55.92,26.8,'Qeshm battery');S('coast',57.02,26.75,'Kuhestak battery');S('coast',57.85,25.72,'Jask battery');S('coast',54.88,26.62,'Bandar Lengeh battery');S('coast',55.03,25.875,'Abu Musa battery');
 S('sam',56.35,27.28);S('sam',57.05,26.6);S('sam',54.0,26.95);S('sam',56.0,27.7);S('sam',55.6,26.75);S('sam',57.75,25.85);S('sam',52.75,27.6);S('sam',54.4,27.2);
 addBases();addLand();addIndustry();
 S('drone',55.4,27.45);S('drone',58.3,26.1);S('drone',53.1,27.55);S('bm',54.9,28.2);S('bm',56.8,28.1);S('bm',52.7,28.3);
 for(let i=0;i<16;i++){const c=pick([LL(56.4,27.15),LL(57.15,26.5),LL(55,26.85),LL(57.65,25.95),LL(53.9,26.98)]),f=i<6,q=mkSite('truck',spot(c,0,50,f?0:18,f?11:50)||landSpot(c,2,30));q.st=f?'fire':'hide';q.mvAt=G.t+(f?rnd(400,1100):rnd(60,900))}
 // traffic already under way
 for(const f of[.2,.45,.62,.8,.95])spawnTanker(f);
 for(let i=0;i<2;i++)spawnTanker(-1);
 for(let i=0;i<9;i++)spawnDhow('dhow');spawnDhow('spy');
 // US ships start on patrol around where they are
 for(const s of G.ships)if(s.side==='US'&&!CLS[s.cls].big)orderShip(s,{k:'patrol',x:s.x,y:s.y,r:CLS[s.cls].len>150?26:18});
 say('Commander, the strait is yours. Escort the tankers and find those launchers.','say');
// the standard patrols are already on station when you take command
 for(const[r,a,b]of STD){const p=addPat(r,LL(a,b)),q=G.air.find(a=>a.pat===p.id);if(q){q.x=p.x+rnd(-9,9);q.y=p.y+rnd(-9,9);q.fuel*=rnd(.6,.95)}}
}
// ---------- Losses, split into military, civilian and enemy ----------
const tally=(cat,k,n=1)=>{if(n>0)G.loss[cat][k]=(G.loss[cat][k]||0)+n};
const named=(cat,n,why,side)=>G.loss.list.push({cat,n,why,side,t:G.t});
const newLoss=()=>({mil:{},civ:{},foe:{},list:[]});
// ---------- Risk estimates, from the air defences you know about ----------
// air defence batteries lean on early warning radars: without one within 130 km they reach less far and miss more
const linked=q=>G.sites.some(z=>z.k==='radar'&&D(z,q)<130);
const samR=q=>q.net===0?45:75,samK=q=>q.net===0?.4:1;
const jamOn=q=>G.air.some(e=>AIR[e.ty].jam&&D(e,q)<AIR[e.ty].jam);
function samRate(ty,x,y,S){const c=AIR[ty];let a=0;for(const q of S){const R=c.helo?28:samR(q),d=Math.hypot(x-q.x,y-q.y);if(d<R)a+=.0036*c.sig*samK(q)*(q.jm?.2:1)*(1.3-d/75)}return a}
function flyRisk(ty,h,p,stay=3){const c=AIR[ty],S=G.sites.filter(q=>q.k==='sam'&&q.known&&!q.dst),v=c.spd/60,L=D(h,p),n=40;for(const q of S)q.jm=jamOn(q);let m=0;
 for(let i=0;i<n;i++){const f=(i+.5)/n;m+=2*samRate(ty,h.x+(p.x-h.x)*f,h.y+(p.y-h.y)*f,S)*L/v/n}m+=stay*samRate(ty,p.x,p.y,S);const k=c.fl;return 1-Math.exp(-m)*(p.k&&SITE[p.k]?(1-runRisk(ty,p))**k:1)}
// risk map for a fighter staying one hour, from known defences: 0..1 per cell
const RW=184,RH=111,RC=6,riskMap=new Float32Array(RW*RH);
function mapRisk(){const S=G.sites.filter(q=>q.k==='sam'&&q.known&&!q.dst),B=G.sites.filter(q=>q.k==='depot'&&q.known);for(const q of S)q.jm=jamOn(q);
 for(let y=0,i=0;y<RH;y++)for(let x=0;x<RW;x++,i++){const X=(x+.5)*RC,Y=(y+.5)*RC;let m=60*samRate('f18',X,Y,S);for(const b of B){const d=Math.hypot(X-b.x,Y-b.y);if(d<24)m+=runRisk('f18',b)*3*(1-d/30)}riskMap[i]=1-Math.exp(-m)}return riskMap}
// chance a strike by this many aircraft destroys the site outright
function killOdds(ty,q,n=AIR[ty].fl){if(AIR[ty].heavy)return 0;const c=AIR[ty],w=c.bomb?'bomb':'hf',N=(c[w]||0)*n,need=Math.ceil(q.hp/(w==='bomb'?34:30));let p=0,b=1;if(N<need)return 0;const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};for(let k=need;k<=N;k++)p+=C(N,k)*.82**k*.18**(N-k);return p}
// enemy launchers that can reach a point at sea
function seaRisk(p){const n=G.sites.filter(q=>q.known&&(q.k==='coast'||q.k==='truck')&&D(q,p)<SITE[q.k].r).length+G.ships.filter(s=>s.side==='IR'&&s.ided&&CLS[s.cls].arm&&D(s,p)<Math.max(CLS[s.cls].mr||0,CLS[s.cls].gr)+5).length;return{n,t:n===0?'Low':n<3?'Medium':'High'}}
function say(m,c='',p){G.log.push({t:G.t,m,c,x:p?.x,y:p?.y});if(G.log.length>80)G.log.shift()}
const conf=d=>{G.conf=clamp(G.conf+d,0,100)};
const byId=id=>id?G.ships.find(s=>s.id===id)||G.air.find(s=>s.id===id)||G.sites.find(s=>s.id===id)||G.bases.find(s=>s.id===id)||G.thr.find(s=>s.id===id)||G.civ.find(s=>s.id===id)||G.land.find(s=>s.id===id)||(G.off.id===id?G.off:null):null;
const isWar=s=>NAVY[s.side]&&!CLS[s.cls].small;
const isTank=s=>s.side==='civ';
const TNAMES=['Aurora','Meridian','Halcyon','Corsair','Pelican','Orchid','Sirius','Falcon','Coral','Monsoon','Zephyr','Juniper','Atlas','Cobalt','Lantern','Marlin','Saffron','Tempest','Vesper','Willow'];
const tname=()=>pick(['Gulf','Pacific','Nordic','Eastern','Blue','Royal','Silver','Crown'])+' '+pick(TNAMES);
function spawnTanker(f=0){
 const cls=pick(['vlcc','vlcc','suez','afra']),term=pick(TERMINALS);
 const s=mkShip(cls,'civ',tname(),LANE_IN[0],{term:TERMINALS.indexOf(term),ph:'in',warn:0});s.y+=rnd(-9,9);
 let p=[...LANE_IN.slice(1).map(q=>({x:q.x+rnd(-2,2),y:q.y+rnd(-1.5,1.5)}))];const tail=route(p[p.length-1],term);p=[...p,...tail];
 if(f===-1){s.ph='out';s.full=1;p=outPath(term);s.x=term.x;s.y=term.y;f=rnd(.15,.7)}
 let L=0,c=s;const seg=p.map(q=>{const d=D(c,q);c=q;L+=d;return d});let go=L*f;
 while(p.length>1&&go>seg[0]){go-=seg.shift();const q=p.shift();s.x=q.x;s.y=q.y}
 if(go>0&&seg[0]){const k=go/seg[0];s.x+=(p[0].x-s.x)*k;s.y+=(p[0].y-s.y)*k}
 s.path=p;s.h=Math.atan2(p[0].y-s.y,p[0].x-s.x);return s}
const outPath=t=>[...route(t,LANE_OUT[0]),...LANE_OUT.slice(1).map(q=>({x:q.x+rnd(-2,2),y:q.y+rnd(-1.5,1.5)}))];
const seaSpot=()=>nearSea(LL(rnd(54.2,57.4),rnd(25.3,26.75)));
function spawnDhow(cls){const s=mkShip(cls,cls==='dhow'?'neu':'IR',cls==='dhow'?'Fishing dhow':CLS[cls].n,seaSpot());s.ided=0;s.ord={k:'wander'};return s}
const IRPORTS=[LL(56.2,27.08),LL(55.5,26.62),LL(55.1,25.88),LL(57.0,26.8)];

// ---------- Player actions (the view calls these) ----------
const host=a=>byId(a.base);
function ready(h,ty){const a=h.air[ty],b=h.rwy!==undefined;if(b&&h.rwy<40&&!AIR[ty].helo)return 0;rotate(a,ty);return Math.max(0,a.n-a.air-a.tur.length-a.mx.length)}
// every aircraft is flying, turning around (refuel and rearm), in maintenance, or ready. When one leaves maintenance the next goes in.
function rotate(a,ty){const M=a.n-Math.floor(a.n*AIR[ty].rate);if(!a.mx)a.mx=Array.from({length:M},()=>G.t+rnd(1,26)*60);
 a.tur=a.tur.filter(t=>t>G.t);a.mx=a.mx.filter(t=>t>G.t);while(a.mx.length<M&&a.n-a.air-a.tur.length-a.mx.length>0)a.mx.push(G.t+rnd(9,28)*60)}
const pool=(h,ty)=>{const a=h.air[ty],r=ready(h,ty),nx=[...a.tur,...a.mx].sort((x,y)=>x-y)[0];return{r,air:a.air,tur:a.tur.length,mx:a.mx.length,n:a.n,nx:nx?nx-G.t:0}}
function launch(h,ty,p,quiet,tgt){const c=AIR[ty],n=Math.min(c.fl,ready(h,ty));if(!n)return null;h.air[ty].air+=n;
 const a={id:nid(),ty,side:ty==='raf'?'FR':'US',base:h.id,n,x:h.x,y:h.y,h:0,fuel:c.end,aam:(c.aam||0)*n,bomb:(c.bomb||0)*n,hf:(c.hf||0)*n,ord:{k:'patrol',x:p.x,y:p.y},cd:0};
 if(tgt)a.ord={k:'go',tgt:tgt.id,x:p.x,y:p.y};G.air.push(a);if(!quiet)say(`${n>1?n+' ':''}${c.n}${n>1?'s':''} launched from ${h.name}.`,'',a);return a}
// nearest ship or base that can fly one of these types there and still have time on station
const hosts=()=>[...G.ships.filter(s=>s.air&&s.side==='US'),...G.bases];
function flyer(p,tys){let b=null;for(const h of hosts())for(const k of tys)if(h.air[k]&&ready(h,k)){const c=AIR[k],t=D(h,p)/(c.spd/60);if(t>c.end*.36)continue;const w=t+tys.indexOf(k)*25;if(!b||w<b.w)b={h,k,t,w}}return b}
const ROLE={
 cap:{n:'Combat air patrol',s:'Fighters shoot down drones and missiles',ty:['f18','f16','f22','f35']},
 radar:{n:'Radar plane',s:'Spots missiles early for every ship',ty:['e2','e3']},
 scout:{n:'Scout drone',s:'Hunts for hidden launchers',ty:['mq9','mq4','rq4']},
 jam:{n:'Growler jamming',s:'Blinds enemy air defences',ty:['ea18']},
 mine:{n:'Mine-spotting helicopter',s:'Sweeps the shipping lanes',ty:['mh60']},
 gun:{n:'Gunship patrol',s:'Hunts attack boats and minelayers',ty:['ah1','ah64','mh60']}};
const STD=[['cap',56.35,25.9],['radar',56.95,25.5],['scout',56.1,26.9],['jam',56.35,26.25],['mine',56.3,26.4],['gun',55.6,25.95]];
const addPat=(role,p)=>{const o={id:nid(),role,x:p.x,y:p.y,next:0};G.pats.push(o);runPat(o);return o};
// automatic air support: scramble fighters at incoming raids and send a scout drone to where drones came from
function autoAir(){if(!G.auto)return;
 if(G.std){G.std=0;for(const[r,a,b]of STD)if(!G.pats.some(p=>p.role===r))addPat(r,LL(a,b))}
 const T=G.thr.filter(t=>t.ided&&!t.friend&&t.k==='drone');
 if(T.length>=2){const c=T[0],up=G.air.filter(a=>a.aam>0&&a.ord.k!=='rtb'),near=up.filter(a=>D(a,c)<70);
  if(!near.length){const idle=up.filter(a=>a.ord.k==='patrol'&&a.auto).sort((a,b)=>D(a,c)-D(b,c))[0];if(idle){idle.ord={k:'patrol',x:c.x,y:c.y}}
   else if(up.filter(a=>a.auto).length<2){const b=flyer(c,ROLE.cap.ty);if(b){const a=launch(b.h,b.k,c,true);if(a){a.auto=G.t;say(`${b.h.name} scrambled ${a.n>1?a.n+' ':''}${AIR[a.ty].n}${a.n>1?'s':''} at incoming drones.`,'',a)}}}}}
 else for(const a of G.air)if(a.auto&&!a.pat&&G.t-a.auto>150&&!AIR[a.ty].uav&&a.ord.k==='patrol')a.ord={k:'rtb'};
 const U=G.ships.filter(c=>CLS[c.cls].small&&c.seen&&(!c.ided||c.side==='IR'&&CLS[c.cls].arm)&&G.ships.some(q=>(isWar(q)||free(q))&&D(q,c)<(c.ided?70:32))&&![...G.ships,...G.air].some(q=>q.ord.k==='go'&&q.ord.tgt===c.id)).sort((a,b)=>(b.ided||0)-(a.ided||0));
 let nl=G.air.filter(a=>a.ord.k==='go'&&a.lk).length;for(const c of U){if(nl>=3)break;const big=c.cls==='corv'&&c.ided;
  const up=big?null:G.air.filter(a=>a.side==='US'&&a.ord.k==='patrol'&&AIR[a.ty].helo&&a.ty!=='raid'&&a.fuel>70&&D(a,c)<70).sort((a,b)=>D(a,c)-D(b,c))[0];
  if(up){up.ord={k:'go',tgt:c.id,x:c.x,y:c.y,back:{x:up.ord.x,y:up.ord.y}};up.lk=1;nl++;continue}
  const b=flyer(c,big?['f18','f35','f16']:CLS[c.cls].sub?['mh60']:['mh60','ah1','ah64']);if(b){const a=launch(b.h,b.k,c,true,c);if(a){a.lk=1;a.auto=G.t;nl++;say(`${b.h.name} sent ${a.n>1?a.n+' ':''}${AIR[a.ty].n}${a.n>1?'s':''} to ${c.ided?'attack a '+contact(c):'identify a contact'}.`,'',a)}}}
 const z=G.susp.find(z=>!z.sent);if(z&&G.air.filter(a=>a.auto&&AIR[a.ty].uav).length<1){const b=flyer(z,ROLE.scout.ty);if(b){z.sent=1;const a=launch(b.h,b.k,z,true);if(a){a.auto=G.t;say(`${AIR[a.ty].n} sent to look for the drone launch site ${where(z)}.`,'',a)}}}}
// auto strike: hit known launchers and depots, the ones about to move first. Off unless the player turns it on.
const SPRI={truck:0,coast:1,radar:2,bm:2,sam:3,drone:4,depot:5};
function autoStrike(){if(!G.strike||G.t<(G.stNext||0))return;const hit=new Set([...G.air.filter(a=>a.ord.k==='go').map(a=>a.ord.tgt),...G.shots.map(q=>q.tid)]);let up=G.air.filter(a=>a.st&&a.ord.k==='go').length;
 const Q=G.sites.filter(q=>q.known&&SPRI[q.k]<5&&!hit.has(q.id)).sort((a,b)=>SPRI[a.k]-SPRI[b.k]);
 for(const q of Q){if(up>=1)break;
  if(q.k==='truck'){const u=G.air.find(a=>a.hf>0&&a.ord.k==='patrol'&&AIR[a.ty].uav&&D(a,q)<60);if(u){u.ord={k:'go',tgt:q.id,x:q.x,y:q.y,back:{x:u.ord.x,y:u.ord.y}};u.st=1;up++;continue}
   const w=nearestShip(q,s=>s.side==='US'&&s.tl>8&&!s.fail&&!(s.tcd>G.t)&&D(s,q)<220);if(w){w.tcd=G.t+240;G.stNext=G.t+60;tomahawk(w,q);say(`${w.name} launched Tomahawks at a missile launcher ${where(q)}.`,'',q);continue}}
  const risky=G.sites.some(z=>z.k==='sam'&&D(z,q)<75),b=flyer(q,risky?['f35','f22']:['f16','f18','f35'])||flyer(q,['f35','f16','f18']);if(!b)continue;
  const a=launch(b.h,b.k,q,true,q);if(a){a.st=1;up++;G.stNext=G.t+80;say(`${b.h.name} sent ${a.n>1?a.n+' ':''}${AIR[a.ty].n}${a.n>1?'s':''} to strike the ${SITE[q.k].n.toLowerCase()} ${where(q)}.`,'',q)}}}
const SATR=48;
function taskSat(p,h){const t=G.sats.find(t=>!t.until&&G.t>=t.ready);if(!t)return false;t.x=p.x;t.y=p.y;t.from=G.t+rnd(20,50);t.until=t.from+h*60;t.h=h;say(`Satellite ${t.id2} will be watching the area ${where(p)} in ${Math.round(t.from-G.t)} minutes, for ${h} hours.`,'say',p);return true}
function satTick(){for(const t of G.sats)if(t.until&&G.t>t.until){t.until=0;t.ready=G.t+t.h*60;say(`Satellite ${t.id2} has finished its watch. It can be tasked again in ${t.h} hours.`,'',t)}}
const newSats=()=>[1,2].map(i=>({sat:1,id2:i,x:0,y:0,from:0,until:0,ready:0,h:0}));
// Growler first, then stealth jets, then bombers
// Central Command only risks a B-1B where the known air defences are thin. B-2s are few and take longer to turn round.
function askBomber(ty,q){const O=G.off,c=AIR[ty];if(O.req.some(z=>z.tgt===q.id))return say('Central Command: A bomber is already on its way to that target.','say',q);
 if(G.t<O.nx[ty])return say(`Central Command: No ${c.n} is available for another ${Math.ceil((O.nx[ty]-G.t)/60)} hours.`,'say',q);
 const v=flyRisk(ty,O,q);if(v>.2)return say(`Central Command: Denied. A ${Math.round(v*100)}% chance of losing the ${c.n} is too high. Take out radars and batteries near ${q.name} first, or put a Growler up.`,'bad',q);
 const h=ty==='b1'?rnd(5,8):rnd(7,12);O.nx[ty]=G.t+(ty==='b1'?30:54)*60;O.req.push({ty,tgt:q.id,t:G.t+h*60});say(`Central Command: Approved. A ${c.n} will reach the area in about ${Math.round(h+1)} hours to strike ${q.name}.`,'say',q)}
function bombers(){const O=G.off;O.req=O.req.filter(z=>{if(G.t<z.t)return true;const q=byId(z.tgt);if(!q||q.hp<=0){O.nx[z.ty]=G.t+360;say(`The ${AIR[z.ty].n} was turned back. Its target is gone.`,'');return false}
  O.air[z.ty].tur=[];O.air[z.ty].mx=[];const a=launch(O,z.ty,q,true,q);if(a)say(`${AIR[z.ty].n} is inbound to ${q.name}.`,'say',a);return false})}
function packageStrike(q){const o=[];for(const[tys,to]of[[['ea18'],0],[['f35','f22'],1],[['f18','f16'],1],[['f16','f18'],1]]){const b=flyer(q,tys);if(!b)continue;const a=launch(b.h,b.k,q,true,to?q:null);if(a){a.auto=G.t;o.push((a.n>1?a.n+' ':'')+AIR[a.ty].n+(a.n>1?'s':''))}}if(o.length)say(`Strike package for ${q.name}: ${o.join(', ')}.`,'say',q);return o.length}
function moveLand(L,p){if(!isLand(p.x,p.y)||isIran(p.x,p.y))return'Pick a spot on friendly land.';for(let i=1;i<20;i++)if(!isLand(L.x+(p.x-L.x)*i/20,L.y+(p.y-L.y)*i/20))return'There is no road there from its position.';L.dst={x:p.x,y:p.y};say(`${L.name} is packing up and moving. It cannot fire until it arrives in about ${Math.max(1,Math.round(D(L,p)/42))} hours.`,'',L);return''}
function patState(p){const m=G.air.filter(a=>a.pat===p.id&&a.ord.k!=='rtb');if(!m.length)return!G.auto?'Paused':p.wait?'Waiting for a ready aircraft':'Launching';return m.some(a=>D(a,p)<60)?'On station':'On the way'}
function runPat(p){const c=ROLE[p.role],m=G.air.filter(a=>a.pat===p.id&&a.ord.k!=='rtb');const b=flyer(p,c.ty);
 for(const a of m){const h=byId(a.base);if(h&&a.fuel-D(a,h)/(AIR[a.ty].spd/60)>(b?b.t:20)+30){p.wait=0;return}}
 if(!b){p.wait=1;return}const a=launch(b.h,b.k,p,true);if(a){a.pat=p.id;p.wait=0;say(`${ROLE[p.role].n}: ${a.n>1?a.n+' ':''}${AIR[a.ty].n}${a.n>1?'s':''} up from ${b.h.name}.`,'',a)}}
// ---------- Where things are, in words ----------
const REFS=[...PLACES.filter(p=>p[3]===0&&!['Dubai','Abu Dhabi','Doha','Manama','Muscat','Khasab','Sohar'].includes(p[0])).map(p=>({n:p[0],...LL(p[1],p[2])})),{n:'Lar',...LL(54.33,27.67)},{n:'Minab',...LL(57.08,27.13)},{n:'Bandar Lengeh',...LL(54.88,26.56)}];
function where(p){const q=REFS.reduce((a,b)=>D(a,p)<D(b,p)?a:b),d=D(q,p);if(d<8)return'near '+q.n;const a=Math.atan2(p.x-q.x,q.y-p.y),i=Math.round(a/(Math.PI/4)+8)%8;return`${Math.round(d/5)*5} km ${['north','northeast','east','southeast','south','southwest','west','northwest'][i]} of ${q.n}`}
// what launched and from where; a drone site nobody is watching only gives a rough area
let CUR=null;
function report(){const L=[],by=new Map();for(const c of CUR||[]){const k=c.k+c.q.id;by.has(k)?by.get(k).n++:by.set(k,{...c,n:1})}CUR=null;let at=null;
 for(const{k,q,n}of by.values()){const nm=`${n} ${THR[k].n.toLowerCase()}${n>1?'s':''}`;let pl;
  if(k==='drone'&&q.known!==1){const g=rnd(0,6.28),o=rnd(4,20),z={x:q.x+Math.cos(g)*o,y:q.y+Math.sin(g)*o,r:26,t:G.t};G.susp=G.susp.filter(e=>D(e,z)>30);G.susp.push(z);at||=z;pl='from somewhere '+where(z)}
  else{if(k==='bm')q.known=1;at={x:q.x,y:q.y};G.orig.push({x:q.x,y:q.y,t:G.t});pl=q.k==='coast'?'from the '+q.name:`from a ${SITE[q.k].n.toLowerCase()} ${where(q)}`}
  L.push(nm+' '+pl)}
 return{txt:L.join(', and '),at}}
function orderShip(s,o){if(o.k==='move'){s.path=route(s,o);s.ord={k:'move'}}
 else if(o.k==='port'){const p=PORTS[o.port];s.path=route(s,p);s.ord={k:'port',port:o.port}}
 else if(o.k==='hold'){s.path=[];s.ord={k:'hold'}}
 else if(o.k==='patrol'){s.path=[];s.ord={k:'patrol',x:o.x,y:o.y,r:o.r||22}}
 else{const b=s.ord.k==='patrol'?s.ord:s.ord.back;s.ord={...o};if(b)s.ord.back=b;s.path=[];s.re=0}}
const backTo=s=>orderShip(s,s.ord.back||{k:'hold'});
// leave the patrol to deal with something, then go back
function divert(s,t){const b=s.ord.k==='patrol'?s.ord:{k:'move',x:s.x,y:s.y};orderShip(s,{k:'go',tgt:t.id});s.ord.back=b;s.ord.t0=G.t}
const contact=t=>t.ided?CLS[t.cls].n.toLowerCase():'an unknown contact';
function patrols(){
 G.req=G.req.filter(q=>{const s=byId(q.ship),t=byId(q.tgt);return s&&t&&s.ord.k==='patrol'&&t.seen&&!(t.ided&&t.side==='neu')&&G.t-q.t<150});
 const C=G.ships.filter(c=>CLS[c.cls].small&&c.seen&&(!c.ided||c.side==='IR'));if(!C.length)return;
 const busy=new Set([...G.ships,...G.air].map(q=>q.ord.k==='go'?q.ord.tgt:0));
 for(const s of G.ships){const c=CLS[s.cls];if(s.side!=='US'||c.big||s.fail||s.hp<c.hp*.4||!['patrol','hold'].includes(s.ord.k)||s.path.length&&s.ord.k==='hold'||s.gun<20)continue;
  const p=s.ord.k==='patrol'?s.ord:{x:s.x,y:s.y,r:24};const can=t=>!(t.ided&&CLS[t.cls].arm&&c.len<100)&&!busy.has(t.id);
  const t=C.filter(t=>can(t)&&D(t,s)<95).sort((a,b)=>D(a,s)-D(b,s)-(a.ided?40:0)+(b.ided?40:0))[0];if(!t)continue;
  if(D(t,p)<=p.r+6){busy.add(t.id);divert(s,t)}
  else if(s.ord.k==='patrol'&&D(t,p)<p.r+45&&!G.req.some(q=>q.ship===s.id||q.tgt===t.id)&&!((s.no||{})[t.id])){
   if(G.dev==='auto'){busy.add(t.id);divert(s,t);say(`${s.name} left its patrol to check ${contact(t)}.`,'',s)}
   else{G.req.push({id:nid(),ship:s.id,tgt:t.id,t:G.t})}}}}
function answer(id,yes){const q=G.req.find(q=>q.id===id);if(!q)return;G.req=G.req.filter(x=>x!==q);const s=byId(q.ship),t=byId(q.tgt);if(!s||!t)return;if(yes){divert(s,t);say(`${s.name}: Leaving patrol. We'll return when it's done.`,'say',s)}else(s.no||={})[t.id]=1}
// ---------- Breakdowns ----------
const FAIL={engine:'Engine failure',weapons:'Weapons fault',radar:'Radar fault'};
function breakdowns(){for(const s of G.ships){if(s.fail){if(G.t>=s.fail.t){say(`${s.name}: ${FAIL[s.fail.k]} repaired.`,s.side==='civ'?'':'good',s);s.fail=null}continue}
  const w=isWar(s),t=isTank(s)&&s.ph!=='load'&&!s.taken;if(!(w||t)||s.ord.k==='port')continue;if(R()<(w?1/21000:1/30000)*(s.hp<CLS[s.cls].hp*.6?3:1)){const k=t?'engine':pick(['engine','weapons','radar']),h=rnd(3,13);s.fail={k,t:G.t+h*60};say(`${s.name}: ${FAIL[k]}. ${k==='engine'?(t?'Dead in the water':'Barely moving'):k==='weapons'?'Missiles offline':'Cannot track contacts'} for about ${Math.ceil(h)} hours.`,'bad',s)}}}
// ---------- Seized tankers, ransom and special operations ----------
const free=s=>isTank(s)&&!s.taken;
function seize(t){t.taken={at:G.t,crew:ri(21,25),ask:Math.round(rnd(18,55)),fail:0};t.stop=0;t.held=0;t.fail=null;G.seized++;tally('civ','Tankers seized');named('civ',t.name,'seized');const p=IRPORTS.reduce((a,b)=>D(a,t)<D(b,t)?a:b);t.path=route(t,p);conf(-5);vo('hijack');say(`${t.name} has been seized with ${t.taken.crew} crew aboard. Iran wants $${t.taken.ask}M.`,'bad',t)}
function resume(t){t.taken=null;t.warn=1;if(t.full){let i=3,b=1e9;LANE_OUT.forEach((q,j)=>{if(j>1&&D(q,t)<b){b=D(q,t);i=j}});t.ph='out';t.path=[...route(t,LANE_OUT[i]),...LANE_OUT.slice(i+1).map(q=>({...q}))]}else{t.ph='in';t.path=route(t,TERMINALS[t.term])}}
function ransom(t){const k=t.taken;if(!k)return;tally('civ','Hostages freed',k.crew);tally('civ','Ransom paid, $M',k.ask);G.cost+=k.ask;G.stock.ascm+=8;G.stock.drone+=25;G.stock.boat+=4;conf(-1);vo('ransom');say(`$${k.ask}M paid. ${t.name} and its crew are free. The money will buy Iran more weapons.`,'good',t);resume(t)}
function raidOdds(t){const k=t.taken,h=(G.t/60)%24;let p=.92;if(!t.path.length)p-=.04;if(h<5||h>19.5)p+=.05;if(G.air.some(a=>AIR[a.ty].jam&&D(a,t)<AIR[a.ty].jam))p+=.03;if(G.sites.some(q=>q.k==='sam'&&D(q,t)<35))p-=.05;return clamp(p-k.fail*.07,.5,.96)}
function raid(t){const h=G.ships.find(s=>s.air?.raid&&ready(s,'raid'));if(!t.taken||!G.teams||!h||G.air.some(a=>a.ty==='raid'&&a.ord.tgt===t.id))return false;const a=launch(h,'raid',t,true,t);if(!a)return false;G.teams--;a.rt=0;vo('away');say(`Special operations team is on its way to ${t.name}.`,'say',a);return true}
function assault(a,t,dt){const k=t.taken;if(!a.rt){vo('assault');say(`The team is aboard ${t.name}.`,'say',t)}a.rt+=dt;a.x=t.x+.6;a.y=t.y-.4;if(a.rt<16)return;const p=raidOdds(t);a.ord={k:'rtb'};a.fuel=Math.max(a.fuel,D(a,host(a))/(AIR.raid.spd/60)+20);
 if(R()<p){const c=R()<.12?ri(1,2):0,w=R()<.14?ri(1,2):0;k.crew-=c;G.lost.crew+=c;tally('civ','Merchant crew killed',c);tally('civ','Hostages freed',k.crew);tally('mil','Special operators wounded',w);conf(6-c*2);vo('jackpot');say(`${t.name} retaken. ${c?`${c} crew died, ${k.crew} are safe`:`All ${k.crew} crew are safe`}. ${w?`${w} of the team wounded.`:'No team losses.'}`,c?'':'good',t);resume(t)}
 else{const c=Math.min(k.crew,R()<.6?ri(1,4):0),d=R()<.45?ri(1,3):0;k.crew-=c;k.fail++;k.ask=Math.round(k.ask*1.4);G.lost.crew+=c;G.lost.team+=d;tally('civ','Merchant crew killed',c);tally('mil','Special operators killed',d);conf(-4-c);vo('failed');say(`The assault on ${t.name} failed. ${c?c+' crew killed. ':''}${d?d+' of the team killed.':'The team got out with wounded.'} Iran now wants $${k.ask}M.`,'bad',t)}}
// ---------- Enemy ships firing their own weapons ----------
function shipFire(s,t){const c=CLS[s.cls],k=c.w;s.am--;s.ided=1;s.fc=G.t+(k==='torp'?3:1.5);G.ecost+=THR[k].cost;G.thr.push({id:nid(),k,x:s.x,y:s.y,tk:'s',tid:t.id,d:D(s,t),inb:0,wait:0,h:Math.atan2(t.y-s.y,t.x-s.x),ided:1,ox:s.x,oy:s.y,ok:1});fx(k==='torp'?'splash':'launch',s.x,s.y);vo(k==='torp'?'torpedo':'missile');say(`${c.n} ${where(s)} fired ${k==='torp'?'a torpedo':'a missile'} at ${t.name}.`,'bad',s)}
const lowAmmo=s=>{const c=CLS[s.cls],m=c.sm*2+c.es;return m>0?(s.sm*2+s.es)/m:c.ram?s.ram/c.ram:1};
function askAlly(s,o){const n=NAVY[s.side];if(lowAmmo(s)<.22){say(`${s.name}: We're at minimum weapons and can't take that on.`,'say',s);return false}
 if(s.ord.k==='port'){say(`${s.name}: We're heading in to rearm.`,'say',s);return false}orderShip(s,o);s.asked=G.t+720;say(`${s.name} (${n}): On our way.`,'say',s);return true}
// a sister ship that is not already here, on its way or lost
function freshName(s){const used=new Set([...G.ships.map(q=>q.name),...G.due.map(q=>q.name),...(G.sunk||[])]);const f=(SISTERS[s.cls]||[]).filter(n=>!used.has(n));return f.length?pick(f):null}
// campaigns saved before 0.1.1 used invented names
// bombers fly in from Diego Garcia, off the map to the south-east
const mkOff=()=>({id:-900,name:'Diego Garcia',x:MW-2,y:MH-8,air:{b1:{n:3,air:0,tur:[],mx:[]},b2:{n:2,air:0,tur:[],mx:[]}},req:[],nx:{b1:0,b2:0}});
function addLand(){for(const[k,at,by,lo,la]of LANDDEF)G.land.push({ld:1,id:nid(),k:'L'+k,w:k,name:LTYPE[k].n+', '+at,by,...LL(lo,la),[k]:LTYPE[k].max,hp:100});for(const b of G.bases)b.pac=0;
 for(const[n,lo,la]of RADARS)mkSite('radar',LL(lo,la),n+' radar')}
function addIndustry(){G.build={truck:0,drone:0,bm:0};for(const[k,n,u,lo,la,t]of INDUSTRY)Object.assign(mkSite(k,LL(lo,la),n),{use:u,town:t||0});for(const[n,lo,la]of GOVB)mkSite('gov',LL(lo,la),n).known=1}
const mkCiv=()=>CIVIL.map((c,i)=>({cv:1,id:-1-i,name:c.n,t:c.t,side:c.side,hp:100,...LL(c.lo,c.la)}));
function realNames(g){g.civ||=mkCiv();g.off||=mkOff();g.pats||=[];g.susp||=[];g.orig||=[];g.loss||=newLoss();g.sats||=newSats();g.req||=[];g.dev||='ask';g.tdue||=[];g.teams??=2;g.nShip??=g.t+900;g.nHij??=g.t+700;g.stock.corv??=3;g.stock.sub??=4;g.lost.crew??=0;g.lost.team??=0;if(!g.build){const o=G;G=g;addIndustry();G=o;g.civ=g.civ.filter(c=>!(c.side==='I'&&c.t==='gov'))}
 if(!g.land){g.land=[];const o=G;G=g;addLand();G=o}
 if(!g.sites.some(q=>q.role)){g.sites=g.sites.filter(q=>q.k!=='depot');const o=G;G=g;addBases();G=o}for(const q of g.ships){q.am??=CLS[q.cls].am||0;if(q.cls==='lha'&&!q.air.raid)q.air.raid={n:4,air:0,tur:[],mx:null}}if(g.auto===undefined){g.auto=true;g.std=1}for(const q of[...g.ships,...g.due])q.name=OLD_NAMES[q.name]||q.name;for(const l of g.log)for(const k in OLD_NAMES)l.m=l.m.split(k).join(OLD_NAMES[k]);return g}
function swap(s){if(!G.reserve)return;G.reserve--;const big=36*60+rnd(0,24*60),late=R()<.3?rnd(6,18)*60:0;const at=G.t+big+late;
 G.due.push({t:at,cls:s.cls,side:s.side,name:freshName(s)||s.name});
 s.ord={k:'leave'};s.path=route(s,LANE_OUT[LANE_OUT.length-1]);say(`${s.name} is heading home. A fresh ship arrives in about ${Math.round((big+late)/60)} hours${late?', delayed by rough conditions':''}.`,'say',s)}
function spend(w,n=1){G.fired[w]=(G.fired[w]||0)+n;G.cost+=WPN[w].cost*n}
function tomahawk(s,site,n=2){n=Math.min(n,s.tl);if(!n)return 0;s.tl-=n;spend('tl',n);const t=D(s,site)/WPN.tl.v;for(let i=0;i<n;i++)G.shots.push({w:'tl',x:s.x,y:s.y,k:'site',tid:site.id,t0:G.t+i*.6,t1:G.t+t+i*.6});fx('launch',s.x,s.y);return n}
function nearestShip(p,f){let b=null,d=1e9;for(const s of G.ships){if(!f(s))continue;const e=D(s,p);if(e<d){d=e;b=s}}return b}
function fireOn(c){ // open fire on a surface contact with the nearest armed unit
 let b=null,bd=16;for(const s of G.ships)if(s.side==='US'&&s.gun>0&&D(s,c)<bd){b=s;bd=D(s,c)}
 if(b){c.shoot=1;return b}for(const a of G.air)if(a.side==='US'&&(a.hf>0||a.bomb>0)&&D(a,c)<40){a.ord={k:'go',tgt:c.id,x:c.x,y:c.y};c.shoot=1;return a}return null}

// ---------- Main step, dt in game minutes ----------
function step(dt){if(G.over)return;const min0=Math.floor(G.t);G.t+=dt;const tick=Math.floor(G.t)!==min0;
 for(const s of G.ships)stepShip(s,dt);
 for(const a of G.air)stepAir(a,dt);
 stepThreats(dt);stepShots();defend(dt);
 if(tick){sense();director();minute()}
 G.ships=G.ships.filter(s=>!s.gone);G.air=G.air.filter(a=>!a.gone);G.thr=G.thr.filter(t=>!t.gone);G.sites=G.sites.filter(s=>s.hp>0);
}
function follow(s,dt,kn){if(!s.path.length)return true;let m=kn*1.852/60*dt;
 while(m>0&&s.path.length){const p=s.path[0],d=D(s,p);if(d<=m){m-=d;s.x=p.x;s.y=p.y;s.path.shift()}else{const g=Math.atan2(p.y-s.y,p.x-s.x);s.x+=Math.cos(g)*m;s.y+=Math.sin(g)*m;let e=g-s.h;e=Math.atan2(Math.sin(e),Math.cos(e));s.h+=e*Math.min(1,dt*1.2);m=0}}
 return !s.path.length}
function stepShip(s,dt){const c=CLS[s.cls];let kn=c.kn*(s.hp<c.hp*.4?.55:1);s.mv=0;if(s.fail?.k==='engine')kn=isTank(s)?0:5;
 if(s.taken){if(s.path.length){s.mv=1;follow(s,dt,c.kn*.8)}else if(!s.taken.port){s.taken.port=1;say(`${s.name} is anchored ${where(s)} under guard.`,'bad',s)}
  if(G.t-s.taken.at>6*1440&&!G.air.some(a=>a.ty==='raid'&&a.ord.tgt===s.id)){s.gone=1;G.lost.tanker++;conf(-7);tally('civ','Tankers kept by Iran');tally('civ','Hostages freed',s.taken.crew);say(`Iran is keeping ${s.name}. Its crew has been sent home.`,'bad',s)}return}
 if(isTank(s)){
  if(s.ph==='load'){s.lt-=dt;if(s.lt<=0){s.ph='out';s.full=1;s.path=outPath(TERMINALS[s.term]);say(`${s.name} is loaded and heading out.`,'',s)}return}
  // convoy hold points on either side of the strait
  if(G.hold&&!s.go){const i=s.ph==='in',lon=L0+s.x/KX;if(i?(lon<57.75&&lon>57.45):(s.ph==='out'&&lon>53.9&&lon<54.25)){s.held=1;return}}s.held=0;if(s.stop)return;
  for(const m of G.mines)if(m.seen&&D(m,s)<7){const g=Math.atan2(m.y-s.y,m.x-s.x);if(Math.cos(g-s.h)>.8){s.mw=(s.mw||0)+dt;if(s.mw<240)return}}
  s.mv=1;if(follow(s,dt,kn)){if(s.ph==='in'){s.ph='load';s.lt=rnd(600,900);say(`${s.name} reached ${TERMINALS[s.term].n} and is loading.`,'',s)}
   else{s.gone=1;if(s.ph==='out'){G.bbl+=c.bbl;G.deliv++;conf(.75);say(`${s.name} is clear with ${c.bbl} million barrels.`,'good',s)}}}
  return}
 const o=s.ord;
 if(o.k==='escort'||o.k==='go'){const t=byId(o.tgt);if(!t||t.gone||(o.k==='go'&&(t.ided&&t.side==='neu'||o.t0&&(G.t-o.t0>420||!t.seen&&G.t-o.t0>60)))){backTo(s)}
  else{s.re=(s.re||0)-dt;const d=D(s,t),st=o.k==='escort'?3.5:(c.board?.3:5);
   if(o.k==='escort'&&d<7){const g=t.h-.9;const w={x:t.x+Math.cos(g)*st,y:t.y+Math.sin(g)*st};s.path=isLand(w.x,w.y)?[]:[w];kn=Math.min(kn,t.mv===0?6:CLS[t.cls].kn*1.25)}
   else if(d<st)s.path=[];else if(s.re<=0||!s.path.length){s.path=route(s,t);s.re=rnd(6,12)}
   // boarding
   if(c.board&&t.side==='IR'&&t.ided&&!CLS[t.cls].arm&&d<1.2){s.bt=(s.bt||0)+dt;t.path=[];if(s.bt>15){t.gone=1;s.bt=0;tally('foe',CLS[t.cls].n+' captured');conf(1);say(`${s.name} boarded and captured a ${CLS[t.cls].n.toLowerCase()}.`,'good',s)}}else s.bt=0}}
 if(o.k==='port'&&!s.path.length&&D(s,nearSea(PORTS[o.port]))<4){o.rt=(o.rt||0)+dt;if(o.rt>14*60){s.sm=c.sm;s.es=c.es;s.ram=c.ram;s.gun=c.gun;s.tl=c.tl;s.lowv=0;s.fail=null;s.hp=Math.min(c.hp,s.hp+c.hp*.4);s.ord={k:'hold'};s.asked=0;say(`${s.name} has rearmed at ${PORTS[o.port].n}.`,'good',s)}return}
 if(o.k==='leave'&&!s.path.length){s.gone=1;return}
 if(o.k==='patrol'){kn*=.55;if(!s.path.length&&!(s.pw>G.t)){s.pw=G.t+rnd(10,40);const g=rnd(0,6.28),d=o.r*Math.sqrt(R()),p={x:o.x+Math.cos(g)*d,y:o.y+Math.sin(g)*d};if(SEA[cell(p.x,p.y)]&&COAST[cell(p.x,p.y)]>1)s.path=route(s,p)}}
 if(s.path.length){s.mv=1;follow(s,dt,kn)}else if(o.k==='move')s.ord={k:'hold'};
 if(o.k==='wander'&&!s.path.length&&R()<.02*dt)s.path=route(s,seaSpot());
 if(o.k==='attack'){const t=byId(o.tgt);s.life=(s.life||0)+dt;
  if(!t||t.gone||t.taken||s.life>(c.sub?2600:c.len>50?1100:420)||(c.w&&!s.am&&(c.sub||c.len>50))){s.ord={k:'home'};s.path=route(s,pick(IRPORTS));return}
  const d=D(s,t);s.re=(s.re||0)-dt;const far=c.w&&s.am>0?c.mr*.85:Math.max(1.2,c.gr*.6);
  if(d>far){if(d<12&&clear(s,t,1))s.path=[{x:t.x,y:t.y}];else if(s.re<=0||!s.path.length){s.path=route(s,t);s.re=15}}else s.path=[];
  if(c.w&&s.am>0&&d<c.mr&&!(s.fc>G.t)&&(c.w!=='torp'||clear(s,t,1)))shipFire(s,t);
  if(d<c.gr&&R()<dt*.8){s.ided=1;hurt(t,c.len>50?rnd(2,5):rnd(1,3),'boats');if(R()<.3)fx('hit',t.x,t.y)}}
 if(o.k==='hijack'){const t=byId(o.tgt);s.life=(s.life||0)+dt;if(!t||t.gone||t.taken||s.life>420){s.ord={k:'home'};s.path=route(s,pick(IRPORTS));return}
  const d=D(s,t);s.re=(s.re||0)-dt;if(d>.5){if(d<12&&clear(s,t,1))s.path=[{x:t.x,y:t.y}];else if(s.re<=0||!s.path.length){s.path=route(s,t);s.re=12}}else s.path=[];
  if(d<1.2&&o.lead){if(!s.bt){s.bt=0;vo('boarding');say(`Armed men are climbing aboard ${t.name}. Sink the boats before they take the bridge.`,'bad',t)}s.ided=1;s.bt+=dt;if(s.bt>14)seize(t)}}
 if(o.k==='lay'){if(!s.path.length){if(o.n>0&&G.stock.mine>0){o.n--;G.stock.mine--;G.ecost+=.02;G.mines.push({id:nid(),x:s.x,y:s.y,seen:0});s.path=[nearSea({x:s.x+rnd(-7,7),y:s.y+rnd(-5,5)})]}else{s.ord={k:'home'};s.path=route(s,pick(IRPORTS))}}}
 if(o.k==='home'&&!s.path.length)s.gone=1;
}
function hurt(s,d,by){if(s.gone)return;const c=CLS[s.cls];s.hp-=d;s.hit=G.t;if(d>8&&s.hp>0)vo(isTank(s)?'thit':'hit');if(s.hp<=0)vo('sunk');
 if(isTank(s)&&d>5){conf(-d*.05)}
 if(d>8&&s.hp>0&&(isTank(s)||isWar(s))&&R()<.4){const n=ri(1,isTank(s)?2:5);tally(isTank(s)?'civ':'mil',isTank(s)?'Merchant crew killed':'Sailors killed',n)}
 if(s.hp<=0){s.gone=1;fx('sink',s.x,s.y);
  if(isTank(s)){G.lost.tanker++;conf(s.full?-11:-8);{const n=ri(0,9);tally('civ','Tankers sunk');tally('civ','Merchant crew killed',n);tally('civ','Merchant crew rescued',CREW[s.cls]-n);named('civ',s.name,by==='mine'?'sunk by a mine':'sunk')}say(`${s.name} has been sunk${by==='mine'?' by a mine':''}.`,'bad',s)}
  else if(isWar(s)){G.lost.ship++;(G.sunk||=[]).push(s.name);{const n=Math.round(CREW[s.cls]*rnd(.06,.3));tally('mil','Warships sunk');tally('mil','Sailors killed',n);tally('mil','Sailors rescued',CREW[s.cls]-n);named('mil',s.name,'sunk',s.side)}conf(-10);say(`${s.name} has been sunk.`,'bad',s);if(s.side!=='US')G.trust[s.side]-=20;if(c.big)finish(false,`${s.name} was sunk.`);else if(s.side!=='US'){const n=freshName(s);if(n)G.due.push({t:G.t+rnd(5,8)*1440,cls:s.cls,side:s.side,name:n})}}
  if(s.air)for(const a of G.air)if(a.base===s.id)a.base=G.bases[0].id}
}
// ---------- Aircraft ----------
function stepAir(a,dt){const c=AIR[a.ty];a.fuel-=dt;a.cd-=dt;const h=host(a);if(!h){a.gone=1;return}
 let o=a.ord,tx,ty,orbit=8;const home=D(a,h)/(c.spd/60);
 if(o.k!=='rtb'&&(a.fuel<home+15||((c.bomb||c.aam)&&!a.aam&&!a.bomb)||(c.helo&&c.hf&&!a.hf&&!c.mine)))o=a.ord={k:'rtb'};
 if(o.k==='rtb'){if(h.rwy!==undefined&&h.rwy<40&&!c.helo){const n=G.bases.find(b=>b.rwy>=40&&b.id!==h.id);if(n&&a.ty!=='raf'){const H=n.air[a.ty]||(n.air[a.ty]={n:0,air:0,tur:[],mx:[]});H.n+=a.n;H.air+=a.n;h.air[a.ty].n-=a.n;h.air[a.ty].air-=a.n;a.base=n.id}}
  tx=h.x;ty=h.y;if(D(a,h)<c.spd/60*dt+1.5){const H=h.air[a.ty];H.air-=a.n;for(let i=0;i<a.n;i++)R()<.07?(H.mx||=[]).push(G.t+rnd(8,30)*60):H.tur.push(G.t+rnd(120,240));if(a.ty==='raid')G.tdue.push(G.t+1440);a.gone=1;return}}
 else if(o.k==='go'){const t=byId(o.tgt);if(!t||t.gone||(t.hp!==undefined&&t.hp<=0)){a.ord=c.heavy?{k:'rtb'}:{k:'patrol',...(o.back||{x:a.x,y:a.y})};return}tx=t.x;ty=t.y;const d=D(a,t);if(a.ty==='raid'){if(!t.taken){a.ord={k:'rtb'};return}if(d<2.2)return assault(a,t,dt);orbit=0}
  if(SITE[t.k]){const w=a.bomb>0?'bomb':a.hf>0?'hf':null;if(!w){a.ord={k:'patrol',x:t.x,y:t.y};return}
   if(d<WPN[w].r&&a.cd<=0){const n=c.heavy?a[w]:Math.min(w==='bomb'?4:2,a[w]);a[w]-=n;spend(w,n);for(let i=0;i<n;i++)G.shots.push({w,x:a.x,y:a.y,k:'site',tid:t.id,t0:G.t+i*(c.heavy?.04:.15),t1:G.t+d/WPN[w].v+i*(c.heavy?.04:.15),dm:c.dm,pen:a.ty==='b2'?1:0});a.cd=4;{const p=runRisk(a.ty,t);for(let i=a.n;i--;)if(R()<p){fx('launch',t.x,t.y);loseAir(a,` attacking ${t.name}`)}if(a.gone)return}if(!a[w])a.ord=w==='bomb'?{k:'rtb'}:{k:'patrol',x:t.x,y:t.y}}}
  else{if(t.ided&&t.side==='neu'){a.ord={k:'patrol',x:t.x,y:t.y}}orbit=5}}
 else{tx=o.x;ty=o.y;orbit=c.helo?5:c.spd>800?14:10}
 // boats within reach
 if(a.cd<=0&&(a.hf>0||(a.bomb>0&&o.k!=='go')||(o.k==='go'&&a.bomb>0)))for(const s of G.ships)if(CLS[s.cls].small&&((s.side==='IR'&&s.ided)||s.shoot)&&D(a,s)<10&&(!CLS[s.cls].sub||c.helo)){let w=a.hf>0?'hf':'bomb';a[w]--;if(CLS[s.cls].sub)w='mk';a.cd=1.5;spend(w);G.shots.push({w,x:a.x,y:a.y,k:'ship',tid:s.id,t0:G.t,t1:G.t+D(a,s)/WPN[w].v});break}
 const v=c.spd/60*dt,d=Math.hypot(tx-a.x,ty-a.y);let g=Math.atan2(ty-a.y,tx-a.x);
 if(o.k!=='rtb'&&d<orbit*1.6){g+=d<orbit?2:1.35}
 let e=g-a.h;e=Math.atan2(Math.sin(e),Math.cos(e));a.h+=clamp(e,-dt*2.2,dt*2.2);if(d>orbit*3||o.k==='rtb')a.h=g;a.x+=Math.cos(a.h)*v;a.y+=Math.sin(a.h)*v}
function crewOf(ty,n=1){const c=ACREW[ty]||0;let k=0;for(let i=0;i<c*n;i++)if(R()<.45)k++;tally('mil','Aircrew killed',k);tally('mil','Aircrew rescued',c*n-k)}
function loseAir(a,why){a.n--;G.lost.air++;tally('mil',AIR[a.ty].n+' lost');crewOf(a.ty);const h=host(a);if(h){h.air[a.ty].n--;h.air[a.ty].air--}fx('hit',a.x,a.y);say(`${AIR[a.ty].n} shot down${why}.`,'bad',a);if(!AIR[a.ty].uav)conf(-1.5);if(a.n<=0){a.gone=1;if(a.ty==='raid'){G.lost.team+=8;tally('mil','Special operators killed',8);conf(-4);vo('failed');say('The special operations team was lost with its helicopters.','bad',a);G.tdue.push(G.t+4320)}}}
// ---------- Incoming weapons ----------
const tgtOf=t=>t.tk==='l'?G.land.find(b=>b.id===t.tid):t.tk==='c'?G.civ.find(b=>b.id===t.tid):t.tk==='b'?G.bases.find(b=>b.id===t.tid):G.ships.find(s=>s.id===t.tid);
function stepThreats(dt){for(const t of G.thr){const c=THR[t.k];if(t.wait>0){t.wait-=dt;continue}let g=tgtOf(t);
  if(!g){if(t.friend){t.gone=1;continue}const n=nearestShip(t,s=>(isTank(s)||isWar(s))&&D(s,t)<30);if(!n){t.gone=1;continue}t.tid=n.id;t.tk='s';g=n}
  if(t.k==='torp'&&isLand(t.x,t.y)){t.gone=1;fx('splash',t.x,t.y);continue}const d=D(t,g),v=c.spd*dt;t.h=Math.atan2(g.y-t.y,g.x-t.x);t.d=d;if(d>v){t.x+=Math.cos(t.h)*v;t.y+=Math.sin(t.h)*v;continue}
  t.gone=1;if(t.friend)continue;impact(t,g)}}
function impact(t,g){const c=THR[t.k];
 if(t.tk==='l'){g.hp=Math.max(0,g.hp-c.dmg*rnd(.5,1.1));fx('hit',g.x,g.y);const n=ri(0,g.hp<=0?9:3);tally('mil','Air defence crew killed',n);if(g.hp<=0){tally('mil',LTYPE[g.w].n+' destroyed');named('mil',g.name,'destroyed');G.land=G.land.filter(z=>z!==g);conf(-2);say(`${g.name} was destroyed.`,'bad',g)}else say(`${g.name} hit. ${g.hp<35?'It is out of action until repaired.':'Still working.'}`,'bad',g);return}
 if(t.tk==='c'){if(R()<(t.k==='bm'?.3:.4)){G.kills[t.k]++;fx('pop',g.x,g.y);say(`City air defences stopped one over ${g.name}.`,'',g);return}
  g.hp=Math.max(0,g.hp-c.dmg*rnd(.3,.8));fx('hit',g.x,g.y);const n=ri(0,t.k==='bm'?9:4);tally('civ','Gulf civilians killed',n);tally('civ',CT[g.t]+' hits');conf(-2);
  if(g.t==='refinery')for(const s of G.ships)if(s.ph==='load'&&D(s,g)<70)s.lt+=360;if(g.t==='gov')for(const k of['UAE','KSA'])G.trust[k]=Math.max(0,G.trust[k]-3);
  say(`${g.name} hit${n?`. ${n} people killed`:''}.${g.t==='refinery'?' Loading nearby is delayed.':g.t==='water'?' Drinking water is cut.':g.t==='gov'?' Gulf allies are losing trust.':''}`,'bad',g);return}
 if(t.tk==='b'){if(R()<g.cram*(g.ad/100)*(t.k==='bm'?.35:1)){G.kills[t.k]++;fx('pop',g.x,g.y);return}
  g.rwy=clamp(g.rwy-c.dmg*rnd(.4,.9),0,100);g.ad=clamp(g.ad-c.dmg*rnd(0,.35),20,100);fx('hit',g.x,g.y);
  const ks=Object.keys(g.air).filter(k=>g.air[k].n-g.air[k].air>0);if(ks.length&&R()<.45){const k=pick(ks);g.air[k].n--;G.lost.air++;tally('mil',AIR[k].n+' lost');say(`${g.name} hit. ${AIR[k].n} destroyed on the ground.`,'bad',g)}else say(`${g.name} hit. Runway at ${Math.round(g.rwy)}%.`,'bad',g);if(R()<.35)tally('mil','Base personnel killed',ri(1,4));conf(-1);return}
 const k=CLS[g.cls];if(t.k==='torp'){if(R()<(isWar(g)?.45:.12)){fx('splash',g.x+rnd(-1,1),g.y+rnd(-1,1));say(`The torpedo missed ${g.name}.`,'',g);return}}
 else if(k.ciws&&G.t>(g.cw||0)){const p=(t.k==='bm'?.08:t.k==='ascm'?.45:.62);g.cw=G.t+.3/k.ciws;if(R()<p){G.kills[t.k]++;fx('pop',g.x,g.y);say(`${g.name}: Phalanx got one at the last second.`,'',g);return}}
 if(t.k==='ascm'&&isWar(g)&&R()<.3){fx('splash',g.x+rnd(-1,1),g.y+rnd(-1,1));return} // decoys
 fx('hit',g.x,g.y);if(isTank(g)||isWar(g))say(`${g.name} hit by ${t.k==='drone'?'a drone':t.k==='bm'?'a ballistic missile':t.k==='torp'?'a torpedo':'an anti-ship missile'}.`,'bad',g);hurt(g,c.dmg*rnd(.75,1.25),t.k)}
function stepShots(){for(const s of G.shots){if(G.t<s.t1)continue;s.gone=1;
  if(s.k==='thr'){const t=G.thr.find(q=>q.id===s.tid);if(!t||t.gone)continue;t.inb--;if(R()<WPN[s.w].pk[t.k]*(s.w==='gun'&&t.d>9?.6:1)){t.gone=1;fx('pop',t.x,t.y);
    if(t.friend){tally('mil','Allied aircraft shot down by us');G.trust[t.friend]-=30;conf(-3);vo('friendly');say(`Friendly fire: that was a ${NAVY[t.friend]} aircraft.`,'bad',t);if(G.trust[t.friend]<30)withdraw(t.friend)}else G.kills[t.k]++}}
  else if(s.k==='site'){const q=byId(s.tid);if(!q||q.hp<=0)continue;if(s.w==='tl'&&R()<.12)continue;
    if(R()<.82){if(q.k==='depot'){q.hp-=q.intel>=90?12:0;G.t-(q.al||-999)>90&&(q.al=G.t)}q.hp-=(s.w==='tl'?60:s.w==='bomb'?s.dm||34:30)*(q.hard&&!s.pen?.35:1);fx('hit',q.x,q.y);if(q.hp<=0){tally('foe',SITE[q.k].n+' destroyed');if(q.k==='gov'){const n=ri(4,22);tally('civ','Iranian civilians killed by our strikes',n);conf(-3);for(const k in G.trust)G.trust[k]-=5;say(`${n} people died in the building. Allies are objecting.`,'bad',q);for(const k in G.trust)if(G.trust[k]<25)withdraw(k)}
     if(q.use==='ammo'){for(const k of['ascm','drone','bm'])G.stock[k]=Math.round(G.stock[k]*.85);say('The ammunition dump burned. Iran lost part of its missile stock.','good',q)}
     if(q.k==='radar'){for(const z of G.sites)if(z.k==='sam')z.net=G.sites.some(y=>y!==q&&y.k==='radar'&&y.hp>0&&D(y,z)<130)?1:0;say('Air defence batteries that relied on it now reach less far and miss more.','good',q)}say(`${q.name} destroyed.`,'good',q);conf(q.k==='gov'?0:q.k==='depot'?3:1);fx('sink',q.x,q.y)}}else{fx('splash',q.x+rnd(-2,2),q.y+rnd(-2,2));if(q.town&&R()<(q.intel>=60?.12:.3)){const n=ri(1,6);tally('civ','Iranian civilians killed by our strikes',n);conf(-2);say(`A bomb missed ${q.name} and hit homes nearby. ${n} civilians killed.`,'bad',q)}}}
  else{const q=byId(s.tid);if(!q||q.gone)continue;if(R()<(s.w==='gun'?.3:.8)){fx('hit',q.x,q.y);q.hp-=s.w==='gun'?5:s.w==='bomb'?34:s.w==='hf'?14:16;if(q.hp<=0){q.gone=1;
     if(q.side==='neu'){conf(-9);tally('civ','Fishing boats sunk by us');tally('civ','Fishermen killed',ri(2,6));say('That was a fishing boat. Civilians have been killed.','bad',q)}else{tally('foe',CLS[q.cls].n+' sunk');conf(CLS[q.cls].len>50?3:.6);say(`${CLS[q.cls].n} sunk.`,'good',q)}}}}}
 G.shots=G.shots.filter(s=>!s.gone)}
function withdraw(side){let any=0;for(const s of G.ships)if(s.side===side){s.ord={k:'leave'};s.path=route(s,LANE_OUT[LANE_OUT.length-1]);any=1}G.due=G.due.filter(d=>d.side!==side);if(any)say(`${NAVY[side]} is pulling its ships out.`,'bad')}
const aewNear=p=>G.air.some(a=>AIR[a.ty].aew&&D(a,p)<AIR[a.ty].aew);
const mayShoot=t=>t.k!=='drone'?!t.friend:(t.ided?!t.friend:G.roe==='free');
function defend(dt){
 const T=G.thr.filter(t=>!t.gone&&!(t.wait>0)&&t.k!=='torp');
 if(T.length){const aew=T.map(aewNear);
  T.map((t,i)=>[t,i]).sort((a,b)=>a[0].d/THR[a[0].k].spd-b[0].d/THR[b[0].k].spd).forEach(([t,i])=>{
   if(!mayShoot(t))return;const need=t.k==='drone'?1:2;if((t.inb||0)>=need)return;
   let best=null,bs=1e9;
   for(const s of G.ships){if(!isWar(s)||s.ord.k==='leave'&&s.side!=='US')continue;const d=D(s,t);if(d>150)continue;const own=t.tid===s.id,c=CLS[s.cls];
    if((s.ch||0)>G.t)continue;
    const hz=t.k==='bm'?150:t.k==='ascm'?(aew[i]?90:36):(aew[i]?110:46);if(d>hz)continue;
    const wf=s.fail?.k==='weapons'||s.fail?.k==='radar'&&!own,spare=!wf&&(own||lowAmmo(s)>.2);let w=null;
    if(t.k==='drone'){if(s.gun>=10&&d<WPN.gun.r)w='gun';else if(!wf&&s.ram&&d<WPN.ram.r&&t.d<8)w='ram';else if(spare){if(s.es&&d<45)w='es';else if(s.sm)w='sm'}}
    else{if(!wf&&s.ram&&d<WPN.ram.r&&t.k==='ascm')w='ram';else if(spare){if(s.es&&d<32&&t.k==='ascm')w='es';else if(s.sm)w='sm'}if(!w&&s.gun>=10&&d<8&&t.k==='ascm')w='gun'}
    if(!w)continue;const sc=d+(own?-40:0)+(w==='sm'?12:0)+(s.side!=='US'&&!own?6:0);if(sc<bs){bs=sc;best={s,w,d}}}
   for(const a of G.air){if(!a.aam||t.k==='bm')continue;const d=D(a,t);if(d<55&&d*.8<bs){bs=d*.8;best={s:a,w:'aam',d}}}
   for(const L of G.land){const w=L.w,q=WPN[w];if(!(L[w]>0)||L.dst||L.hp<35||!q.pk[t.k]||(L.ch||0)>G.t)continue;const d=D(L,t),sc=d*.45;if(d<(w==='pac'&&t.k!=='bm'?38:q.r)&&sc<bs){bs=sc;best={s:L,w,d}}}
   if(t.tk!=='s')for(const b of G.bases)if(b.pac>0&&b.ad>35){const d=D(b,t);if(d<WPN.pac.r&&d<bs+60&&(b.ch||0)<=G.t){best={s:b,w:'pac',d};bs=d}}
   if(!best)return;const{s,w,d}=best;s[w]-=w==='gun'?10:w==='cr'?Math.min(20,s[w]):1;s.ch=G.t+(w==='gun'?.2:.1);
   if(w==='gun')G.cost+=.01;else if(s.side==='US'||s.pac!==undefined||s.ld)spend(w);else{G.fired[w]=(G.fired[w]||0)+1;G.cost+=WPN[w].cost}
   t.inb=(t.inb||0)+1;G.shots.push({w,x:s.x,y:s.y,k:'thr',tid:t.id,t0:G.t,t1:G.t+Math.max(.12,d/(WPN[w].v+THR[t.k].spd))});if(w!=='gun')fx('launch',s.x,s.y)})}
 // ships open fire on their own at confirmed enemy boats: guns first, ESSM if a boat is still closing out of gun range
 for(const s of G.ships){if(!CLS[s.cls].small)continue;if(!((s.side==='IR'&&s.ided)||s.shoot||(G.roe==='free'&&!s.ided&&s.seen)))continue;
  if(CLS[s.cls].sub){for(const w of G.ships)if(s.seen&&isWar(w)&&CLS[w.cls].len>100&&!(w.fail?.k==='weapons')&&(w.gc||0)<=G.t&&D(w,s)<12){w.gc=G.t+5;spend('mk');G.shots.push({w:'mk',x:w.x,y:w.y,k:'ship',tid:s.id,t0:G.t,t1:G.t+D(w,s)/1.4});break}continue}
  for(const w of G.ships)if(isWar(w)&&w.gun>=5&&w.fail?.k!=='weapons'&&(w.gc||0)<=G.t&&D(w,s)<(CLS[w.cls].len>140?22:13)){if(CLS[w.cls].board&&w.ord.tgt===s.id&&s.cls!=='boat')continue;w.gun-=5;w.gc=G.t+.8;G.cost+=.005;G.shots.push({w:'gun',x:w.x,y:w.y,k:'ship',tid:s.id,t0:G.t,t1:G.t+D(w,s)/48});s.eng=G.t;break}
  if(CLS[s.cls].arm&&s.ided&&s.side==='IR'&&!(G.t-(s.eng||-9)<1.5))for(const w of G.ships)if(isWar(w)&&w.es>0&&w.fail?.k!=='weapons'&&lowAmmo(w)>.2&&(w.gc||0)<=G.t&&D(w,s)<35){w.es--;w.gc=G.t+.5;s.eng=G.t;spend('es');G.shots.push({w:'es',x:w.x,y:w.y,k:'ship',tid:s.id,t0:G.t,t1:G.t+D(w,s)/50});fx('launch',w.x,w.y);break}}
}
// ---------- Once a minute ----------
// [unit, spotting range, identify range, range for finding land launchers, aircraft type]
function lookouts(){const eyes=[];for(const s of G.ships)if(isWar(s))eyes.push(s.fail?.k==='radar'?[s,14,6,0]:[s,CLS[s.cls].len>100?48:30,13,0]);for(const a of G.air){const c=AIR[a.ty];eyes.push([a,c.see,c.idr,c.rec||0,c])}for(const b of G.bases)eyes.push([b,60,8,0]);for(const t of G.sats)if(t.until&&G.t>=t.from)eyes.push([t,SATR,SATR,SATR,{sat:1}]);return eyes}
// Missile defence cover right now, using the same limits as defend(): low = against sea-skimming missiles, max = against high targets.
// Ships with faulty weapons or empty magazines give none. Patriots protect bases and cities on land.
function shields(){const o=[];for(const s of G.ships){if(!isWar(s)||s.ord.k==='leave'||s.fail?.k==='weapons'||s.fail?.k==='radar')continue;const ok=lowAmmo(s)>.2;
  const low=ok&&s.sm?(aewNear(s)?90:36):ok&&s.es?32:s.ram?10:0,max=ok&&s.sm?150:ok&&s.es?45:s.ram?10:0;if(low)o.push({x:s.x,y:s.y,low,max,id:s.id,inner:[ok&&s.es?WPN.es.r:0,s.ram?WPN.ram.r:0].filter(Boolean)})}
 for(const L of G.land)if(L[L.w]>0&&!L.dst&&L.hp>=35)o.push(L.w==='th'?{x:L.x,y:L.y,low:0,max:200,th:1,id:L.id}:{x:L.x,y:L.y,low:L.w==='pac'?38:WPN[L.w].r,max:0,pac:1,id:L.id});return o}
function sense(){
 const eyes=lookouts();
 for(const s of G.ships){if(!CLS[s.cls].small)continue;s.seen=0;for(const e of eyes){const d=D(e[0],s);if(CLS[s.cls].sub){if(d<(e[4]?(e[4].helo?13:0):CLS[e[0].cls]?.len>100&&!e[0].fail?13:0)&&R()<.25){s.seen=1;s.sn=G.t;if(!s.ided){s.ided=1;vo('sub');say(`Enemy submarine found ${where(s)}.`,'bad',s)}}else if(G.t-(s.sn??-99)<25)s.seen=1;continue}
  if(d<e[1])s.seen=1;if(!s.ided&&d<e[2]&&R()<.35){s.ided=1;if(s.side==='IR'){vo(s.cls==='corv'?'warship':CLS[s.cls].arm?'boats':'');say(`Contact identified: ${CLS[s.cls].n.toLowerCase()}.`,'bad',s)}}}
  if(s.seen&&!s.ided&&!s.uv&&G.ships.some(q=>(isWar(q)||free(q))&&D(q,s)<16)){s.uv=1;vo('unknown')}}
 for(const t of G.thr)if(!t.ided)for(const e of eyes)if(D(e[0],t)<(e[4]?e[2]:28)&&R()<(e[4]?.12:.6)){t.ided=1;break}
 // surveillance: anything driving in the open is found quickly and stays tracked while it is watched; hidden launchers are hard to find
 for(const q of G.sites){const fix=q.k!=='truck';if(q.known===1&&fix&&(q.k!=='depot'||q.intel>=100))continue;const e=eyes.find(e=>e[3]&&D(e[0],q)<e[3]);if(!e)continue;
  if(q.k==='depot')q.intel=Math.min(100,(q.intel||0)+(e[0].sat?.45:.6));
  if(q.known){q.known=Math.max(q.known===1?0:q.known,G.t+60);continue}
  if(R()<(q.dst?.3:q.st==='hide'?.004:['depot','fact','supp'].includes(q.k)?.012:.03)){q.known=fix&&!q.dst?1:G.t+90;say(`${e[0].sat?'Satellite':AIR[e[0].ty].n} found ${q.k==='depot'||q.use?`${q.name}`:`a ${SITE[q.k].n.toLowerCase()} ${q.dst?'on the move ':''}${where(q)}`}.`,'good',q)}}
 for(const e of eyes)if(e[4]?.jam)for(const q of G.sites)if((q.k==='sam'||q.k==='radar')&&!q.known&&D(e[0],q)<130&&R()<(q.k==='radar'?.02:.03)){q.known=1;say(`Growler located ${q.k==='radar'?'the '+q.name:'an air defence battery'}.`,'good',q)}
 // mines
 for(const m of G.mines){if(!m.seen)for(const s of[...G.ships,...G.air]){const r=(s.cls?CLS[s.cls].mine:AIR[s.ty].mine)||0;if(r&&D(s,m)<r&&R()<.06){m.seen=1;vo('mine');say('Mine spotted.','',m);break}}
  if(m.seen)for(const s of G.ships)if(CLS[s.cls].mine&&s.side!=='IR'){const d=D(s,m);if(d<12&&R()<.02){m.gone=1;conf(.2);fx('splash',m.x,m.y);say(`${s.name} cleared a mine.`,'good',m);break}}
  if(!m.gone)for(const s of G.ships)if(!CLS[s.cls].small&&D(s,m)<.7&&!(m.tr||={})[s.id]){m.tr[s.id]=1;if(R()<(m.seen?.04:.5)){m.gone=1;fx('hit',s.x,s.y);say(`${s.name} struck a mine.`,'bad',s);hurt(s,rnd(35,55),'mine')}}}
 G.mines=G.mines.filter(m=>!m.gone);
 // enemy air defence
 for(const q of G.sites)if(q.k==='sam'){q.net=linked(q)?1:0;if(q.dst)continue;for(const a of G.air){const d=D(a,q);if(d>(AIR[a.ty].helo?28:samR(q)))continue;if(R()<.006*AIR[a.ty].sig*samK(q)*(jamOn(q)?.2:1)*(1.3-d/75)){q.known=1;fx('launch',q.x,q.y);if(R()<.6)loseAir(a,' by an air defence battery');else say(`${AIR[a.ty].n} dodged a missile.`,'',a);break}}}
}
function enemySees(s){return G.sites.some(q=>(q.k==='coast'&&D(q,s)<95)||(q.k==='depot'&&D(q,s)<85)||(q.k==='radar'&&D(q,s)<105)||(q.k==='truck'&&D(q,s)<45))||G.ships.some(e=>e.side==='IR'&&D(e,s)<(e.cls==='spy'?45:22))}
const escorted=s=>G.ships.some(w=>isWar(w)&&CLS[w.cls].len>60&&D(w,s)<25);
function throwT(k,site,tk,tid,wait=0){if(G.stock[k]<=0)return 0;G.stock[k]--;G.ecost+=THR[k].cost;G.thr.push({id:nid(),k,x:site.x+rnd(-1,1),y:site.y+rnd(-1,1),tk,tid,d:999,inb:0,wait,h:0,ided:k!=='drone'?1:0,ox:site.x,oy:site.y,ok:k!=='drone'||site.known===1?1:0});if(CUR)CUR.push({k,q:site});return 1}
function director(){const day=(G.t-360)/1440,heat=clamp(day/12,0,1);
 if(G.t>=G.nAtk){G.nAtk=G.t+rnd(140,300)*(1.2-.55*heat)*(1.35-.35*govLeft());attack(heat,day)}
 if(G.t>=G.nTank){G.nTank=G.t+rnd(150,260)*(1.7-G.conf/100);if(G.ships.filter(isTank).length<18)spawnTanker()}
 if(G.t>=G.nTraf){G.nTraf=G.t+rnd(200,400);const n=G.ships.filter(s=>s.side==='neu').length;if(n<10)spawnDhow('dhow');if(!G.ships.some(s=>s.cls==='spy')&&R()<.4)spawnDhow('spy')}
 if(G.t>=G.nMine){G.nMine=G.t+rnd(700,1300);if(G.stock.mine>0&&basesOf('n').length){const s=mkShip('layer','IR','Minelayer',nearSea(pick(basesOf('n'))));s.ided=0;s.ord={k:'lay',n:ri(3,6)};const L=pick([LANE_IN,LANE_OUT]);const w=pick(L.slice(3,8));s.path=route(s,{x:w.x+rnd(-8,8),y:w.y+rnd(-3,3)})}}
 if(G.t>=G.nBoat){G.nBoat=G.t+rnd(500,1000)*(1.2-.4*heat);const t=pick(G.ships.filter(s=>free(s)&&s.ph!=='load'&&enemySees(s)));if(t&&G.stock.boat>3&&boatBase(t)){const p=boatBase(t),n=ri(3,4+heat*4|0);G.stock.boat-=n;for(let i=0;i<n;i++){const q=R(),cl=q<.2?'mboat':q<.38?'tboat':'boat',s=mkShip(cl,'IR',CLS[cl].n,{x:p.x+rnd(-2,2),y:p.y+rnd(-2,2)});s.ided=0;s.ord={k:'attack',tgt:t.id}}}}
 if(G.t>=G.nShip){G.nShip=G.t+rnd(1500,2900)*(1.2-.4*heat);const k=pick(['corv','sub','sub']),t=pick(G.ships.filter(s=>(free(s)&&s.ph!=='load'||isWar(s)&&R()<.35)&&enemySees(s)));if(t&&G.stock[k]>0&&boatBase(t)){G.stock[k]--;const s=mkShip(k,'IR',CLS[k].n,boatBase(t));s.ided=0;s.ord={k:'attack',tgt:t.id}}else G.nShip=G.t+200}
 if(G.t>=G.nHij){G.nHij=G.t+rnd(1300,2600);const t=pick(G.ships.filter(s=>free(s)&&s.ph!=='load'&&!escorted(s)&&enemySees(s)));if(t&&G.stock.boat>3&&G.ships.filter(s=>s.taken).length<2&&boatBase(t)){G.stock.boat-=3;const p=boatBase(t);for(let i=0;i<3;i++){const s=mkShip('boat','IR','Fast attack boat',{x:p.x+rnd(-2,2),y:p.y+rnd(-2,2)});s.ided=0;s.ord={k:'hijack',tgt:t.id,lead:i<2?1:0}}}else G.nHij=G.t+240}
 if(G.t>=G.nRadio){G.nRadio=G.t+rnd(400,800);const t=pick(G.ships.filter(s=>free(s)&&s.ph!=='load'&&!s.warn&&enemySees(s)));if(t){t.warn=1;const e=escorted(t);if(R()<clamp(G.conf/100*.75+(e?.4:0),.05,.97))say(`Iranian radio warned ${t.name} to leave. The captain is pressing on${e?', trusting your escort':''}.`,'say',t);else{const west=t.x<LL(55.6,0).x;t.ph='back';t.path=west?route(t,TERMINALS[t.term]):route(t,LANE_OUT[LANE_OUT.length-1]);if(west)t.ph=t.full?'load':'in',t.lt=600;conf(-2);say(`Iranian radio warned ${t.name} to leave. With no escort nearby, it turned around.`,'bad',t)}}}
 if(G.t>=G.nFriend){G.nFriend=G.t+rnd(900,1800);const b=pick(G.bases),f=pick(['UAE','KSA'].filter(k=>G.trust[k]>30)),p=LL(rnd(55,57.5),rnd(25,26.4));if(f){vo('unkair');G.thr.push({id:nid(),k:'drone',friend:f,x:p.x,y:p.y,tk:'b',tid:b.id,d:999,inb:0,wait:0,h:0,ided:0})}}
 if(G.t>=G.nDay){G.nDay+=1440;const m=share('m'),dr=share('d'),nv=share('n'),st=G.stock;st.ascm=Math.min(160,st.ascm+Math.round(10*m*pace('truck')));st.bm=Math.min(60,st.bm+Math.round(4*m*pace('bm')));st.drone=Math.min(420,st.drone+Math.round(34*dr*pace('drone')));st.mine=Math.min(80,st.mine+Math.round(8*nv));st.boat=Math.min(50,st.boat+Math.round(7*nv));
}
 for(let i=G.due.length;i--;){const d=G.due[i];if(G.t>=d.t){G.due.splice(i,1);const p=LANE_IN[0];const s=mkShip(d.cls,d.side,d.name,p,{h:3.14});orderShip(s,{k:'move',...LL(57.2,25.2)});say(`${d.name} has arrived from the Arabian Sea.`,'good',s)}}
}
function attack(heat,day){CUR=[];
 const seen=G.ships.filter(s=>(free(s)&&s.ph!=='load'||isWar(s))&&enemySees(s)),r=R();
 if(r<.14&&day>.6){const z=R(),L=G.land.filter(l=>l.w!=='cr'),cv=z<.4,ld=!cv&&z<.62&&L.length>0,b=pick(cv?G.civ.filter(c=>c.side==='G'):ld?L:G.bases),TK=cv?'c':ld?'l':'b',k=G.sites.filter(s=>s.k==='bm'&&!s.dst),d=G.sites.filter(s=>s.k==='drone'&&!s.dst);let n=0;if(k.length)for(let i=0;i<ri(1,2+heat*3|0);i++)n+=throwT('bm',pick(k),TK,b.id,rnd(20,24));if(d.length)for(let i=0;i<ri(2,5+heat*5|0);i++)n+=throwT('drone',pick(d),TK,b.id,rnd(0,8));if(n){vo(cv?'drones':'base');const z=report();say(`Attack on ${b.name}: ${z.txt}.`,'bad',z.at||b)}return}
 if(!seen.length)return;const tk=seen.filter(isTank),wr=seen.filter(isWar);const g=tk.length&&(R()<.78||!wr.length)?(R()<.6?tk.sort((a,b)=>escorted(a)-escorted(b))[0]:pick(tk)):pick(wr.length?wr:tk);
 let n=0;const big=R()<(.12+heat*.25)*(basesOf('h').length?1:.25),lead=G.sites.filter(s=>(s.k==='coast'||s.k==='truck')&&D(s,g)<SITE[s.k].r&&s.cd<=G.t&&!s.dst&&s.st!=='hide');
 const dr=G.sites.filter(s=>s.k==='drone'&&!s.dst);const mix=R();
 if(lead.length&&mix<.72){const m=big?ri(4,7):ri(1,2+heat*2|0);const L=lead.sort(()=>R()-.5).slice(0,big?3:1);for(let i=0;i<m;i++){const q=L[i%L.length];n+=throwT('ascm',q,'s',g.id,big?rnd(0,2):i*.4);q.known=q.k==='truck'?G.t+90:1;q.cd=G.t+rnd(120,240);if(q.k==='truck')q.mvAt=G.t+rnd(40,100);fx('launch',q.x,q.y)}}
 if(dr.length&&(mix>.55||big)){const q=pick(dr),m=big?ri(6,12):ri(2,4+heat*4|0);for(let i=0;i<m;i++)n+=throwT('drone',q,'s',g.id,i*.8);if(R()<.35)q.known=1}
 if(big&&isWar(g)&&CLS[g.cls].big){const k=G.sites.filter(s=>s.k==='bm'&&!s.dst);if(k.length)n+=throwT('bm',pick(k),'s',g.id)}
 if(n){vo(big?'barrage':CUR.some(c=>c.k==='ascm')?'missile':'drones');const z=report();say(`${big?'Large barrage':'Attack'} on ${g.name}: ${z.txt}.`,'bad',z.at||g)}}
function minute(){
 for(const q of G.sites){if(q.known>1&&G.t>q.known)q.known=0;
  // launchers hide inland, drive to a firing spot near the coast, shoot, then drive off again
  if(q.k==='truck'&&!q.dst){q.st||='hide';q.mvAt||=G.t+rnd(60,600);if(G.t>q.mvAt){const out=q.st==='hide',p=out?spot(q,10,75,0,11):spot(q,12,70,18,50);if(p){q.dst=p;q.st=out?'go':'back'}else q.mvAt=G.t+90}}
  if(q.dst){const d=D(q,q.dst);if(d<.8){q.dst=null;if(q.k==='truck'){q.st=q.st==='go'?'fire':'hide';q.mvAt=G.t+(q.st==='fire'?rnd(240,800):rnd(300,900)*(2-alive('fuel')))}else if(q.known)q.known=1}else{q.x+=(q.dst.x-q.x)/d*.7;q.y+=(q.dst.y-q.y)/d*.7}}}
 for(const q of G.sites)if(q.k==='depot'&&q.hp<SITE.depot.hp)q.hp=Math.min(SITE.depot.hp,q.hp+.04);
 for(const c of G.civ)c.hp=Math.min(100,c.hp+.03);
 for(const b of G.bases){b.rwy=Math.min(100,b.rwy+.07);b.ad=Math.min(100,b.ad+.04);if(b.pac<24&&R()<.004)b.pac+=4}
 for(const h of[...G.bases,...G.ships.filter(s=>s.air)])for(const k in h.air)rotate(h.air[k],k);
 for(const s of G.ships)if(isWar(s)&&s.hp<CLS[s.cls].hp)s.hp=Math.min(CLS[s.cls].hp,s.hp+.012);
 G.susp=G.susp.filter(z=>G.t-z.t<1440);G.orig=G.orig.filter(z=>G.t-z.t<90);
 if(Math.floor(G.t)%4===0){autoStrike();if(G.auto){autoAir();for(const p of G.pats)runPat(p)}}
 for(const a of G.air){if(a.ord.k!=='patrol')continue;
  if(a.pat){const p=G.pats.find(q=>q.id===a.pat);if(!p){a.pat=0;continue}if(p.role==='mine'){if(D(a,a.ord)<8&&R()<.08){const L=[...LANE_IN,...LANE_OUT].flatMap((q,i,A)=>{const n=A[i+1];return n&&i!==LANE_IN.length-1?[0,.25,.5,.75].map(f=>({x:q.x+(n.x-q.x)*f,y:q.y+(n.y-q.y)*f})):[]}).filter(q=>D(q,p)<50);if(L.length)Object.assign(a.ord,pick(L))}}else{a.ord.x=p.x;a.ord.y=p.y}}
  if((a.hf||a.bomb)&&a.side==='US'){const t=G.ships.filter(s=>s.side==='IR'&&s.ided&&s.seen&&(!CLS[s.cls].sub||AIR[a.ty].helo)&&D(s,a)<45&&!G.air.some(b=>b!==a&&b.ord.tgt===s.id)).sort((x,y)=>D(x,a)-D(y,a))[0];if(t)a.ord={k:'go',tgt:t.id,x:t.x,y:t.y,back:{x:a.ord.x,y:a.ord.y}}}}
 breakdowns();satTick();bombers();produce();
 for(const L of G.land){L.hp=Math.min(100,L.hp+.05);if(L.dst){const d=D(L,L.dst);if(d<.8){L.dst=null;say(`${L.name} is set up and ready.`,'good',L)}else{L.x+=(L.dst.x-L.x)/d*.7;L.y+=(L.dst.y-L.y)/d*.7}}const m=LTYPE[L.w].max;if(L[L.w]<m&&R()<(L.w==='cr'?.5:.016))L[L.w]++}if(Math.floor(G.t)%3===0)patrols();
 G.tdue=G.tdue.filter(t=>{if(G.t<t)return true;G.teams=Math.min(2,G.teams+1);return false});
 for(const s of G.ships){if(s.taken)conf(-.0012);if(s.side==='US'&&!s.lowv&&(CLS[s.cls].sm)&&lowAmmo(s)<.28){s.lowv=1;vo('low');say(`${s.name} is running low on missiles.`,'bad',s)}}
 if(G.hold)conf(-.004);if(G.conf>60)conf(-.0045);
 // allies think for themselves
 if(Math.floor(G.t)%20===0)for(const s of G.ships){if(s.side==='US'||!isWar(s)||s.ord.k==='leave')continue;
  if(s.ord.k!=='port'&&lowAmmo(s)<.22&&CLS[s.cls].sm+CLS[s.cls].es+CLS[s.cls].ram>0){const p=PORTS.map((p,i)=>[D(p,s),i]).sort((a,b)=>a[0]-b[0])[0][1];orderShip(s,{k:'port',port:p});say(`${s.name}: Below minimum weapons. Heading to ${PORTS[p].n} to rearm.`,'say',s);continue}
  if(s.ord.k==='port'||s.asked>G.t)continue;
  if(CLS[s.cls].mine){const m=G.mines.filter(m=>m.seen).sort((a,b)=>D(a,s)-D(b,s))[0];if(m)orderShip(s,{k:'move',x:m.x+5,y:m.y});else if(s.ord.k==='hold'&&R()<.15)orderShip(s,{k:'move',...pick([...LANE_IN.slice(4,8),...LANE_OUT.slice(1,5)])});continue}
  const t=byId(s.ord.tgt),inZone=q=>q.x>LL(54.2,0).x&&q.x<LL(57.4,0).x;if(s.ord.k==='escort'&&t&&inZone(t))continue;
  const taken=new Set(G.ships.filter(w=>w.id!==s.id&&w.ord.k==='escort').map(w=>w.ord.tgt));const q=G.ships.filter(q=>free(q)&&q.ph!=='load'&&inZone(q)&&!taken.has(q.id)).sort((a,b)=>D(a,s)-D(b,s))[0];if(q)orderShip(s,{k:'escort',tgt:q.id})}
 if(G.conf<=0)return finish(false,'Shipping companies have given up on the strait.');
 if(!G.sites.some(s=>!['sam','radar','fact','supp','gov'].includes(s.k))&&!G.thr.some(t=>!t.friend))return finish(true,'Every launcher and base is gone. The attacks have ended.');
 if(G.t>=360+G.days*1440)finish(G.conf>=40,G.conf>=40?'The campaign is over and the oil is still moving.':'You lasted, but shipping confidence is below the 40% line.')
}
function finish(win,why){if(G.over)return;G.over={win,why}}
