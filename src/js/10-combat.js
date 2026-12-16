// ===== Combat
function startAttack(e,atk){e.atk=atk;e.state='wind';e.stateT=0;}
function stepAttack(e,dt){
  if(e.state==='idle')return;e.stateT+=dt;
  if(e.state==='wind'&&e.stateT>=e.atk.wind){e.state='strike';e.stateT=0;resolveStrike(e);}
  else if(e.state==='strike'&&e.stateT>=e.atk.strike){e.state='rec';e.stateT=0;}
  else if(e.state==='rec'&&e.stateT>=e.atk.rec){e.state='idle';e.stateT=0;e.cd=e.atk.cd;}
}
function fwd(e){return{x:Math.sin(e.facing),z:Math.cos(e.facing)};}
function resolveStrike(e){
  const a=e.atk;if(e.ranged){fireArrow(e);return;}
  if(e.wallSeg!=null){const ws=e.wallSeg;e.wallSeg=null;addSlash(e,a.range*Math.sqrt(e.scale),a.arc||0.8);play(e.heavy?'heavy':'swing',e.pos,0.05);fortDamage(ws,a.dmg*((e.T&&e.T.siege)||1.5),e.pos);return;}
  const fr=e.isPlayer||e.ally;const targets=fr?enemies:[P.e,...allies].filter(t=>t.post==null);const fv=fwd(e);const reach=a.range*(e.isPlayer?1:Math.sqrt(e.scale));
  addSlash(e,reach,a.arc||0.8);play(e.heavy&&!e.isPlayer?'heavy':'swing',e.isPlayer?null:e.pos,e.isPlayer?0:0.05);let hit=false;const hits=[];
  for(const t of targets){if(t.dead||t.spawnT<1)continue;const dx=t.pos.x-e.pos.x,dz=t.pos.z-e.pos.z;const d=Math.hypot(dx,dz);
    if(d>reach+t.radius)continue;if(!fr&&fort.on&&wallBetweenSeg(e.pos,t.pos)!=null)continue;const dot=(dx*fv.x+dz*fv.z)/(d||1);
    if(d>0.6&&Math.acos(clamp(dot,-1,1))>a.arc/2+0.15)continue;
    if(applyDamage(t,a.dmg,e.pos,e.isPlayer?5:(e.heavy?9:5),e)){hit=true;if(e.isPlayer)hits.push(t);}}
  if(hit&&e.isPlayer)hitStop=0.05;if(e.isPlayer&&P.bladeSel)bladeEffect(hits);if(e.isPlayer)featSwing(hits.filter(t=>t.dead).length);
}
function applyDamage(t,amount,src,kbF,by){
  if(t.dead||t.invuln>0)return false;if(by)amount*=relicDmgMul(by,t);
  const dx=t.pos.x-src.x,dz=t.pos.z-src.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d;let dmg=amount,blocked=false,crit=false;
  if(t.isPlayer&&t.blocking){const fv=fwd(t);if(-(nx*fv.x+nz*fv.z)>0.25){blocked=true;dmg*=t.hasShield?Math.max(0.05,0.18-P.slots.shield*0.03):0.4;}}
  const tw=t.T&&t.T.tower;if(!t.isPlayer&&t.hasShield&&(tw?t.state!=='strike'&&Math.random()<0.8:t.state==='idle'&&Math.random()<0.3)){const fv=fwd(t);if(-(nx*fv.x+nz*fv.z)>(tw?0.2:0.4)){blocked=true;dmg*=tw?0.15:0.3;}}
  dmg*=1-t.armor/(t.armor+30);if(t.dazed>0)dmg*=1.5;
  if(!t.isPlayer&&!blocked&&Math.random()<0.12+relicCrit(by)){dmg*=1.8;crit=true;}
  dmg=Math.max(1,Math.round(dmg*rand(0.9,1.1)));t.hp-=dmg;t.flash=0.1;
  if(t.T&&t.T.rage&&!t.raged&&t.hp>0&&t.hp<t.maxHp*0.5){t.raged=true;t.speed*=1.45;t.windMul*=0.6;floatText(new V3(t.pos.x,2.6*t.scale,t.pos.z),'Raserei!','#ff5a3a',18);play('rage',t.pos);}
  const kr=(blocked?0.45:1)/(t.scale*t.scale);t.kb.x+=nx*kbF*kr;t.kb.z+=nz*kbF*kr;
  const hp=new V3(t.pos.x,1.3*t.scale,t.pos.z);
  sparks(hp,blocked?0xffd27a:(t.isPlayer?0xff3a2a:0xffffff),blocked?10:7);
  floatText(hp,(crit?'KRIT ':'')+dmg,t.isPlayer?'#ff6b5b':blocked?'#ffd27a':crit?'#ffcc33':'#fff',crit?26:20);
  const sp=t.isPlayer?null:t.pos;if(blocked)play('block',sp,0.03);else{play('hit',sp);if(t.armor>=8)play('clang',sp,0.06);if(crit)play('crit',sp);}if(t.isPlayer&&!blocked)play('hurt',null,0.15);
  if(t.isPlayer){shake=blocked?0.12:0.35;if(!blocked){const v=$('vig');v.style.boxShadow='inset 0 0 120px 40px rgba(200,0,0,.55)';setTimeout(()=>v.style.boxShadow='inset 0 0 120px 40px rgba(200,0,0,0)',120);}}
  else if(!t.heavy&&!blocked){if(t.state==='wind'){t.state='idle';t.cd=0.45;}t.stagger=0.25;}
  if(by)t.lastBy=by;if(t.isPlayer)S.dmg=(S.dmg||0)+dmg;
  if(by)relicAfterHit(t,by,amount,dmg,blocked);
  if(t.hp<=0&&!t.dead&&!(t.isPlayer&&relicRevive()))kill(t);return true;
}
function kill(t){
  t.dead=true;t.deathT=0;t.hp=0;t.state='idle';if(t.kit)bossEnd(t);sparks(new V3(t.pos.x,1,t.pos.z),0x222222,14);if(t.T&&t.T.bomb&&!t.exploded)explode(t);
  play('die',t.isPlayer?null:t.pos,0.05);if(t.isPlayer){overT=1.6;return;}
  if(t.bar)t.bar.remove();if(t.nameEl)t.nameEl.remove();
  if(t.ally){if(!(t.T&&t.T.bomb))floatText(new V3(t.pos.x,2.4,t.pos.z),t.name+' gefallen','#ff9a8a',16);return;}
  kills++;relicOnKill(t);featKill(t);const g=t.boss?60+level*10:6+level*3;P.gold+=g;play('coin',null,0.06);if(env.cur&&env.cur.n==='Römische Arena')play('cheer',null,0.8);floatText(new V3(t.pos.x,2.9*t.scale,t.pos.z),'+'+g+' Gold','#f0b93a',17);
  if(Math.random()<(t.boss?1:0.28))spawnOrb(t.pos);if(Math.random()<(t.boss?1:0.4))dropCoins(t.pos,t.boss?25+level*5:3+level*2);
}
function dot(t,dmg,color){
  if(t.dead||t.spawnT<1)return;dmg=Math.max(1,Math.round(dmg*(1-t.armor/(t.armor+30)*0.5)));t.hp-=dmg;t.lastBy=P.e;
  floatText(new V3(t.pos.x+rand(-.3,.3),1.8*t.scale,t.pos.z),String(dmg),color,15);if(t.hp<=0)kill(t);
}
function nearestFoe(e){let best=null,bd=1e9;for(const t of [P.e,...allies]){if(t.dead||t.post!=null)continue;const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z)*(t.isPlayer?0.85:1);if(d<bd){bd=d;best=t;}}return best;}
