// ===== Gegnertypen
const ETYPES={
  raider:{n:'Plünderer',w:'dagger',hp:0.6,spd:1.55,dmg:0.85,armor:0.4,stick:0x6a3a14,tip:'flink und wendig, aber schwach'},
  berserker:{n:'Berserker',w:'axe',hp:1.15,spd:1.15,dmg:1.15,armor:0,stick:0x7a1010,rage:true,tip:'gerät bei halber Lebenskraft in Raserei'},
  shield:{n:'Schildwache',w:'sword',hp:1.35,spd:0.8,dmg:0.9,armor:1,tower:true,tip:'blockt fast alles von vorn – greif von der Seite an'},
  ram:{n:'Rammbock',w:'ram',hp:1.8,spd:0.72,dmg:1,armor:1,scale:1.3,siege:5,wallFirst:true,label:true,tip:'rennt Festungsmauern ein'},
  bomber:{n:'Kamikaze',w:'torch',hp:0.55,spd:1.3,dmg:1,armor:0,siege:3,bomb:true,label:true,stick:0xc23a12,tip:'explodiert, wenn sein Countdown abläuft – Abstand halten! Erschlagen explodiert er sofort'},
  shaman:{n:'Schamane',w:'staff',hp:0.85,spd:0.95,dmg:1,armor:0.5,heal:true,label:true,tip:'zaubert aus der Ferne und heilt andere Gegner'}
};
const BOMB_TIME=7,BOMB_R=2.8;
function armBomber(e){e.bombT=BOMB_TIME;e.bombShown=-1;
  const ring=new THREE.Mesh(new THREE.RingGeometry(BOMB_R-0.16,BOMB_R,48),new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  ring.rotation.x=-Math.PI/2;ring.position.y=0.05;ring.scale.setScalar(1/e.scale);e.fig.root.add(ring);e.bombRing=ring;
  const fuse=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:0xffc040,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));
  fuse.scale.setScalar(0.55);fuse.position.set(0,0.86,-0.2);e.fig.torso.add(fuse);e.bombFuse=fuse;
  if(e.nameEl)e.nameEl.className='ename bomb';}
function tickBomber(e,dt){e.bombT-=dt;const t=Math.max(0,e.bombT),n=Math.ceil(t),hot=t<=3,k=performance.now()/1000;
  if(n!==e.bombShown){e.bombShown=n;if(e.nameEl){e.nameEl.textContent='Kamikaze '+n;e.nameEl.classList.toggle('hot',hot);}if(n>0)play(hot?'tickhot':'tick',e.pos,0);}
  const m=e.bombRing.material;m.color.setHex(hot?0xff2a10:0xff7a1a);m.opacity=hot?0.5+Math.sin(k*16)*0.3:0.26+Math.sin(k*5)*0.08;
  e.bombFuse.scale.setScalar((hot?0.75:0.5)+Math.random()*0.25);if(hot&&((t*8)|0)%2)e.flash=0.03;
  if(Math.random()<(hot?0.9:0.4))sparks(new V3(e.pos.x+rand(-.1,.1),1.75*e.scale,e.pos.z+rand(-.1,.1)),0xffc040,1);}
function pickType(l){const f=fort.on;const pool=[[null,Math.max(4,10-l*0.45)]];
  if(l>=2)pool.push(['raider',3]);if(l>=3)pool.push(['berserker',2.4],['ram',f?3.2:0.7]);if(l>=4)pool.push(['shield',2.4],['bomber',f?3:1.4]);if(l>=5)pool.push(['shaman',1.8]);
  let s=0;for(const p of pool)s+=p[1];let r=Math.random()*s;for(const p of pool){r-=p[1];if(r<=0)return p[0];}return null;}
function styleType(f,T,type,slots,maxT,dye){
  if(type==='raider'){equip(f,'helmet',null);delete slots.helmet;equip(f,'band',{color:0xb02a1a});equip(f,'cape',{color:0x3a2a1a});}
  else if(type==='berserker'){equip(f,'helmet',{tier:0,dye:0x5a3a2a,style:'horned'});slots.helmet=0;equip(f,'belt',{color:0x2a1a10});}
  else if(type==='shield'){const t=Math.max(1,maxT);slots.shield=t;equip(f,'shield',{tier:t,dye:0x8a1a1a});for(const m of f.slots.shield){m.scale.x*=1.9;m.scale.z*=1.9;}
    equip(f,'helmet',{tier:t,style:'knight',plume:0x8a1a1a});slots.helmet=t;}
  else if(type==='ram'){const t=Math.min(3,maxT+1);for(const s of['chest','shoulders','helmet']){slots[s]=t;equip(f,s,{tier:t,dye,style:'iron'});}}
  else if(type==='shaman'){equip(f,'helmet',{tier:0,dye:0x4a2a6a,style:'pointy'});slots.helmet=0;equip(f,'cape',{color:0x4a2a6a});}
  else if(type==='bomber'){equip(f,'helmet',{tier:0,dye:0x3a2a1a,style:'cap'});slots.helmet=0;const bm=mat(0xc0281a,{roughness:.6,emissive:0x5a0a00}),ir=mat(0xffc83a,{metalness:.4,roughness:.4});
    f.torso.add(M(G.cyl,bm,0.21,0.42,0.21,0,0.52,-0.22));f.torso.add(M(G.cyl,ir,0.216,0.05,0.216,0,0.4,-0.22));f.torso.add(M(G.cyl,ir,0.216,0.05,0.216,0,0.64,-0.22));
    f.torso.add(M(G.cyl,mat(0x2a2a2a),0.015,0.14,0.015,0,0.8,-0.22));}
}
const seenTypes=new Set();
function noteType(e){if(!e.type||seenTypes.has(e.type))return;seenTypes.add(e.type);toast('Neuer Gegner: '+e.T.n+' – '+e.T.tip);}
const toastQ=[];let toastT=0;
function toast(t){toastQ.push(t);if(toastQ.length>4)toastQ.shift();}
function updateToast(dt){toastT-=dt;if(toastT>0)return;const el=$('toast');if(toastQ.length){el.textContent=toastQ.shift();el.style.opacity=1;toastT=2.6;}else el.style.opacity=0;}
const orbMat=new THREE.MeshBasicMaterial({color:0xc070ff,toneMapped:false});
function fireOrb(e){play('magic',e.pos,0.05);const w=new THREE.Group();const m=new THREE.Mesh(G.orb,orbMat);m.scale.setScalar(0.75);w.add(m);
  const fv=fwd(e);w.position.set(e.pos.x+fv.x*0.6,1.5*e.scale,e.pos.z+fv.z*0.6);scene.add(w);arrows.push({m:w,v:new V3(fv.x*9.5,0,fv.z*9.5),dmg:e.atk.dmg,life:2,team:e.ally?'ally':'enemy',magic:true,by:e});}
function shamanHeal(e,dt){e.healCd=(e.healCd??rand(2,4))-dt;if(e.healCd>0)return;e.healCd=e.ally?4.5:5.5;let n=0;
  for(const o of (e.ally?[P.e,...allies]:enemies)){if(o===e||o.dead||o.spawnT<1||o.hp>=o.maxHp)continue;if(Math.hypot(o.pos.x-e.pos.x,o.pos.z-e.pos.z)>6.5)continue;
    const h=Math.max(1,Math.round(o.maxHp*(o.isPlayer?0.1:0.14)));o.hp=Math.min(o.maxHp,o.hp+h);floatText(new V3(o.pos.x,2.2*o.scale,o.pos.z),'+'+h,'#8dff9a',15);sparks(new V3(o.pos.x,1.2,o.pos.z),0x5dff8a,5);n++;}
  if(n){play('heal',e.pos,0.3);sparks(new V3(e.pos.x,2,e.pos.z),0xb070ff,10);}}
function explode(e){if(e.exploded)return;e.exploded=true;if(e.bombRing)e.bombRing.visible=false;if(e.bombFuse)e.bombFuse.visible=false;const r=BOMB_R,base=(20+level*3)*(e.dmgMul||1),x=e.pos.x,z=e.pos.z,c=new V3(x,0.9,z);
  play('boom',e.pos,0.04);const pd=Math.hypot(x-P.e.pos.x,z-P.e.pos.z);shake=Math.max(shake,pd<10?0.45:0.12);
  sparks(c,0xff8a2a,24);sparks(c,0xffd04a,10);sparks(c,0x2a2a2a,10);for(let i=0;i<3;i++)emitSmoke({x,y:0.8,z,s:2.4,c:0x2e2a26,k:0.6});
  const m=new THREE.Mesh(new THREE.RingGeometry(0.85,1,40),new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,0.12,z);scene.add(m);waves.push({m,r,t:0});
  const fr=!!e.ally;
  for(const t of(fr?enemies:[P.e,...allies,...enemies])){if(t===e||t.dead||t.post!=null||t.spawnT<1)continue;const d=Math.hypot(t.pos.x-x,t.pos.z-z);if(d>r+t.radius)continue;
    if(!fr&&fort.on&&wallBetweenSeg(e.pos,t.pos)!=null)continue;const foe=!t.isPlayer&&!t.ally;applyDamage(t,base*(1-0.5*d/(r+t.radius))*(fr?1.4:foe?0.6:1),e.pos,12);}
  if(fort.on&&!fr)for(let i=0;i<SEGN;i++){const s=fort.segs[i];if(!fort.on||!s||s.hp<=0)continue;const p=segPt(i,fort.mid);const d=Math.hypot(p.x-x,p.z-z);
    if(d<r+1)fortDamage(i,base*((e.T&&e.T.siege)||3)*(1-0.5*d/(r+1)),e.pos);}}

