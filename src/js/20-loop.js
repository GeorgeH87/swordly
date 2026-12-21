// ===== Loop
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?62:50;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const clock=new THREE.Clock();let menuT=0;const camPos=new V3(0,12,10);
function loop(){
  requestAnimationFrame(loop);let dt=Math.min(0.05,clock.getDelta());const realDt=dt;
  if(hitStop>0){hitStop-=dt;dt*=0.08;}
  const pp=P.e.pos;
  if(state==='menu'){menuT+=realDt;P.e.move=0;P.e.facing=menuT*0.6;animate(P.e,realDt);
    camera.position.set(Math.sin(0.3)*5.5,2.4,Math.cos(0.3)*5.5);camera.lookAt(0,1.2,0);}
  else{
    if(state==='play'){fighters=[P.e,...allies,...enemies];updatePlayer(dt);for(const a of allies)updateEnemy(a,dt);for(const e of enemies)updateEnemy(e,dt);updateSpecials(dt);updateMisc(dt);updateWaves(dt);updateCheckpoint(dt);updateToast(realDt);if(clearT<0&&!P.e.dead)S.t+=realDt;featTick(realDt);
      if(!P.e.dead&&clearT<0&&wave.left===0&&!wave.pend.length&&enemies.every(e=>e.dead)){clearT=1.3;}
      if(clearT>0){clearT-=realDt;if(clearT<=0){play('levelup');collectAllCoins();P.e.hp=Math.min(P.e.maxHp,P.e.hp+P.e.maxHp*0.5);P.bonus=25+level*8;P.gold+=P.bonus;featsLevelEnd();cpLevelEnd();showUpgrades();}}
      if(overT>0){overT-=realDt;if(overT<=0)gameOver();}
      updateOverlay(realDt);}
    const far=(camera.aspect<1?1.3:1)*(1+((P.size||1)-1)*0.6);const tgt=new V3(pp.x,13*far,pp.z+10.5*far);camPos.lerp(tgt,Math.min(1,realDt*6));camera.position.copy(camPos);
    if(shake>0){shake-=realDt;camera.position.x+=rand(-1,1)*shake*0.5;camera.position.y+=rand(-1,1)*shake*0.5;}
    camera.lookAt(pp.x,1,pp.z-0.5);}
  ambEvents(realDt);if(state!=='pause')updateFort(realDt);const so=env.sunOff;sun.position.set(pp.x+so[0],so[1],pp.z+so[2]);updateEnv(realDt);sun.target.position.set(pp.x,0,pp.z);
  renderer.render(scene,camera);
}
loop();
