// ===== Animation
const POSES={slash:{idle:[-0.3,-0.9,1.57,0],wind:[-2.6,-0.6,1.57,0.6],strike:[-0.2,-0.05,2.0,-0.6]},
  thrust:{idle:[-0.35,-1.25,3.0,0],wind:[-0.1,-1.9,3.3,0.45],strike:[-1.5,-0.05,3.1,-0.35]},
  bow:{idle:[-0.3,-0.8,1.6,0],wind:[-1.55,0,1.6,-0.3],strike:[-1.55,0,1.6,-0.3]},
  cast:{idle:[-0.35,-1.25,3.0,0],wind:[-2.4,-0.5,2.4,0.2],strike:[-1.5,-0.1,2.0,-0.3]}};
const BLOCK=[-1.1,-0.8,1.75,0.2];
function animate(e,dt){
  const f=e.fig;const L=(o,k,v,r)=>{o[k]+=(v-o[k])*Math.min(1,dt*r);};
  if(e.dead){e.deathT+=dt;f.root.rotation.x=-Math.min(1,e.deathT*2.6)*Math.PI/2;f.root.position.y=e.deathT>1.4?-(e.deathT-1.4)*0.6:0.0;f.ring.visible=false;f.blob.visible=false;return;}
  const s=Math.min(1,e.move/3);e.walkT+=dt*(3+e.move*2.1);const sw=Math.sin(e.walkT),cw=Math.cos(e.walkT);
  f.lLeg.up.pivot.rotation.x=sw*0.7*s;f.rLeg.up.pivot.rotation.x=-sw*0.7*s;
  f.lLeg.lo.pivot.rotation.x=Math.max(0,cw)*0.9*s+0.05;f.rLeg.lo.pivot.rotation.x=Math.max(0,-cw)*0.9*s+0.05;
  f.body.position.y=Math.abs(cw)*0.06*s;
  const P0=POSES[e.style];let t=e.state==='wind'?P0.wind:e.state==='strike'?P0.strike:P0.idle;if(e.blocking)t=BLOCK;if(e.spinning)t=[-1.55,-0.05,3.1,0];
  const r=e.state==='strike'?34:e.state==='wind'?14:10;const swing=(e.state==='idle'&&!e.blocking)?sw*0.35*s:0;
  L(f.rArm.up.pivot.rotation,'x',t[0]+swing,r);L(f.rArm.lo.pivot.rotation,'x',t[1],r);L(f.rArm.holder.rotation,'x',t[2],r);
  L(f.rArm.holder.rotation,'z',e.blocking?1.35:0,14);L(f.rArm.up.pivot.rotation,'z',e.blocking?0.35:-0.15,12);L(f.torso.rotation,'y',t[3],r);
  let la=[sw*-0.5*s-0.15,-0.45];
  if(e.hasShield)la=e.blocking?[-1.35,-0.25]:[-0.55,-1.0];
  if(e.style==='bow'&&e.state!=='idle')la=[-1.4,-1.35];
  L(f.lArm.up.pivot.rotation,'x',la[0],12);L(f.lArm.lo.pivot.rotation,'x',la[1],12);
  L(f.torso.rotation,'x',(e.state==='strike'?0.28:e.state==='wind'?-0.1:0)+0.08*s,12);
  L(f.body.rotation,'x',e.stagger>0?-0.3:(e.dodging?0.5:0),16);
  f.body.position.y-=e.dodging?0.25:0;
  if(f.capePivot)L(f.capePivot.rotation,'x',0.08+s*0.55+Math.sin(e.walkT*0.5)*0.05,6);
  if(e.flash>0)f.stick.emissive.setScalar(1);else if(e.slow>0)f.stick.emissive.setRGB(0.15,0.45,1);else if(e.burn>0)f.stick.emissive.setRGB(0.9,0.3,0);else if(e.raged)f.stick.emissive.setRGB(0.55,0.04,0);else if(e.bombT!=null)f.stick.emissive.setRGB(0.7,0.18,0);else f.stick.emissive.setScalar(0);
  f.root.rotation.y=e.facing;
  if(!e.isPlayer&&!e.ally){const wind=e.state==='wind';f.ring.material.color.setHex(wind?0xff2a1a:0x000000);f.ring.material.opacity=wind?0.85:0.3;
    const sc=wind?1+e.stateT/e.atk.wind*0.6:1;f.ring.scale.setScalar(sc);}
}

