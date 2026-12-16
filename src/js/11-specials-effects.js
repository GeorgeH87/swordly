// ===== Specials
function castFire(){play('fire');const e=P.e,l=P.ab.fire,f=fwd(e);const c=new V3(e.pos.x+f.x*2.3,0,e.pos.z+f.z*2.3);clampArena(c,1);
  makeFire(c,2+0.5*l,10+l*5,5,7+6*l+level*1.2);sparks(new V3(c.x,0.5,c.z),0xff8a2a,18);shake=0.15;
  e.atk={...playerAtk(),strike:0.15,rec:0.15,cd:0};e.state='strike';e.stateT=0;}
function makeFire(c,r,n,t,dps){const g=new THREE.Group();g.position.copy(c);scene.add(g);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color:0xff5a10,transparent:true,opacity:0.4,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=0.04;g.add(disc);
  const fl=[];for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),d=Math.sqrt(Math.random())*r*0.9;
    const m=new THREE.Mesh(G.cone,new THREE.MeshBasicMaterial({color:pick([0xff7a1a,0xffb22a,0xff4a10,0xffd84a]),transparent:true,opacity:0.9}));
    m.position.set(Math.sin(a)*d,0.3,Math.cos(a)*d);m.userData.s=rand(0.18,0.32);g.add(m);fl.push(m);}
  fires.push({g,disc,fl,c,r,t,tick:0,dps});}
function castWhirl(){play('whirl');const e=P.e;P.spinT=0.5;P.spinHits=[0.12,0.34];e.invuln=Math.max(e.invuln,0.2);e.state='idle';}
function whirlHit(){const e=P.e,a=playerAtk(),l=P.ab.whirl,reach=a.range+0.7;addSlash(e,reach,Math.PI*2-0.01);let hit=false,n=0;
  for(const t of enemies){if(t.dead||t.spawnT<1)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<=reach+t.radius&&applyDamage(t,a.dmg*(0.8+0.3*l),e.pos,10,e)){hit=true;if(t.dead)n++;}}
  if(hit)hitStop=0.05;featSwing(n);}
function castFrost(){play('frost');const e=P.e,l=P.ab.frost,r=5.5+l;
  const m=new THREE.Mesh(new THREE.RingGeometry(0.85,1,48),new THREE.MeshBasicMaterial({color:0x9fe6ff,transparent:true,opacity:0.8,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(e.pos.x,0.1,e.pos.z);scene.add(m);waves.push({m,r,t:0});
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;sparks(new V3(e.pos.x+Math.sin(a)*2,0.4,e.pos.z+Math.cos(a)*2),0xbff0ff,1);}
  for(const t of enemies){if(t.dead||t.spawnT<1)continue;if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<=r+t.radius){applyDamage(t,8+6*l+level,e.pos,4,e);t.slow=2.5+l;}}
  shake=0.2;e.atk={...playerAtk(),strike:0.15,rec:0.2,cd:0};e.state='strike';e.stateT=0;}
function tryAbility(k){if(k==='fort'){tryBuildFort();return;}if(k==='blade'){cycleBlade();return;}const e=P.e;if(state!=='play'||e.dead||P.ab[k]<=0||P.abCd[k]>0||P.dodgeT>0||P.spinT>0)return;
  if(k==='fire')castFire();else if(k==='whirl')castWhirl();else castFrost();P.abCd[k]=ABIL[k].cd[P.ab[k]];}
function updateSpecials(dt){
  for(const f of fires){f.t-=dt;f.tick-=dt;const fade=Math.min(1,f.t);
    for(const m of f.fl){const s=m.userData.s*fade;m.scale.set(s,s*rand(2,3.6),s);m.position.y=m.scale.y*0.5;}f.disc.material.opacity=0.4*fade;
    if(f.tick<=0){f.tick=0.4;for(const t of enemies){if(t.dead||t.spawnT<1)continue;if(Math.hypot(t.pos.x-f.c.x,t.pos.z-f.c.z)<=f.r+t.radius){t.burn=2.5;t.burnDps=f.dps*0.5;dot(t,f.dps*0.4,'#ff9a3a');}}}
    if(f.t<=0){scene.remove(f.g);f.disc.geometry.dispose();f.g.traverse(o=>{if(o.material)o.material.dispose();});}}
  fires=fires.filter(f=>f.t>0);relicTick(dt);
  for(const w of waves){w.t+=dt;const k=Math.min(1,w.t/0.4);w.m.scale.setScalar(0.5+k*w.r);w.m.material.opacity=0.8*(1-k);if(k>=1)scene.remove(w.m);}
  waves=waves.filter(w=>w.t<0.4);
  for(const t of enemies){if(t.dead)continue;if(t.burn>0){t.burn-=dt;t.burnTick=(t.burnTick||0)-dt;
    if(Math.random()<dt*10)sparks(new V3(t.pos.x+rand(-.2,.2),rand(0.8,2),t.pos.z+rand(-.2,.2)),0xff7a1a,1);
    if(t.burnTick<=0){t.burnTick=0.5;dot(t,t.burnDps*0.5,'#ff9a3a');}}}
  for(const k in P.abCd)P.abCd[k]-=dt;
}
function fireArrow(e){if(e.k==='staff'){fireOrb(e);return;}play('bow',e.pos,0.05);
  const g=new THREE.Group();g.add(M(G.cyl,mat(0x7a5a3a),0.014,0.75,0.014));g.add(M(G.cone4,mat(0xaaaaaa),0.035,0.12,0.035,0,0.42,0));
  g.add(M(G.box,mat(0xeeeeee),0.005,0.12,0.06,0,-0.32,0));g.rotation.x=Math.PI/2;
  const w=new THREE.Group();w.add(g);const fv=fwd(e);w.position.set(e.pos.x+fv.x*0.6,(e.pos.y||0)+1.45*e.scale,e.pos.z+fv.z*0.6);w.rotation.y=e.facing;scene.add(w);
  arrows.push({m:w,v:new V3(fv.x*15,0,fv.z*15),dmg:e.atk.dmg,life:2,team:e.ally?'ally':'enemy',by:e});
}
const slashGeo=new Map(),slashPool=[];
for(let i=0;i<28;i++){const m=new THREE.Mesh(G.ring,new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;
  const g=new THREE.Group();g.add(m);g.visible=false;scene.add(g);slashPool.push({g,m,t:0});}
let slashIdx=0;
function addSlash(e,reach,arc){
  const r=Math.round(reach*4)/4,a=Math.round(arc*10)/10,k=r+'_'+a;let geo=slashGeo.get(k);
  if(!geo){geo=new THREE.RingGeometry(0.5,r,24,1,-Math.PI/2-a/2,a);slashGeo.set(k,geo);}
  const s=slashPool[slashIdx++%slashPool.length];s.m.geometry=geo;s.m.material.color.setHex(e.isPlayer?(P.bladeSel?BLADES[P.bladeSel].c:0xffffff):e.ally?0x9dffb5:0xff6a4a);
  s.g.position.set(e.pos.x,1.0*e.scale,e.pos.z);s.g.rotation.y=e.facing;s.g.visible=true;s.t=0.16;s.m.material.opacity=0.45;
}
const sparkMats={},sparkPool=[];let sparkIdx=0;
for(let i=0;i<220;i++){const m=new THREE.Mesh(G.spark,FM.i);m.visible=false;scene.add(m);sparkPool.push({m,v:new V3(),l:0});}
function sparks(p,c,n){const mt=sparkMats[c]||(sparkMats[c]=new THREE.MeshBasicMaterial({color:c}));
  for(let i=0;i<n;i++){const s=sparkPool[sparkIdx++%sparkPool.length];s.m.material=mt;s.m.position.copy(p);s.m.visible=true;s.v.set(rand(-4,4),rand(1,5),rand(-4,4));s.l=rand(0.3,0.6);}}
function floatText(p,txt,color,size){if(texts.length>45&&size<20)return;const d=document.createElement('div');d.className='dmg';d.textContent=txt;d.style.color=color;d.style.fontSize=size+'px';fx.appendChild(d);texts.push({el:d,p:p.clone(),t:0});}
function spawnOrb(p){const m=new THREE.Mesh(G.orb,mat(0x3ee06a,{emissive:0x18a040,emissiveIntensity:0.8}));m.position.set(p.x,0.5,p.z);scene.add(m);orbs.push({m,t:0});}

