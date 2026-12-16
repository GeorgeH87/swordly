// ===== Boss-Angriffe
const BSKILL={
  stomp:{n:'Bodenstampfer',tip:'Bodenstampfer – raus aus dem roten Kreis oder im letzten Moment wegrollen! Blocken hilft nicht.'},
  charge:{n:'Sturmangriff',tip:'Sturmangriff – weiche zur Seite aus! Danach ist der Boss benommen und nimmt 50 % mehr Schaden.'},
  summon:{n:'Wachen rufen',tip:'Der Boss ruft Wachen herbei – erst die Wachen oder gleich den Boss?'}
};
const seenSkills=new Set();let bossFx=[];
function bossKit(l){const n=l>=15?3:l>=10?2:1,s=shuffle(['stomp','charge','summon']).slice(0,n);
  if(!s.includes('stomp')&&!s.includes('charge'))s[0]=pick(['stomp','charge']);
  return{skills:s,cd:rand(3,4.5),cdMul:1,cur:null,summons:s.includes('summon')?[0.66,0.33]:[],enrage:l>=10};}
function bossSkillNames(e){return e.kit.skills.map(s=>BSKILL[s].n).join(', ');}
function telMat(){return new THREE.MeshBasicMaterial({color:0xff2a10,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});}
function telCircle(e,r){const g=new THREE.Group(),fill=new THREE.Mesh(new THREE.CircleGeometry(1,40),telMat()),edge=new THREE.Mesh(new THREE.RingGeometry(0.94,1,48),telMat());
  fill.rotation.x=edge.rotation.x=-Math.PI/2;fill.scale.setScalar(0.01);edge.scale.setScalar(r);g.add(fill,edge);g.position.set(e.pos.x,0.06,e.pos.z);scene.add(g);bossFx.push(g);return g;}
function telLine(e,len,w){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),telMat());
  m.rotation.x=-Math.PI/2;m.scale.set(w,len,1);m.position.set(0,0.06,len/2);g.add(m);g.position.set(e.pos.x,0,e.pos.z);scene.add(g);bossFx.push(g);return g;}
function rmFx(g){if(!g)return;scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});bossFx=bossFx.filter(x=>x!==g);}
function clearBossFx(){for(const g of bossFx.slice())rmFx(g);}
function bossEnd(e){const K=e.kit;if(K.cur){rmFx(K.cur.fx);K.cur=null;}}
function bossDmg(e){return e.W.dmg*e.dmgMul;}
function bossUpdate(e,dt){
  const K=e.kit;if(e.fight0==null)e.fight0=S.t;
  if(e.dazed>0){e.dazed-=dt;if(Math.random()<dt*14)sparks(new V3(e.pos.x+rand(-.4,.4),2.9*e.scale,e.pos.z+rand(-.4,.4)),0xffe24a,1);}
  if(K.enrage&&!e.raged&&e.hp<e.maxHp*0.5){e.raged=true;K.cdMul=0.6;e.speed*=1.2;e.windMul*=0.8;shake=Math.max(shake,0.3);play('rage',e.pos);
    floatText(new V3(e.pos.x,3.2*e.scale,e.pos.z),'Zorn!','#ff5a3a',26);toast(e.name+' gerät in Zorn – seine Angriffe kommen schneller!');}
  if(K.cur)return bossRun(e,dt);
  if(K.summons.length&&e.hp<e.maxHp*K.summons[0]&&e.state==='idle'){K.summons.shift();return bossStart(e,'summon',null);}
  K.cd-=dt;if(K.cd>0||e.state!=='idle'||e.stagger>0)return false;
  const foe=nearestFoe(e);if(!foe)return false;const d=Math.hypot(foe.pos.x-e.pos.x,foe.pos.z-e.pos.z);
  const opts=K.skills.filter(s=>s==='stomp'?d<5:s==='charge'?d>3.5&&d<15:false);
  if(!opts.length){K.cd=0.4;return false;}
  return bossStart(e,pick(opts),foe);
}
function bossStart(e,s,foe){
  const K=e.kit,c={s,t:0,ph:'tel'};K.cur=c;
  if(!seenSkills.has(s)){seenSkills.add(s);toast(BSKILL[s].tip);}
  e.vel.set(0,0,0);e.state='wind';e.stateT=0;
  if(s==='stomp'){c.tel=e.raged?0.85:1.15;c.r=4.6;c.fx=telCircle(e,c.r);play('rage',e.pos,0.05);}
  else if(s==='charge'){c.tel=e.raged?0.7:0.95;const d=Math.hypot(foe.pos.x-e.pos.x,foe.pos.z-e.pos.z);c.dir=Math.atan2(foe.pos.x-e.pos.x,foe.pos.z-e.pos.z);
    c.len=clamp(d+3,6,13);e.facing=c.dir;c.fx=telLine(e,c.len,1.9);c.fx.rotation.y=c.dir;play('heavy',e.pos,0.05);}
  else{c.tel=0.9;play('horn');floatText(new V3(e.pos.x,3.2*e.scale,e.pos.z),'Wachen, zu mir!','#ff9a6a',20);}
  e.atk={...e.W,wind:c.tel};return true;
}
function bossRun(e,dt){
  const K=e.kit,c=K.cur;c.t+=dt;e.move=0;
  if(c.ph==='tel'){const k=Math.min(1,c.t/c.tel),pulse=Math.sin(c.t*20);e.state='wind';e.stateT=Math.min(c.t,c.tel*0.999);
    if(c.s==='stomp'){const[fill,edge]=c.fx.children;fill.scale.setScalar(c.r*k);fill.material.opacity=0.1+0.22*k;edge.material.opacity=0.55+0.35*pulse;}
    else if(c.s==='charge'){if(c.t<c.tel*0.55){const f=nearestFoe(e);if(f){c.dir+=angDiff(c.dir,Math.atan2(f.pos.x-e.pos.x,f.pos.z-e.pos.z))*Math.min(1,dt*5);e.facing=c.dir;c.fx.rotation.y=c.dir;}}
      c.fx.children[0].material.opacity=0.12+0.3*k+0.08*pulse;}
    else if(Math.random()<0.5)sparks(new V3(e.pos.x,2.4*e.scale,e.pos.z),0xff6a3a,2);
    if(c.t>=c.tel){c.t=0;
      if(c.s==='stomp'){rmFx(c.fx);c.fx=null;bossStomp(e,c.r);c.ph='end';c.dur=0.4;}
      else if(c.s==='charge'){rmFx(c.fx);c.fx=null;c.ph='go';c.trav=0;c.hit=new Set();play('whirl',e.pos,0.05);}
      else{bossSummon(e);c.ph='end';c.dur=0.5;}}
    animate(e,dt);return true;}
  if(c.ph==='go'){const sp=18*dt,dx=Math.sin(c.dir)*sp,dz=Math.cos(c.dir)*sp,prev=e.pos.clone();e.state='strike';e.stateT=0;
    e.pos.x+=dx;e.pos.z+=dz;c.trav+=sp;e.move=6;e.facing=c.dir;
    if(Math.random()<0.7)sparks(new V3(e.pos.x+rand(-.3,.3),0.15,e.pos.z+rand(-.3,.3)),0x8a7a5a,2);
    for(const t of [P.e,...allies]){if(t.dead||t.post!=null||t.spawnT<1||c.hit.has(t))continue;
      if(Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)<e.radius+t.radius+0.35){c.hit.add(t);applyDamage(t,bossDmg(e)*1.35,e.pos,16,e);}}
    let wall=false;
    if(fort.on){const ws=wallBetweenSeg(prev,e.pos);if(ws!=null){e.pos.copy(prev);fortDamage(ws,bossDmg(e)*4,e.pos);wall=true;}}
    if(Math.hypot(e.pos.x,e.pos.z)>R-e.radius-0.1){clampArena(e.pos,e.radius+0.1);wall=true;}
    if(wall||c.trav>=c.len)bossDaze(e,wall);
    animate(e,dt);return true;}
  e.state=c.ph==='end'?'strike':'idle';if(c.t>=c.dur){K.cur=null;e.state='idle';e.cd=0.6;K.cd=rand(5,7)*K.cdMul;}
  animate(e,dt);return true;
}
function bossDaze(e,hard){const K=e.kit;K.cur=null;e.state='idle';e.cd=0.5;K.cd=rand(5,7)*K.cdMul;e.dazed=hard?2.4:1.6;e.stagger=e.dazed;
  floatText(new V3(e.pos.x,3.2*e.scale,e.pos.z),'Benommen!','#ffe24a',22);
  if(hard){play('wallhit',e.pos,0.04);shake=Math.max(shake,0.35);sparks(new V3(e.pos.x,1.5*e.scale,e.pos.z),0xffe24a,14);}}
function bossStomp(e,r){const x=e.pos.x,z=e.pos.z,dmg=bossDmg(e)*1.2,c=new V3(x,0.5,z);
  play('boom',e.pos,0.04);shake=Math.max(shake,0.5);sparks(c,0x8a7a5a,22);sparks(c,0xff6a3a,8);for(let i=0;i<2;i++)emitSmoke({x,y:0.4,z,s:2.6,c:0x6a5a48,k:0.5});
  const m=new THREE.Mesh(new THREE.RingGeometry(0.85,1,48),new THREE.MeshBasicMaterial({color:0xff6a3a,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,0.12,z);scene.add(m);waves.push({m,r,t:0});
  for(const t of [P.e,...allies]){if(t.dead||t.post!=null||t.spawnT<1)continue;const d=Math.hypot(t.pos.x-x,t.pos.z-z);if(d>r+t.radius)continue;
    if(fort.on&&wallBetweenSeg(e.pos,t.pos)!=null)continue;
    const bl=t.blocking;t.blocking=false;const hit=applyDamage(t,dmg*(1-0.35*d/r),e.pos,15,e);t.blocking=bl;
    if(!hit&&t.isPlayer&&t.invuln>0){floatText(new V3(t.pos.x,2.4,t.pos.z),'Ausgewichen!','#9fe6ff',18);unlock('stomp');}}
  if(fort.on)for(let i=0;i<SEGN;i++){const s=fort.segs[i];if(!fort.on||!s||s.hp<=0)continue;const p=segPt(i,fort.mid);if(Math.hypot(p.x-x,p.z-z)<r+1)fortDamage(i,dmg*2,e.pos);}}
function bossSummon(e){play('rage',e.pos);shake=Math.max(shake,0.2);const n=randi(2,3)+(level>=15?1:0),a0=rand(0,Math.PI*2);
  for(let j=0;j<2;j++){const a=a0+j*Math.PI,p=new V3(e.pos.x+Math.sin(a)*3.5,0,e.pos.z+Math.cos(a)*3.5);clampArena(p,1.4);
    wave.pend.push({x:p.x,z:p.z,n,t:1.4,g:waveMarker(p.x,p.z)});}
  toast('Verstärkung für den Boss! +'+(n*2)+' Gegner');}
