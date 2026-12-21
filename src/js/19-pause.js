// ===== Pause
let pausedFrom=null;
function togglePause(force){
  if(state==='play'&&force!==false){pausedFrom='play';state='pause';$('pause').classList.add('on');
    $('pauseInfo').textContent='Level '+level+' · '+run.lives+' Leben · '+env.cur.n+' · '+P.gold+' Gold · '+allies.filter(a=>!a.dead).length+' Soldaten · '+kills+' Siege'+(fort.on?' · Festung '+fortPct()+' %':'');$('pauseRelics').innerHTML=relicListHtml();
    if(SFX.ctx)SFX.ambG.gain.setTargetAtTime(0.25,SFX.ctx.currentTime,0.1);}
  else if(state==='pause'&&force!==true){state='play';$('pause').classList.remove('on');P.buffer=0;wantDodge=false;clock.getDelta();
    if(SFX.ctx)SFX.ambG.gain.setTargetAtTime(1,SFX.ctx.currentTime,0.1);}
}
function toMenu(){$('pause').classList.remove('on');$('lost').classList.remove('on');featHudOff();state='menu';clearField();removeAllies();for(const f of fires)scene.remove(f.g);fires=[];
  $('topbar').style.display='none';$('touch').style.display='none';$('abil').style.display='none';P.look=P.look||rollLook();resetPlayer();showBest();$('menu').classList.add('on');
  if(SFX.ctx)SFX.ambG.gain.setTargetAtTime(1,SFX.ctx.currentTime,0.1);}
$('pauseBtn').addEventListener('click',()=>{play('click');togglePause();});
$('muteBtn').addEventListener('click',()=>{audioInit();setMuted(!SFX.muted);});
$('resumeBtn').onclick=()=>{togglePause(false);};$('muteBtn2').onclick=()=>{audioInit();setMuted(!SFX.muted);};$('menuBtn').onclick=toMenu;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause(true);});
setMuted(SFX.muted);

