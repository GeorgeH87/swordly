// ===== Updates
function clampArena(p,r=0.5){const d=Math.hypot(p.x,p.z);if(d>R-r){p.x*=(R-r)/d;p.z*=(R-r)/d;}}
function nearestEnemy(maxD){let best=null,bd=maxD;for(const t of enemies){if(t.dead||t.spawnT<1)continue;const d=t.pos.distanceTo(P.e.pos);if(d<bd){bd=d;best=t;}}return best;}
function updatePlayer(dt){
  const e=P.e;if(e.dead){animate(e,dt);return;}
  e.cd-=dt;P.dodgeCd-=dt;e.invuln-=dt;e.flash-=dt;P.buffer-=dt;
  const inp=moveInput();
  e.blocking=(keys.ShiftLeft||keys.ShiftRight||keys.KeyK||mouseBlock||touchBlock)&&e.state==='idle'&&P.dodgeT<=0;
  if(wantDodge&&P.dodgeCd<=0){wantDodge=false;const f=fwd(e);if(inp.l>0.2)P.dodgeDir.set(inp.x/inp.l,0,inp.z/inp.l);else P.dodgeDir.set(f.x,0,f.z);
    play('dodge');P.dodgeT=0.26;e.invuln=0.32;P.dodgeCd=hasRelic('sturm')?0.35:0.7;relicDodgeStart();e.state='idle';e.facing=Math.atan2(P.dodgeDir.x,P.dodgeDir.z);sparks(new V3(e.pos.x,0.2,e.pos.z),0xd8c8a8,6);}
  wantDodge=false;
  let tv;
  if(P.dodgeT>0){P.dodgeT-=dt;tv=P.dodgeDir.clone().multiplyScalar(13);e.vel.copy(tv);relicDodge(dt);}
  else{const atk=e.state==='wind'||e.state==='strike';const sp=5.3*P.spd*(e.blocking?0.4:1)*(atk?0.3:1);tv=new V3(inp.x*sp,0,inp.z*sp);e.vel.lerp(tv,Math.min(1,dt*14));}
  e.dodging=P.dodgeT>0;
  if(P.spinT>0){const before=0.5-P.spinT;P.spinT-=dt;const now=0.5-P.spinT;e.facing+=dt*26;e.blocking=false;
    for(const h of P.spinHits)if(before<h&&now>=h)whirlHit();e.vel.multiplyScalar(0.6);}
  e.spinning=P.spinT>0;
  if(P.buffer>0&&e.state==='idle'&&e.cd<=0&&P.dodgeT<=0&&P.spinT<=0){P.buffer=0;const t=nearestEnemy(playerAtk().range+3);if(t)e.facing=Math.atan2(t.pos.x-e.pos.x,t.pos.z-e.pos.z);startAttack(e,playerAtk());}
  if(inp.l>0.15&&e.state==='idle'&&P.dodgeT<=0&&P.spinT<=0){const tf=Math.atan2(inp.x,inp.z);e.facing+=angDiff(e.facing,tf)*Math.min(1,dt*14);}
  e.pos.addScaledVector(e.vel,dt).addScaledVector(e.kb,dt);e.kb.multiplyScalar(Math.exp(-9*dt));clampArena(e.pos);fortCollide(e,true);
  e.move=Math.hypot(e.vel.x,e.vel.z);stepAttack(e,dt);animate(e,dt);
}
function updateEnemyOld(e,dt){
  if(e.dead){animate(e,dt);if(e.deathT>3){scene.remove(e.fig.root);e.gone=true;}return;}
  if(e.spawnT<1){e.spawnT+=dt*1.1;e.fig.root.visible=e.spawnT>0;
    if(e.spawnT>0){const k=Math.min(1,e.spawnT);e.pos.y=-2.4*(1-k)*(1-k);if(Math.random()<0.3)sparks(new V3(e.pos.x+rand(-.4,.4),0.1,e.pos.z+rand(-.4,.4)),0x8a7a5a,1);}
    if(e.spawnT>0&&e.spawnT-dt*1.1<=0)play('spawn',e.pos,0.3);
    if(e.spawnT>=1){e.pos.y=0;e.bar.style.display='';if(e.nameEl)e.nameEl.style.display='';}
    e.facing=Math.atan2(P.e.pos.x-e.pos.x,P.e.pos.z-e.pos.z);animate(e,dt);return;}
  const ts=e.slow>0?0.45:1;e.slow=(e.slow||0)-dt;dt*=ts;
  e.cd-=dt;e.stagger-=dt;e.flash-=dt;
  let foe=null;
  if(e.ally){let bd=1e9;for(const t of enemies){if(t.dead||t.spawnT<1)continue;if(Math.hypot(t.pos.x-P.e.pos.x,t.pos.z-P.e.pos.z)>15)continue;
      const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);if(d<bd){bd=d;foe=t;}}}
  else foe=nearestFoe(e);
  let mx=0,mz=0;
  if(!foe){ // Helfer folgt dem Spieler in Formation
    const i=allies.indexOf(e),row=Math.floor(i/5),inRow=Math.min(5,allies.length-row*5),c=i%5;const tx=P.e.pos.x+(c-(inRow-1)/2)*1.3,tz=P.e.pos.z+2+row*1.3;
    const dx=tx-e.pos.x,dz=tz-e.pos.z,d=Math.hypot(dx,dz);if(d>0.6){mx=dx/d*Math.min(1,d/2);mz=dz/d*Math.min(1,d/2);e.facing+=angDiff(e.facing,Math.atan2(dx,dz))*Math.min(1,dt*8);}
  }else{
    const dx=foe.pos.x-e.pos.x,dz=foe.pos.z-e.pos.z,dist=Math.hypot(dx,dz),nx=dx/(dist||1),nz=dz/(dist||1);
    const tf=Math.atan2(dx,dz);const turn=e.stagger>0?0:e.state==='wind'?(e.ally?6:2.2):e.state==='idle'?8:0.5;e.facing+=angDiff(e.facing,tf)*Math.min(1,dt*turn);
    if(e.stagger<=0&&e.state==='idle'){
      const melee=(e.ally||!foe.isPlayer)?0:enemies.filter(o=>!o.dead&&o.style!=='bow'&&o.tgtP&&(o.state==='wind'||o.state==='strike')).length;e.tgtP=foe.isPlayer;
      const tokens=e.ally?99:Math.min(4,1+Math.floor(level/3));
      if(Math.random()<dt*0.4)e.strafe*=-1;
      const wm=e.ally?1:e.windMul;
      if(e.style==='bow'){const archers=e.ally?0:enemies.filter(o=>!o.dead&&o.style==='bow'&&o.state==='wind').length;
        if(dist>11){mx=nx;mz=nz;}else if(dist<6.5){mx=-nx;mz=-nz;}else{mx=-nz*e.strafe*0.5;mz=nx*e.strafe*0.5;}
        if(e.cd<=0&&dist<14&&archers<2)startAttack(e,{...e.W,dmg:e.W.dmg*e.dmgMul,wind:e.W.wind*wm,cd:e.W.cd+(e.ally?rand(0.3,0.8):rand(0.8,2))});}
      else{const want=e.W.range*Math.sqrt(e.scale)*0.8;const canAtk=melee<tokens;
        if(dist>want&&(canAtk||dist>4.5)){mx=nx;mz=nz;}
        else if(dist<=want+0.3&&e.cd<=0&&canAtk)startAttack(e,{...e.W,dmg:e.W.dmg*e.dmgMul,wind:e.W.wind*wm,cd:e.W.cd+(e.ally?rand(0.2,0.6):rand(0.5,1.5)*Math.max(0.35,1-level*0.05))});
        else{mx=-nz*e.strafe*0.55;mz=nx*e.strafe*0.55;if(dist<3)mx-=nx*0.5,mz-=nz*0.5;}}
    }
  }
  for(const o of fighters){if(o===e||o.dead||o.spawnT<1)continue;const ox=e.pos.x-o.pos.x,oz=e.pos.z-o.pos.z,od=Math.hypot(ox,oz),min=e.radius+o.radius+(o.isPlayer?0.05:0.3);
    if(od<min&&od>0.001){mx+=ox/od*(min-od)*2;mz+=oz/od*(min-od)*2;}}
  const sp=e.speed*(e.state==='idle'?1:0.15),lk=Math.min(1,dt*8);e.vel.x+=(mx*sp-e.vel.x)*lk;e.vel.z+=(mz*sp-e.vel.z)*lk;
  e.pos.addScaledVector(e.vel,dt).addScaledVector(e.kb,dt);e.kb.multiplyScalar(Math.exp(-9*dt));
  const pl=P.e,pd=Math.hypot(e.pos.x-pl.pos.x,e.pos.z-pl.pos.z),pm=e.radius+pl.radius;
  if(!e.ally&&pd<pm&&pd>0.001&&!pl.dead){const px=(e.pos.x-pl.pos.x)/pd*(pm-pd)*0.5,pz=(e.pos.z-pl.pos.z)/pd*(pm-pd)*0.5;e.pos.x+=px;e.pos.z+=pz;pl.pos.x-=px;pl.pos.z-=pz;}
  clampArena(e.pos,e.radius);e.move=Math.hypot(e.vel.x,e.vel.z);stepAttack(e,dt);animate(e,dt);
}
function updateMisc(dt){
  for(const a of arrows){_ap.copy(a.m.position);a.m.position.addScaledVector(a.v,dt);a.life-=dt;if(a.magic&&Math.random()<0.5)sparks(a.m.position,0xc070ff,1);
    if(a.team==='enemy'&&fort.on){const ws=wallBetweenSeg(_ap,a.m.position);if(ws!=null){fortDamage(ws,a.dmg*0.8,_ap);a.life=0;}}
    const tg=a.team==='ally'?enemies:[P.e,...allies];
    for(const t of tg){if(a.life<=0||t.dead||t.spawnT<1||t.post!=null)continue;if(Math.hypot(a.m.position.x-t.pos.x,a.m.position.z-t.pos.z)<t.radius+0.15){applyDamage(t,a.dmg,a.m.position.clone().sub(a.v.clone().multiplyScalar(0.1)),3,a.by);a.life=0;}}
    if(Math.hypot(a.m.position.x,a.m.position.z)>R+1)a.life=0;if(a.life<=0)scene.remove(a.m);}
  arrows=arrows.filter(a=>a.life>0);
  for(const o of orbs){o.t+=dt;o.m.position.y=0.5+Math.sin(o.t*4)*0.12;o.m.rotation.y+=dt*2;
    if(!P.e.dead&&o.m.position.distanceTo(new V3(P.e.pos.x,0.5,P.e.pos.z))<1.1){play('heal');const h=Math.round(12+level*1.5);P.e.hp=Math.min(P.e.maxHp,P.e.hp+h);
      floatText(new V3(P.e.pos.x,2,P.e.pos.z),'+'+h,'#5dff8a',22);sparks(o.m.position,0x5dff8a,10);scene.remove(o.m);o.used=true;}}
  orbs=orbs.filter(o=>!o.used);
  for(const s of sparkPool){if(s.l<=0)continue;s.l-=dt;if(s.l<=0){s.m.visible=false;continue;}s.v.y-=14*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=dt*8;if(s.m.position.y<0.04){s.m.position.y=0.04;s.v.multiplyScalar(0.5);}}
  for(const s of slashPool){if(s.t<=0)continue;s.t-=dt;s.m.material.opacity=Math.max(0,s.t/0.16)*0.45;if(s.t<=0)s.g.visible=false;}
  for(const b of bolts){b.t-=dt;b.l.material.opacity=Math.max(0,b.t/0.22);if(b.t<=0){scene.remove(b.l);b.l.geometry.dispose();b.l.material.dispose();}}
  bolts=bolts.filter(b=>b.t>0);updateLoot(dt);
  enemies=enemies.filter(e=>!e.gone);allies=allies.filter(a=>!a.gone);
}
const pv=new V3();
function toScreen(p){pv.copy(p).project(camera);return{x:(pv.x+1)/2*innerWidth,y:(1-pv.y)/2*innerHeight,ok:pv.z<1};}
function updateOverlay(dt){
  for(const t of texts){t.t+=dt;t.p.y+=dt*1.4;const s=toScreen(t.p);t.el.style.left=s.x+'px';t.el.style.top=s.y+'px';t.el.style.opacity=String(1-t.t/0.9);if(t.t>0.9)t.el.remove();}
  texts=texts.filter(t=>t.t<=0.9);
  for(const e of enemies){if(e.dead||e.spawnT<1)continue;const s=toScreen(new V3(e.pos.x,2.6*e.scale+0.1,e.pos.z));
    e.bar.style.left=s.x+'px';e.bar.style.top=s.y+'px';e.bar.firstChild.style.width=(e.hp/e.maxHp*100)+'%';
    if(e.nameEl){e.nameEl.style.left=s.x+'px';e.nameEl.style.top=(s.y-8)+'px';}}
  for(const a of allies){if(a.dead)continue;const s=toScreen(new V3(a.pos.x,(a.pos.y||0)+2.55*a.scale+0.1,a.pos.z));a.bar.style.left=s.x+'px';a.bar.style.top=s.y+'px';a.bar.firstChild.style.width=(a.hp/a.maxHp*100)+'%';}
  $('goldTxt').textContent=P.gold;const na=allies.filter(a=>!a.dead).length;$('allyTxt').textContent=na?'Soldaten '+na+' / '+MAX_ALLIES:'';
  let anyAb=false;document.querySelectorAll('.ab').forEach(b=>{const k=b.dataset.k,l=P.ab[k];b.classList.toggle('on',l>0);if(!l)return;anyAb=true;
    const cd=Math.max(0,P.abCd[k]),mx=ABIL[k].cd[l];b.querySelector('.cd').style.height=(cd/mx*100)+'%';b.querySelector('.cs').textContent=cd>0?Math.ceil(cd):'';});
  updateBladeHud();$('abil').style.display=(anyAb||!fort.on||bladeAny())?'flex':'none';
  const pe=P.e;$('hpfill').style.width=Math.max(0,pe.hp/pe.maxHp*100)+'%';$('hptxt').textContent=Math.max(0,Math.ceil(pe.hp))+' / '+pe.maxHp;
  $('armorTxt').textContent='Rüstung '+pe.armor+' ('+Math.round(pe.armor/(pe.armor+30)*100)+'% Schutz)';$('killTxt').textContent='Siege '+kills;$('lifeTxt').textContent=livesHtml();
  $('lvlTxt').firstChild.textContent='Level '+level;const inc=wave.left+wave.pend.reduce((s,p)=>s+p.n,0);$('enemyTxt').textContent='Gegner: '+enemies.filter(e=>!e.dead).length+(inc?' · Nachschub '+inc:'');updateFortOverlay();
}

