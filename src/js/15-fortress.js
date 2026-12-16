// ===== Festung
const FT={n:['Holzpalisade','Steinmauer','Verstärkte Steinmauer','Eisenbollwerk'],hp:[140,240,360,520],arm:[0,0.12,0.24,0.35],h:[1.9,2.1,2.35,2.6],up:[110,190,290],rIn:3.0,rOut:3.7};
const FORT_COST=150,SEGN=12,SEGW=Math.PI*2/SEGN,FDARK=new THREE.Color(0x2a221c),POST_ORDER=[6,3,9,1,11,5,7,2,10,4,8],_ap=new V3();
const fort={on:false,tier:0,x:0,z:0,g:null,segs:[],rise:1,doorOpen:0,doors:[],tex:null,mats:null,mid:(FT.rIn+FT.rOut)/2,tipped:false};
const segIdx=a=>((Math.round(a/SEGW)%SEGN)+SEGN)%SEGN;
const fortAng=p=>Math.atan2(p.x-fort.x,p.z-fort.z);
const fortDist=p=>Math.hypot(p.x-fort.x,p.z-fort.z);
const fortIn=p=>fort.on&&fortDist(p)<fort.mid;
const segPt=(i,r,y=0)=>new V3(fort.x+Math.sin(i*SEGW)*r,y,fort.z+Math.cos(i*SEGW)*r);
const fortH=()=>FT.h[fort.tier];
function fortPct(){if(!fort.on)return 0;let a=0,b=0;for(const s of fort.segs){a+=s.hp;b+=s.max;}return Math.round(a/b*100);}
function fortTex(){if(fort.tex)return;const mk=(c,rx,ry)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;};
  fort.tex={brick:mk(cv(256,(x,s)=>PAINT.bricks(x,s,'#bdb29e','#6e675c')),1.3,1),wood:mk(cv(256,PAINT.planks),1,1),floor:mk(cv(256,PAINT.cobble),3,3)};
  fort.mats={iron:mat(0x2a2a2e,{metalness:.7,roughness:.45}),rubble:mat(0x8a8274,{flatShading:true}),wood:mat(0x7a5232,{map:fort.tex.wood,roughness:.9}),
    floor:mat(0xcfc6b6,{map:fort.tex.floor,roughness:1,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})};}
function removeFortMeshes(){if(!fort.g)return;scene.remove(fort.g);for(const s of fort.segs){(s.mats||[]).forEach(m=>m.dispose());if(s.bar)s.bar.remove();s.bar=null;}
  if(fort.floorGeo)fort.floorGeo.dispose();if(fort.bannerMat)fort.bannerMat.dispose();fort.g=null;fort.doors=[];}
function buildFortMeshes(){fortTex();removeFortMeshes();
  const t=fort.tier,h=FT.h[t],th=FT.rOut-FT.rIn,mid=fort.mid,w=2*mid*Math.sin(SEGW/2)+0.04,g=new THREE.Group();g.position.set(fort.x,0,fort.z);
  fort.floorGeo=new THREE.CircleGeometry(FT.rIn+0.05,40);const fl=new THREE.Mesh(fort.floorGeo,fort.mats.floor);fl.rotation.x=-Math.PI/2;fl.position.y=0.03;fl.receiveShadow=true;g.add(fl);
  fort.bannerMat=mat(P.look?P.look.cape:0x9e1b1b,{side:THREE.DoubleSide,roughness:.9});
  const baseCol=[0xa0703f,0xffffff,0xd6cfc3,0xaea9a1][t],iron=fort.mats.iron;fort.doors=[];
  fort.segs.forEach((s,i)=>{
    const sg=new THREE.Group();sg.rotation.y=i*SEGW;g.add(sg);const body=new THREE.Group();sg.add(body);
    const m=t===0?mat(baseCol,{map:fort.tex.wood,roughness:.9}):mat(baseCol,{map:fort.tex.brick,roughness:.85});const mats=[m];
    const add=o=>{o.receiveShadow=true;body.add(o);return o;};const tower=i===0||i===1;
    if(t===0){const ph=h+(tower?0.7:0.25),pr=tower?0.3:0.21;add(M(G.cyl6,m,pr,ph,pr,-w/2,ph/2,mid));add(M(G.cone8,m,pr*1.1,0.4,pr*1.1,-w/2,ph+0.2,mid));}
    else{const ph=h+(tower?0.8:0.3),pr=th*(tower?0.78:0.6);add(M(G.cyl,m,pr,ph,pr,-w/2,ph/2,mid));
      for(let k=0;k<6;k++){const a=k/6*Math.PI*2;add(M(G.box,m,0.2,0.32,0.2,-w/2+Math.sin(a)*pr*0.82,ph+0.16,mid+Math.cos(a)*pr*0.82));}
      if(t===3)add(M(G.cyl,iron,pr*1.05,0.12,pr*1.05,-w/2,ph*0.55,mid));}
    if(i===0){const dm=mat(0x6b4426,{map:fort.tex.wood,roughness:.9});mats.push(dm);const half=(w-0.7)/2;
      for(const sd of[-1,1]){const pv=new THREE.Group();pv.position.set(sd*(w/2-0.35),0,mid);body.add(pv);
        pv.add(M(G.box,dm,half,h*0.85,0.12,-sd*half/2,h*0.425,0));pv.add(M(G.box,iron,half,0.08,0.15,-sd*half/2,h*0.22,0));pv.add(M(G.box,iron,half,0.08,0.15,-sd*half/2,h*0.62,0));fort.doors.push({pv,sd});}}
    else if(t===0){const n=6;for(let k=0;k<n;k++){const x=-w/2+(k+0.5)*w/n,hh=h*rand(0.94,1.04);add(M(G.cyl6,m,0.15,hh,0.15,x,hh/2,mid));add(M(G.cone8,m,0.16,0.32,0.16,x,hh+0.16,mid));}
      add(M(G.box,fort.mats.wood,w,0.1,0.5,0,h-0.42,mid-0.34));add(M(G.box,fort.mats.wood,w,0.12,0.08,0,h*0.45,mid+0.17));}
    else{add(M(G.box,m,w,h,th,0,h/2,mid));const nm=t>=2?4:3;for(let k=0;k<nm;k++)add(M(G.box,m,0.34,0.42,0.24,-w/2+(k+0.5)*w/nm,h+0.21,mid+th/2-0.12));
      if(t>=2)add(M(G.box,m,0.5,h*0.55,0.22,0,h*0.275,FT.rOut+0.06));
      if(t===3){add(M(G.box,iron,w+0.02,0.1,th+0.04,0,h*0.3,mid));add(M(G.box,iron,w+0.02,0.1,th+0.04,0,h*0.78,mid));}
      if(i%3===0)add(M(G.plane,fort.bannerMat,0.55,0.95,1,w*0.28,h*0.58,FT.rOut+0.03));}
    const rub=new THREE.Group();for(let k=0;k<5;k++){const r=M(G.rock,fort.mats.rubble,rand(0.22,0.42),rand(0.14,0.28),rand(0.22,0.42),rand(-w/2,w/2),0.08,mid+rand(-0.35,0.35));r.rotation.set(rand(0,3),rand(0,3),rand(0,3));rub.add(r);}
    rub.visible=false;sg.add(rub);
    s.g=body;s.rub=rub;s.mats=mats;s.base=mats.map(x=>x.color.clone());
    s.bar=document.createElement('div');s.bar.className='ebar wall';s.bar.innerHTML='<i></i>';s.bar.style.display='none';fx.appendChild(s.bar);segLook(i);});
  fort.g=g;scene.add(g);}
function segLook(i){const s=fort.segs[i];if(!s||!s.g)return;const dead=s.hp<=0;s.g.visible=!dead;s.rub.visible=dead;if(dead)return;
  const k=s.hp/s.max;s.mats.forEach((m,j)=>m.color.copy(s.base[j]).lerp(FDARK,(1-k)*0.6));}
function placeFort(x,z,anim){const d=Math.hypot(x,z),mx=R-FT.rOut-0.8;if(d>mx){x*=mx/d;z*=mx/d;}
  removeFortMeshes();fort.x=x;fort.z=z;fort.on=true;fort.segs=[];const hp=FT.hp[fort.tier];for(let i=0;i<SEGN;i++)fort.segs.push({hp,max:hp,hitT:0,flash:0});
  buildFortMeshes();fort.rise=anim?0:1;fort.g.position.y=anim?-(fortH()+0.8):0;fort.doorOpen=0;
  for(const t of[P.e,...allies,...enemies])if(!t.dead&&t.post==null)fortCollide(t,!!(t.isPlayer||t.ally));
  assignPosts();if(anim){play('build');toast(FT.n[fort.tier]+' errichtet! Zieh dich durchs Tor zurück');shake=0.2;}}
function fortReset(){removeFortMeshes();fort.on=false;fort.tier=0;fort.segs=[];fort.tipped=false;}
function destroyFort(){toast('Die Festung ist gefallen!');for(const a of allies)if(a.post!=null)unpost(a);fort.on=false;removeFortMeshes();fort.segs=[];}
function collapse(i){const s=fort.segs[i];s.hp=0;segLook(i);const p=segPt(i,fort.mid,0.6);sparks(p,0x9a8a70,22);
  for(let k=0;k<3;k++)emitSmoke({x:p.x,y:0.6,z:p.z,s:2.2,c:0x9a8a70,k:0.55});play('crumble',p);shake=Math.max(shake,fortDist(P.e.pos)<9?0.35:0.12);
  toast(i===0?'Das Festungstor ist zerschlagen!':'Ein Mauerstück ist eingestürzt!');assignPosts();
  if(fort.segs.every(x=>x.hp<=0))destroyFort();}
function fortDamage(i,dmg,src){const s=fort.segs[i];if(!fort.on||!s||s.hp<=0)return;dmg=Math.max(1,Math.round(dmg*(1-FT.arm[fort.tier])*rand(0.9,1.1)));s.hp-=dmg;s.hitT=3.5;s.flash=0.12;
  const a=Math.atan2(src.x-fort.x,src.z-fort.z),side=fortDist(src)<fort.mid?FT.rIn:FT.rOut,p=new V3(fort.x+Math.sin(a)*side,rand(0.6,1.6),fort.z+Math.cos(a)*side);
  sparks(p,fort.tier?0xb8ad98:0x8a6038,5);floatText(p,String(dmg),'#e2d3b4',15);play('wallhit',p,0.07);
  if(s.hp<=0)collapse(i);else segLook(i);}
function repairCost(){return Math.max(10,Math.round((1-fortPct()/100)*(90+fort.tier*40)));}
function repairFort(){for(let i=0;i<SEGN;i++){const s=fort.segs[i];s.hp=s.max;segLook(i);}assignPosts();}
function fortCollide(e,friendly){if(!fort.on)return;const dx=e.pos.x-fort.x,dz=e.pos.z-fort.z,d=Math.hypot(dx,dz)||0.001,r=e.radius;
  if(d<FT.rIn-r||d>FT.rOut+r)return;const i=segIdx(Math.atan2(dx,dz));if(fort.segs[i].hp<=0||(i===0&&friendly))return;
  const nd=d<fort.mid?FT.rIn-r:FT.rOut+r;e.pos.x=fort.x+dx/d*nd;e.pos.z=fort.z+dz/d*nd;}
function wallBetweenSeg(p,q){if(!fort.on)return null;const m=fort.mid,px=p.x-fort.x,pz=p.z-fort.z,qx=q.x-fort.x,qz=q.z-fort.z,dp=Math.hypot(px,pz),dq=Math.hypot(qx,qz);
  if((dp<m)===(dq<m))return null;const ix=dp<m?px:qx,iz=dp<m?pz:qz,vx=(dp<m?qx:px)-ix,vz=(dp<m?qz:pz)-iz;
  const A=vx*vx+vz*vz||1,B=2*(ix*vx+iz*vz),C=ix*ix+iz*iz-m*m,t=(-B+Math.sqrt(Math.max(0,B*B-4*A*C)))/(2*A);
  const i=segIdx(Math.atan2(ix+vx*t,iz+vz*t));return fort.segs[i].hp>0?i:null;}
function avoidFort(e,tx,tz){const px=e.pos.x-fort.x,pz=e.pos.z-fort.z,vx=tx-e.pos.x,vz=tz-e.pos.z,L2=vx*vx+vz*vz||1;
  const t=clamp(-(px*vx+pz*vz)/L2,0,1),qx=px+vx*t,qz=pz+vz*t,clr=FT.rOut+e.radius+0.25;if(Math.hypot(qx,qz)>=clr)return[tx,tz];
  const ea=Math.atan2(px,pz),ta=Math.atan2(tx-fort.x,tz-fort.z),sg=Math.sign(angDiff(ea,ta))||1,wa=ea+sg*0.75,rr=Math.max(clr+0.5,Math.hypot(px,pz));
  return[fort.x+Math.sin(wa)*rr,fort.z+Math.cos(wa)*rr];}
function routeTo(e,tx,tz,friendly){const eIn=fortIn(e.pos),tIn=Math.hypot(tx-fort.x,tz-fort.z)<fort.mid;
  if(eIn===tIn)return eIn?[tx,tz]:avoidFort(e,tx,tz);
  const ea=fortAng(e.pos);let o=-1,bd=9;for(let i=0;i<SEGN;i++){if(fort.segs[i].hp>0&&!(friendly&&i===0))continue;const d=Math.abs(angDiff(ea,i*SEGW));if(d<bd){bd=d;o=i;}}
  if(o<0)return null;const oa=o*SEGW;
  if(bd<SEGW*0.32){const rr=eIn?FT.rOut+e.radius+0.6:FT.rIn-e.radius-0.6;return[fort.x+Math.sin(oa)*rr,fort.z+Math.cos(oa)*rr];}
  const rr=eIn?FT.rIn-e.radius-0.5:FT.rOut+e.radius+0.6,wx=fort.x+Math.sin(oa)*rr,wz=fort.z+Math.cos(oa)*rr;
  return eIn?[wx,wz]:avoidFort(e,wx,wz);}
function pickSiegeSeg(e,nearest){const eIn=fortIn(e.pos),ea=fortAng(e.pos);let i=null;
  if(nearest){if(e.siegeSeg!=null&&fort.segs[e.siegeSeg]&&fort.segs[e.siegeSeg].hp>0)i=e.siegeSeg;
    else{let bd=9;for(let j=0;j<SEGN;j++){if(fort.segs[j].hp<=0)continue;const d=Math.abs(angDiff(ea,j*SEGW));if(d<bd){bd=d;i=j;}}e.siegeSeg=i;}}
  else i=segIdx(ea);
  if(i==null||fort.segs[i].hp<=0)return null;
  const sa=nearest?i*SEGW+(e.sa||0):i*SEGW+clamp(angDiff(i*SEGW,ea),-SEGW*0.4,SEGW*0.4),rr=eIn?FT.rIn-e.radius-0.12:FT.rOut+e.radius+0.12;
  return{i,x:fort.x+Math.sin(sa)*rr,z:fort.z+Math.cos(sa)*rr,fx:fort.x+Math.sin(sa)*fort.mid,fz:fort.z+Math.cos(sa)*fort.mid};}
function unpost(e){e.post=null;if(fort.on){const a=fortAng(e.pos),rr=FT.rIn-0.8;e.pos.set(fort.x+Math.sin(a)*rr,0,fort.z+Math.cos(a)*rr);}else e.pos.y=0;
  sparks(new V3(e.pos.x,0.5,e.pos.z),0x9a8a70,6);}
function assignPosts(){for(const a of allies)if(a.post!=null&&(!fort.on||!fort.segs[a.post]||fort.segs[a.post].hp<=0))unpost(a);
  if(!fort.on)return;const used=new Set(allies.filter(a=>a.post!=null).map(a=>a.post));
  for(const a of allies){if(a.dead||a.k!=='bow'||a.post!=null)continue;const i=POST_ORDER.find(j=>!used.has(j)&&fort.segs[j].hp>0);if(i===undefined)break;a.post=i;used.add(i);a.state='idle';}}
function updatePosted(e,dt){const s=fort.on&&fort.segs[e.post];if(!s||s.hp<=0){unpost(e);return;}
  const a=e.post*SEGW,pr=fort.tier===0?fort.mid-0.3:fort.mid-0.05;
  e.pos.set(fort.x+Math.sin(a)*pr,fortH()-(fort.tier===0?0.37:0)+(fort.g?fort.g.position.y:0),fort.z+Math.cos(a)*pr);
  e.cd-=dt;e.flash-=dt;e.vel.set(0,0,0);e.kb.set(0,0,0);e.move=0;e.blocking=false;
  let foe=null,bd=19;for(const t of enemies){if(t.dead||t.spawnT<1)continue;const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);if(d<bd){bd=d;foe=t;}}
  const fa=foe?Math.atan2(foe.pos.x-e.pos.x,foe.pos.z-e.pos.z):a;e.facing+=angDiff(e.facing,fa)*Math.min(1,dt*8);
  if(foe&&e.state==='idle'&&e.cd<=0)startAttack(e,{...e.W,dmg:e.W.dmg*e.dmgMul*1.15,wind:e.W.wind*0.85,cd:e.W.cd+rand(0.2,0.6)});
  stepAttack(e,dt);animate(e,dt);}
function allyFoe(e){let best=null,bd=1e9;const pin=fort.on&&fortIn(P.e.pos);
  for(const t of enemies){if(t.dead||t.spawnT<1)continue;
    if(pin&&!e.ranged){if(fortDist(t.pos)>FT.rOut+2.4)continue;}else if(Math.hypot(t.pos.x-P.e.pos.x,t.pos.z-P.e.pos.z)>15)continue;
    const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);if(d<bd){bd=d;best=t;}}return best;}
function updateFort(dt){if(!fort.on||!fort.g)return;
  if(fort.rise<1){fort.rise=Math.min(1,fort.rise+dt/1.1);const k=1-Math.pow(1-fort.rise,3);fort.g.position.y=-(fortH()+0.8)*(1-k);
    if(Math.random()<0.6){const a=rand(0,Math.PI*2);sparks(new V3(fort.x+Math.sin(a)*fort.mid,0.1,fort.z+Math.cos(a)*fort.mid),0x9a8a6a,1);}}
  let near=false;const gp=segPt(0,fort.mid);for(const t of[P.e,...allies]){if(t.dead||t.post!=null)continue;if(Math.hypot(t.pos.x-gp.x,t.pos.z-gp.z)<2.6){near=true;break;}}
  fort.doorOpen+=((near?1:0)-fort.doorOpen)*Math.min(1,dt*6);for(const d of fort.doors)d.pv.rotation.y=-d.sd*fort.doorOpen*1.45;
  for(const s of fort.segs){s.hitT-=dt;if(state!=='play'&&s.bar)s.bar.style.display='none';
    if(s.flash>0){s.flash-=dt;const k=Math.max(0,s.flash/0.12)*0.35;for(const m of s.mats)m.emissive.setRGB(k,k*0.8,k*0.6);}}}
function tryBuildFort(){if(state!=='play'||fort.on||P.e.dead)return;
  if(P.gold<FORT_COST){toast('Zu wenig Gold – die Festung kostet '+FORT_COST+' Gold');play('click');return;}
  P.gold-=FORT_COST;placeFort(P.e.pos.x,P.e.pos.z,true);unlock('fort');}
function fortShop(it){const g='Festung',t=fort.tier;
  if(!fort.on)it.push({g,title:'Festung errichten',d:'Steht ab dem nächsten Level in der Arenamitte. Im Kampf baust du sie mit Taste B direkt an deiner Position.',price:FORT_COST,ok:true,buy:()=>placeFort(0,0,false)});
  it.push({g,title:t<3?'Mauer verstärken: '+FT.n[t+1]:FT.n[3],d:t<3?FT.hp[t+1]+' statt '+FT.hp[t]+' LP je Mauerstück, '+Math.round(FT.arm[t+1]*100)+' % Schadensschutz, höhere Mauern. Repariert alles.':'Höchste Ausbaustufe erreicht',
    price:FT.up[t]||0,ok:t<3,lab:t<3?null:'Max',buy:()=>{fort.tier++;if(fort.on){for(const s of fort.segs){s.max=FT.hp[fort.tier];s.hp=s.max;}buildFortMeshes();assignPosts();}}});
  if(fort.on){const pct=fortPct();it.push({g,title:'Mauer ausbessern',d:'Festung bei '+pct+' %. Auch eingestürzte Stücke werden neu errichtet.',price:repairCost(),ok:pct<100,lab:pct<100?null:'Heil',buy:repairFort});}}
function updateFortOverlay(){const ft=$('fortTxt');
  if(!fort.on){ft.textContent='';if(!fort.tipped&&P.gold>=FORT_COST){fort.tipped=true;toast('Genug Gold! Taste B oder Festungs-Knopf: Festung errichten');}}
  else{const inside=fortIn(P.e.pos);ft.textContent='Festung '+fortPct()+' %'+(inside?' · geschützt':'');ft.style.color=inside?'#9fe6a0':'';
    for(let i=0;i<SEGN;i++){const s=fort.segs[i];if(!s.bar)continue;if(s.hitT>0&&s.hp>0){const p=toScreen(segPt(i,fort.mid,fortH()+0.7));s.bar.style.display='';s.bar.style.left=p.x+'px';s.bar.style.top=p.y+'px';
      s.bar.firstChild.style.width=(s.hp/s.max*100)+'%';}else s.bar.style.display='none';}}
  const fb=document.querySelector('.ab[data-k=fort]');fb.classList.toggle('on',!fort.on);fb.classList.toggle('poor',P.gold<FORT_COST);fb.querySelector('.pr').textContent=FORT_COST+' Gold';}

