// ===== Nachschub-Wellen
let wave={left:0,t:0,pend:[]};
// Gegner pro Level wachsen ohne Obergrenze – auch gleichzeitig; im Zweifel begrenzt die Leistung des Geräts.
// Leicht abflachende Kurve – Level 10 ≈ 23, Level 150 ≈ 177 Gegner; Boss-Level haben die Hälfte
function levelTotal(n,na){const c=6+2.4*Math.pow(n,0.852);return Math.floor(n%5===0?c*0.5:c)+Math.floor(na*0.5);}
function waveMarker(x,z){const g=new THREE.Group();g.position.set(x,0,z);
  const ring=new THREE.Mesh(G.ring,new THREE.MeshBasicMaterial({color:0xff3a1a,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=0.05;ring.scale.setScalar(2.4);g.add(ring);
  const beam=new THREE.Mesh(G.cyl,new THREE.MeshBasicMaterial({color:0xff4a1a,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));beam.scale.set(0.9,9,0.9);beam.position.y=4.5;g.add(beam);
  scene.add(g);return g;}
function spawnGroup(x,z,n){for(let i=0;i<n;i++){const e=makeEnemy(level,false);const a=rand(0,Math.PI*2),r=rand(0.3,1.9);e.pos.set(x+Math.sin(a)*r,-3,z+Math.cos(a)*r);clampArena(e.pos,1);
  e.spawnT=-i*0.22;e.fig.root.visible=false;enemies.push(e);noteType(e);}}
function updateWaves(dt){const alive=enemies.filter(e=>!e.dead).length;
  if(wave.left>0){wave.t-=dt;if(alive<=2)wave.t=Math.min(wave.t,2.5);
    if(wave.t<=0){const n=Math.min(wave.left,randi(3,4+Math.floor(level/3)));wave.left-=n;wave.t=Math.max(5,rand(8.5,11)-level*0.3);let x=0,z=R-1.4;
      for(let k=0;k<25;k++){const a=rand(0,Math.PI*2);x=Math.sin(a)*(R-1.4);z=Math.cos(a)*(R-1.4);if(Math.hypot(x-P.e.pos.x,z-P.e.pos.z)>7&&(!fort.on||Math.hypot(x-fort.x,z-fort.z)>FT.rOut+2.5))break;}
      wave.pend.push({x,z,n,t:1.8,g:waveMarker(x,z)});play('horn');toast('Verstärkung naht! +'+n+' Gegner');}}
  const k=performance.now()/1000;
  for(const p of wave.pend){p.t-=dt;p.g.children[0].scale.setScalar(2.2+Math.sin(k*9)*0.35);p.g.children[1].material.opacity=0.15+Math.sin(k*9)*0.08;
    if(p.t<=0){scene.remove(p.g);p.g.children.forEach(c=>c.material.dispose());spawnGroup(p.x,p.z,p.n);}}
  wave.pend=wave.pend.filter(p=>p.t>0);}

function startLevel(n){
  clearField();level=n;featsLevelStart();cpLevelStart(n);const th=applyTheme();const boss=n%5===0;
  const na=allies.filter(a=>!a.dead).length;
  const total=levelTotal(n,na);
  const init=Math.min(total,Math.max(3,Math.ceil(total*0.45)));
  for(let i=0;i<init;i++){const e=makeEnemy(n,boss&&i===0);let x,z,tries=0;
    do{const a=rand(0,Math.PI*2),r=rand(R*0.5,R*0.88);x=Math.sin(a)*r;z=Math.cos(a)*r;tries++;}
    while((Math.hypot(x-P.e.pos.x,z-P.e.pos.z)<8||(fort.on&&Math.hypot(x-fort.x,z-fort.z)<FT.rOut+2))&&tries<40);
    e.pos.set(x,-3,z);e.spawnT=-0.5-i*Math.max(0.15,0.35-init*0.008);e.fig.root.visible=false;enemies.push(e);noteType(e);}
  wave={left:total-init,t:7,pend:[]};
  allies.forEach((a,i)=>{scaleAlly(a);a.kb.set(0,0,0);a.slow=0;a.state='idle';if(a.post!=null)return;
    a.pos.set(P.e.pos.x+(i%5-2)*1.3,0,P.e.pos.z+2+Math.floor(i/5)*1.3);clampArena(a.pos);if(fort.on)fortCollide(a,true);});
  assignPosts();spawnChest();if(hasRelic('karte'))spawnChest();relicLevelStart();if(n<=2)toast('Irgendwo in der Arena steht eine Schatztruhe – hol sie dir!');
  const bossE=enemies.find(e=>e.boss);banner('Level '+n,bossE?'Boss: '+bossE.name+' · '+bossSkillNames(bossE):th.n+' · '+total+' Gegner');clearT=-1;state='play';
  if(SFX.ctx){setAmbSound(env.cur);setTimeout(()=>play(bossE?'boss':'horn'),300);}
}
function updateEnemy(e,dt){
  if(e.dead){animate(e,dt);if(e.deathT>3){scene.remove(e.fig.root);e.gone=true;}return;}
  if(e.spawnT<1){e.spawnT+=dt*1.1;e.fig.root.visible=e.spawnT>0;
    if(e.spawnT>0){const k=Math.min(1,e.spawnT);e.pos.y=-2.4*(1-k)*(1-k);if(Math.random()<0.3)sparks(new V3(e.pos.x+rand(-.4,.4),0.1,e.pos.z+rand(-.4,.4)),0x8a7a5a,1);}
    if(e.spawnT>0&&e.spawnT-dt*1.1<=0)play('spawn',e.pos,0.3);
    if(e.spawnT>=1){e.pos.y=0;e.bar.style.display='';if(e.nameEl)e.nameEl.style.display='';}
    e.facing=Math.atan2(P.e.pos.x-e.pos.x,P.e.pos.z-e.pos.z);animate(e,dt);return;}
  if(e.post!=null){updatePosted(e,dt);return;}
  if(e.bombT!=null){tickBomber(e,dt);if(e.bombT<=0){explode(e);kill(e);animate(e,dt);return;}}
  const ts=e.slow>0?0.45:1;e.slow=(e.slow||0)-dt;dt*=ts;
  e.cd-=dt;e.stagger-=dt;e.flash-=dt;
  if(e.fuse>0){e.fuse-=dt;if(((e.fuse*12)|0)%2)e.flash=0.04;e.vel.multiplyScalar(Math.exp(-10*dt));e.pos.addScaledVector(e.vel,dt);e.move=0;
    if(Math.random()<0.6)sparks(new V3(e.pos.x,1.7*e.scale,e.pos.z),0xffb030,1);
    if(e.fuse<=0){explode(e);kill(e);}animate(e,dt);return;}
  if(e.T&&e.T.heal)shamanHeal(e,dt);
  if(e.kit&&bossUpdate(e,dt)){clampArena(e.pos,e.radius);if(fort.on)fortCollide(e,false);return;}
  const fOn=fort.on;const foe=e.ally?allyFoe(e):nearestFoe(e);
  let mx=0,mz=0;
  if(!foe){
    let tx,tz;const i=Math.max(0,allies.indexOf(e));
    if(fOn&&fortIn(P.e.pos)){const n=allies.length,a=i/Math.max(1,n)*Math.PI*2+0.4,rr=1.1+(i%2)*0.85;tx=fort.x+Math.sin(a)*rr;tz=fort.z+Math.cos(a)*rr;}
    else{const row=Math.floor(i/5),inRow=Math.min(5,allies.length-row*5),c=i%5;tx=P.e.pos.x+(c-(inRow-1)/2)*1.3;tz=P.e.pos.z+2+row*1.3;}
    let wx=tx,wz=tz;if(fOn){const r=routeTo(e,tx,tz,true);if(r){wx=r[0];wz=r[1];}}
    const dx=wx-e.pos.x,dz=wz-e.pos.z,d=Math.hypot(dx,dz),df=Math.hypot(tx-e.pos.x,tz-e.pos.z);
    if(df>0.6){const k=Math.min(1,Math.max(df,d)/2);mx=dx/(d||1)*k;mz=dz/(d||1)*k;e.facing+=angDiff(e.facing,Math.atan2(dx,dz))*Math.min(1,dt*8);}
  }else{
    let tx=foe.pos.x,tz=foe.pos.z,siege=null;
    if(fOn){const eIn=fortIn(e.pos),fIn=fortIn(foe.pos);
      if(!e.ally){
        if(e.T&&e.T.wallFirst&&!eIn)siege=pickSiegeSeg(e,true);
        else if(!e.ranged&&eIn!==fIn){const r=routeTo(e,tx,tz,false);if(r){tx=r[0];tz=r[1];}else siege=pickSiegeSeg(e,false);}
        else if(!eIn&&!fIn){const r=avoidFort(e,tx,tz);tx=r[0];tz=r[1];}
      }else if(!e.ranged){
        if(fortIn(P.e.pos)&&eIn&&!fIn){const a=fortAng(foe.pos),rr=FT.rIn-e.radius-0.08;tx=fort.x+Math.sin(a)*rr;tz=fort.z+Math.cos(a)*rr;}
        else if(eIn!==fIn){const r=routeTo(e,tx,tz,true);if(r){tx=r[0];tz=r[1];}}
        else if(!eIn){const r=avoidFort(e,tx,tz);tx=r[0];tz=r[1];}
      }
    }
    if(siege){tx=siege.x;tz=siege.z;}
    const fdx=foe.pos.x-e.pos.x,fdz=foe.pos.z-e.pos.z,dist=Math.hypot(fdx,fdz),fnx=fdx/(dist||1),fnz=fdz/(dist||1);
    const mdx=tx-e.pos.x,mdz=tz-e.pos.z,mdist=Math.hypot(mdx,mdz),nx=mdx/(mdist||1),nz=mdz/(mdist||1);
    const routed=!siege&&(tx!==foe.pos.x||tz!==foe.pos.z);
    let fa;if(siege)fa=Math.atan2(siege.fx-e.pos.x,siege.fz-e.pos.z);else if(routed&&mdist>0.6&&dist>3)fa=Math.atan2(mdx,mdz);else fa=Math.atan2(fdx,fdz);
    const turn=e.stagger>0?0:e.state==='wind'?(e.ally?6:2.2):e.state==='idle'?8:0.5;e.facing+=angDiff(e.facing,fa)*Math.min(1,dt*turn);
    e.tgtP=foe.isPlayer&&!siege;
    if(e.stagger<=0&&e.state==='idle'){
      const wm=e.ally?(e.raged?0.6:1):e.windMul,mk=cdx=>({...e.W,dmg:e.W.dmg*e.dmgMul,wind:e.W.wind*wm,cd:e.W.cd+cdx});
      if(Math.random()<dt*0.4)e.strafe*=-1;
      if(siege){if(mdist>0.4){mx=nx;mz=nz;}
        if(mdist<1.0&&e.cd<=0){if(e.T&&e.T.bomb){/* Kamikaze wartet an der Mauer auf seinen Countdown */}else{startAttack(e,mk(rand(0.3,0.9)));e.wallSeg=siege.i;}}}
      else if(e.ranged){const archers=e.ally?0:enemies.filter(o=>!o.dead&&o.ranged&&o.state==='wind').length,far=e.k==='staff'?10:11,near=e.k==='staff'?6:6.5;
        if(dist>far){mx=nx;mz=nz;}else if(dist<near){mx=-fnx;mz=-fnz;}else{mx=-fnz*e.strafe*0.5;mz=fnx*e.strafe*0.5;}
        if(e.cd<=0&&dist<14&&archers<3){startAttack(e,mk(e.ally?rand(0.3,0.8):rand(0.8,2)));e.wallSeg=null;}}
      else{
        const melee=(e.ally||!foe.isPlayer)?0:enemies.filter(o=>!o.dead&&!o.ranged&&o.tgtP&&(o.state==='wind'||o.state==='strike')).length;
        const tokens=e.ally?99:Math.min(3,1+Math.floor(level/4)),canAtk=melee<tokens,want=e.W.range*Math.sqrt(e.scale)*0.8;
        const blocked=!e.ally&&fOn&&wallBetweenSeg(e.pos,foe.pos)!=null;
        if(e.T&&e.T.bomb){if(e.ally){if(dist<=1.8){e.fuse=1.0;play('fuse',e.pos);}else{mx=nx;mz=nz;}}else if(dist>1.1||blocked){mx=nx;mz=nz;}}
        else if(!blocked&&dist<=want+0.3&&e.cd<=0&&canAtk){startAttack(e,mk(e.ally?rand(0.2,0.6):rand(0.5,1.5)*Math.max(0.45,1-level*0.035)));e.wallSeg=null;}
        else if(routed){if(mdist>0.3){mx=nx;mz=nz;}}
        else if(dist>want&&(canAtk||dist>4.5)){mx=nx;mz=nz;}
        else{mx=-fnz*e.strafe*0.55;mz=fnx*e.strafe*0.55;if(dist<3){mx-=fnx*0.5;mz-=fnz*0.5;}}
      }
    }
  }
  for(const o of fighters){if(o===e||o.dead||o.spawnT<1||o.post!=null)continue;const ox=e.pos.x-o.pos.x,oz=e.pos.z-o.pos.z,od=Math.hypot(ox,oz),min=e.radius+o.radius+(o.isPlayer?0.05:0.3);
    if(od<min&&od>0.001){mx+=ox/od*(min-od)*2;mz+=oz/od*(min-od)*2;}}
  const sp=e.speed*(e.state==='idle'?1:0.15),lk=Math.min(1,dt*8);e.vel.x+=(mx*sp-e.vel.x)*lk;e.vel.z+=(mz*sp-e.vel.z)*lk;
  e.pos.addScaledVector(e.vel,dt).addScaledVector(e.kb,dt);e.kb.multiplyScalar(Math.exp(-9*dt));
  const pl=P.e,pd=Math.hypot(e.pos.x-pl.pos.x,e.pos.z-pl.pos.z),pm=e.radius+pl.radius;
  if(!e.ally&&pd<pm&&pd>0.001&&!pl.dead){const px=(e.pos.x-pl.pos.x)/pd*(pm-pd)*0.5,pz=(e.pos.z-pl.pos.z)/pd*(pm-pd)*0.5;e.pos.x+=px;e.pos.z+=pz;pl.pos.x-=px;pl.pos.z-=pz;}
  clampArena(e.pos,e.radius);if(fOn)fortCollide(e,!!e.ally);e.move=Math.hypot(e.vel.x,e.vel.z);stepAttack(e,dt);animate(e,dt);
}

