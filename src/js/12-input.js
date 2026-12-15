// ===== Input
const keys={};let mouseBlock=false,touchBlock=false,wantDodge=false;
addEventListener('keydown',e=>{keys[e.code]=true;if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat&&(state==='play'||state==='pause')){togglePause();return;}if(state!=='play')return;if(e.code==='Space'){wantDodge=true;e.preventDefault();}if(e.code==='KeyJ')P.buffer=0.25;if(e.code==='KeyB'&&!e.repeat)tryBuildFort();if((e.code==='KeyF'||e.code==='Digit4')&&!e.repeat)cycleBlade();
  const ab={KeyQ:'fire',Digit1:'fire',KeyE:'whirl',Digit2:'whirl',KeyR:'frost',Digit3:'frost'}[e.code];if(ab&&!e.repeat)tryAbility(ab);});
document.querySelectorAll('.ab').forEach(b=>b.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();tryAbility(b.dataset.k);}));
addEventListener('keyup',e=>{keys[e.code]=false;});
const cvs=renderer.domElement;cvs.addEventListener('contextmenu',e=>e.preventDefault());
const joy={id:null,x:0,y:0,ox:0,oy:0};const joyEl=$('joy'),knob=$('knob');
cvs.addEventListener('pointerdown',e=>{
  if(state!=='play')return;
  if(e.pointerType==='mouse'){if(e.button===0)P.buffer=0.25;if(e.button===2)mouseBlock=true;return;}
  if(joy.id===null&&e.clientX<innerWidth*0.55){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joyEl.style.display='block';joyEl.style.left=e.clientX+'px';joyEl.style.top=e.clientY+'px';}
  else P.buffer=0.25;
});
addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy),mx=50;if(l>mx){dx*=mx/l;dy*=mx/l;}
  joy.x=dx/mx;joy.y=dy/mx;knob.style.transform=`translate(${dx}px,${dy}px)`;});
const endJoy=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;joyEl.style.display='none';knob.style.transform='';}};
addEventListener('pointerup',e=>{endJoy(e);if(e.pointerType==='mouse'&&e.button===2)mouseBlock=false;});addEventListener('pointercancel',endJoy);
const tb=(id,down,up)=>{const el=$(id);el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();down();});
  if(up){el.addEventListener('pointerup',up);el.addEventListener('pointerleave',up);el.addEventListener('pointercancel',up);}};
tb('tAtk',()=>P.buffer=0.25);tb('tDdg',()=>wantDodge=true);tb('tBlk',()=>touchBlock=true,()=>touchBlock=false);
function moveInput(){let x=0,z=0;if(keys.KeyW||keys.ArrowUp)z-=1;if(keys.KeyS||keys.ArrowDown)z+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;
  x+=joy.x;z+=joy.y;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}return{x,z,l:Math.min(1,l)};}

